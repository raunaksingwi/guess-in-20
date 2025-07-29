import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Animated,
} from 'react-native';
import { useAudioEffects, AudioEffectType } from '../hooks/useAudioEffects';
import { theme, text, spacing } from '../styles';

interface AudioEffectsManagerProps {
  children?: React.ReactNode;
  onEffectPlayed?: (effectType: AudioEffectType) => void;
}

const AudioEffectsManager: React.FC<AudioEffectsManagerProps> = ({
  children,
  onEffectPlayed,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));
  const [glowAnim] = useState(new Animated.Value(0));

  const {
    settings,
    state,
    playEffect,
    updateSettings,
    toggleEffect,
    setVolume,
    toggleEnabled,
  } = useAudioEffects();

  // Animate playing indicator
  React.useEffect(() => {
    if (state.isPlaying) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.4,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      );

      const glowAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 0.7,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );

      pulseAnimation.start();
      glowAnimation.start();

      return () => {
        pulseAnimation.stop();
        glowAnimation.stop();
      };
    } else {
      pulseAnim.setValue(1);
      glowAnim.setValue(0);
    }
  }, [state.isPlaying, pulseAnim, glowAnim]);

  const handlePlayEffect = async (effectType: AudioEffectType) => {
    await playEffect(effectType);
    onEffectPlayed?.(effectType);
  };

  const openSettings = () => {
    setShowSettings(true);
  };

  const closeSettings = () => {
    setShowSettings(false);
  };

  const handleVolumeChange = (direction: 'up' | 'down') => {
    const step = 0.1;
    const newVolume = direction === 'up'
      ? Math.min(1, settings.volume + step)
      : Math.max(0, settings.volume - step);
    setVolume(newVolume);
  };

  if (!state.isSupported) {
    return (
      <View style={styles.unsupportedContainer}>
        <Text style={[text.sm, styles.unsupportedText]}>
          Audio effects not supported in this browser
        </Text>
        {children}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Audio Controls Bar */}
      <View style={styles.controlsContainer}>
        {/* Status Indicator */}
        <View style={styles.statusContainer}>
          <View style={styles.indicatorContainer}>
            <Animated.View
              style={[
                styles.statusGlow,
                { opacity: glowAnim }
              ]}
            />
            <Animated.View
              style={[
                styles.statusIndicator,
                {
                  transform: [{ scale: pulseAnim }],
                  backgroundColor: state.isPlaying
                    ? theme.colors.success[500]
                    : settings.enabled
                    ? theme.colors.primary[500]
                    : theme.colors.neutral[400]
                }
              ]}
            />
          </View>
          <Text style={[text.xs, styles.statusText]}>
            {state.isPlaying
              ? `Playing: ${state.currentEffect?.replace('_', ' ')}`
              : settings.enabled
              ? 'Audio Ready'
              : 'Audio Disabled'
            }
          </Text>
        </View>

        {/* Quick Controls */}
        <View style={styles.quickControls}>
          {/* Volume Controls */}
          <TouchableOpacity
            style={[styles.controlButton, styles.volumeButton]}
            onPress={() => handleVolumeChange('down')}
            activeOpacity={0.7}
          >
            <Text style={styles.controlButtonText}>🔉</Text>
          </TouchableOpacity>

          <Text style={[text.xs, styles.volumeText]}>
            {Math.round(settings.volume * 100)}%
          </Text>

          <TouchableOpacity
            style={[styles.controlButton, styles.volumeButton]}
            onPress={() => handleVolumeChange('up')}
            activeOpacity={0.7}
          >
            <Text style={styles.controlButtonText}>🔊</Text>
          </TouchableOpacity>

          {/* Mute/Unmute Toggle */}
          <TouchableOpacity
            style={[
              styles.controlButton,
              styles.muteButton,
              !settings.enabled && styles.muteButtonActive
            ]}
            onPress={toggleEnabled}
            activeOpacity={0.7}
          >
            <Text style={styles.controlButtonText}>
              {settings.enabled ? '🔊' : '🔇'}
            </Text>
          </TouchableOpacity>

          {/* Settings Button */}
          <TouchableOpacity
            style={[styles.controlButton, styles.settingsButton]}
            onPress={openSettings}
            activeOpacity={0.7}
          >
            <Text style={styles.controlButtonText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Error Display */}
      {state.error && (
        <View style={styles.errorContainer}>
          <Text style={[text.xs, styles.errorText]}>{state.error}</Text>
        </View>
      )}

      {/* Main Content */}
      {children}

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        animationType="slide"
        transparent={true}
        onRequestClose={closeSettings}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView style={styles.modalContent}>
              {/* Header */}
              <View style={styles.modalHeader}>
                <Text style={[text.lg, styles.modalTitle]}>Audio Effects Settings</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeSettings}
                  activeOpacity={0.7}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Master Controls */}
              <View style={styles.section}>
                <Text style={[text.md, styles.sectionTitle]}>Master Controls</Text>

                <View style={styles.settingRow}>
                  <Text style={[text.sm, styles.settingLabel]}>Enable Audio Effects</Text>
                  <TouchableOpacity
                    style={[
                      styles.toggle,
                      settings.enabled && styles.toggleActive
                    ]}
                    onPress={toggleEnabled}
                    activeOpacity={0.7}
                  >
                    <View style={[
                      styles.toggleThumb,
                      settings.enabled && styles.toggleThumbActive
                    ]} />
                  </TouchableOpacity>
                </View>

                <View style={styles.settingRow}>
                  <Text style={[text.sm, styles.settingLabel]}>
                    Volume: {Math.round(settings.volume * 100)}%
                  </Text>
                  <View style={styles.volumeControls}>
                    <TouchableOpacity
                      style={styles.volumeControlButton}
                      onPress={() => setVolume(0)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.volumeControlText}>0%</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.volumeControlButton}
                      onPress={() => setVolume(0.5)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.volumeControlText}>50%</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.volumeControlButton}
                      onPress={() => setVolume(1)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.volumeControlText}>100%</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Effect Categories */}
              <View style={styles.section}>
                <Text style={[text.md, styles.sectionTitle]}>Game Effects</Text>
                {renderEffectCategory('Game Events', [
                  'game_start',
                  'game_won',
                  'game_lost',
                  'give_up',
                ])}
                {renderEffectCategory('Response Effects', [
                  'yes_response',
                  'no_response',
                  'correct_guess',
                  'incorrect_guess',
                ])}
                {renderEffectCategory('Interface Effects', [
                  'button_click',
                  'message_sent',
                  'notification',
                ])}
              </View>

              {/* Test Effects */}
              <View style={styles.section}>
                <Text style={[text.md, styles.sectionTitle]}>Test Effects</Text>
                <View style={styles.testButtonsContainer}>
                  {(['yes_response', 'no_response', 'game_won', 'game_lost'] as AudioEffectType[]).map((effectType) => (
                    <TouchableOpacity
                      key={effectType}
                      style={styles.testButton}
                      onPress={() => handlePlayEffect(effectType)}
                      activeOpacity={0.7}
                    >
                      <Text style={[text.xs, styles.testButtonText]}>
                        {effectType.replace('_', ' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );

  function renderEffectCategory(title: string, effects: AudioEffectType[]) {
    return (
      <View style={styles.categoryContainer}>
        <Text style={[text.sm, styles.categoryTitle]}>{title}</Text>
        {effects.map((effectType) => (
          <View key={effectType} style={styles.effectRow}>
            <Text style={[text.sm, styles.effectLabel]}>
              {effectType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Text>
            <TouchableOpacity
              style={[
                styles.effectToggle,
                settings.enabledEffects.has(effectType) && styles.effectToggleActive
              ]}
              onPress={() => toggleEffect(effectType)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.effectToggleThumb,
                settings.enabledEffects.has(effectType) && styles.effectToggleThumbActive
              ]} />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Unsupported
  unsupportedContainer: {
    flex: 1,
  },
  unsupportedText: {
    color: theme.colors.text.secondary,
    textAlign: 'center',
    padding: theme.spacing[3],
    backgroundColor: theme.colors.warning[50],
    borderColor: theme.colors.warning[200],
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    margin: theme.spacing[2],
  },

  // Controls Bar
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    ...theme.shadows.sm,
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  indicatorContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[2],
  },
  statusGlow: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.primary[300],
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeights.medium,
  },

  quickControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  controlButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },
  controlButtonText: {
    fontSize: 14,
  },

  volumeButton: {
    backgroundColor: theme.colors.primary[100],
    borderColor: theme.colors.primary[300],
  },
  volumeText: {
    color: theme.colors.text.secondary,
    minWidth: 30,
    textAlign: 'center',
  },
  muteButton: {
    backgroundColor: theme.colors.neutral[100],
    borderColor: theme.colors.border.medium,
  },
  muteButtonActive: {
    backgroundColor: theme.colors.error[100],
    borderColor: theme.colors.error[300],
  },
  settingsButton: {
    backgroundColor: theme.colors.neutral[100],
    borderColor: theme.colors.border.medium,
  },

  // Error
  errorContainer: {
    backgroundColor: theme.colors.error[50],
    borderColor: theme.colors.error[200],
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing[2],
    margin: theme.spacing[2],
  },
  errorText: {
    color: theme.colors.error[700],
    textAlign: 'center',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
    ...theme.shadows.lg,
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  modalTitle: {
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },

  // Settings Sections
  section: {
    padding: theme.spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  sectionTitle: {
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeights.semibold,
    marginBottom: theme.spacing[3],
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing[3],
  },
  settingLabel: {
    color: theme.colors.text.primary,
    flex: 1,
  },

  // Toggle Switch
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.neutral[200],
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: theme.colors.primary[500],
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.background.primary,
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },

  // Volume Controls
  volumeControls: {
    flexDirection: 'row',
    gap: theme.spacing[2],
  },
  volumeControlButton: {
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    backgroundColor: theme.colors.primary[100],
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary[300],
  },
  volumeControlText: {
    fontSize: 12,
    color: theme.colors.primary[700],
    fontWeight: theme.typography.fontWeights.medium,
  },

  // Effect Categories
  categoryContainer: {
    marginBottom: theme.spacing[3],
  },
  categoryTitle: {
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeights.medium,
    marginBottom: theme.spacing[2],
  },
  effectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing[1],
  },
  effectLabel: {
    color: theme.colors.text.primary,
    flex: 1,
  },
  effectToggle: {
    width: 40,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.colors.neutral[200],
    padding: 1,
    justifyContent: 'center',
  },
  effectToggleActive: {
    backgroundColor: theme.colors.success[500],
  },
  effectToggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.background.primary,
    alignSelf: 'flex-start',
  },
  effectToggleThumbActive: {
    alignSelf: 'flex-end',
  },

  // Test Buttons
  testButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  testButton: {
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    backgroundColor: theme.colors.primary[100],
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary[300],
  },
  testButtonText: {
    color: theme.colors.primary[700],
    fontWeight: theme.typography.fontWeights.medium,
    textTransform: 'capitalize',
  },
});

export default AudioEffectsManager;