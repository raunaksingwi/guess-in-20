import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import VoiceSettings from './VoiceSettings';
import { theme, text, spacing } from '../styles';

interface AudioManagerProps {
  children?: React.ReactNode;
  autoSpeakText?: string; // Text to automatically speak when it changes
  onSpeakingStateChange?: (isSpeaking: boolean) => void;
}

const AudioManager: React.FC<AudioManagerProps> = ({
  children,
  autoSpeakText,
  onSpeakingStateChange,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));
  const [glowAnim] = useState(new Animated.Value(0));

  const {
    state,
    settings,
    availableVoices,
    speak,
    stop,
    pause,
    resume,
    updateSettings,
    speakAIResponse,
  } = useTextToSpeech();

  // Handle auto-speak when text changes
  useEffect(() => {
    if (autoSpeakText && autoSpeakText.trim()) {
      speakAIResponse(autoSpeakText);
    }
  }, [autoSpeakText, speakAIResponse]);

  // Notify parent of speaking state changes
  useEffect(() => {
    onSpeakingStateChange?.(state.isSpeaking);
  }, [state.isSpeaking, onSpeakingStateChange]);

  // Animate speaking indicator
  useEffect(() => {
    if (state.isSpeaking) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );

      const glowAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 0.8,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1000,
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
  }, [state.isSpeaking, pulseAnim, glowAnim]);

  const handleTestVoice = () => {
    const testText = "This is a test of the text-to-speech voice. How does it sound?";
    speak(testText);
  };

  const handleSpeakingControl = () => {
    if (state.isSpeaking) {
      if (state.isPaused) {
        resume();
      } else {
        pause();
      }
    } else {
      stop();
    }
  };

  const openSettings = () => {
    setShowSettings(true);
  };

  const closeSettings = () => {
    setShowSettings(false);
  };

  if (!state.isSupported) {
    return (
      <View style={styles.unsupportedContainer}>
        <Text style={[text.sm, styles.unsupportedText]}>
          Text-to-speech not supported in this browser
        </Text>
        {children}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Audio Controls */}
      <View style={styles.controlsContainer}>
        {/* Speaking Status Indicator */}
        {(state.isSpeaking || state.currentText) && (
          <View style={styles.statusContainer}>
            <View style={styles.indicatorContainer}>
              <Animated.View
                style={[
                  styles.speakingGlow,
                  { opacity: glowAnim }
                ]}
              />
              <Animated.View
                style={[
                  styles.speakingIndicator,
                  {
                    transform: [{ scale: pulseAnim }],
                    backgroundColor: state.isSpeaking
                      ? theme.colors.success[500]
                      : theme.colors.neutral[400]
                  }
                ]}
              />
            </View>
            <View style={styles.statusInfo}>
              <Text style={[text.xs, styles.statusText]}>
                {state.isSpeaking
                  ? (state.isPaused ? 'Paused' : 'Speaking...')
                  : 'Ready to speak'
                }
              </Text>
              {state.currentText && (
                <Text style={[text.xs, styles.currentText]} numberOfLines={1}>
                  {state.currentText}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Control Buttons */}
        <View style={styles.buttonContainer}>
          {/* Speaking Control Button */}
          {state.isSpeaking && (
            <TouchableOpacity
              style={[styles.controlButton, styles.speakingControlButton]}
              onPress={handleSpeakingControl}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>
                {state.isPaused ? '▶️' : '⏸️'}
              </Text>
            </TouchableOpacity>
          )}

          {/* Stop Button */}
          {(state.isSpeaking || state.currentText) && (
            <TouchableOpacity
              style={[styles.controlButton, styles.stopButton]}
              onPress={stop}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>⏹️</Text>
            </TouchableOpacity>
          )}

          {/* Auto-speak Toggle */}
          <TouchableOpacity
            style={[
              styles.controlButton,
              styles.autoSpeakButton,
              settings.autoSpeak && styles.autoSpeakButtonActive
            ]}
            onPress={() => updateSettings({ autoSpeak: !settings.autoSpeak })}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.controlButtonText,
              settings.autoSpeak && styles.controlButtonTextActive
            ]}>
              🔊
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

      {/* Voice Settings Modal */}
      <VoiceSettings
        visible={showSettings}
        onClose={closeSettings}
        settings={settings}
        state={state}
        availableVoices={availableVoices}
        onUpdateSettings={updateSettings}
        onTestVoice={handleTestVoice}
      />
    </View>
  );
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
    padding: theme.spacing[2],
    backgroundColor: theme.colors.warning[50],
    borderColor: theme.colors.warning[200],
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    margin: theme.spacing[2],
  },

  // Controls
  controlsContainer: {
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    ...theme.shadows.sm,
  },

  // Status
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing[2],
  },
  indicatorContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakingGlow: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.success[300],
  },
  speakingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: theme.spacing[2],
  },
  statusInfo: {
    flex: 1,
  },
  statusText: {
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeights.medium,
  },
  currentText: {
    color: theme.colors.text.tertiary,
    marginTop: 1,
  },

  // Buttons
  buttonContainer: {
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
  controlButtonTextActive: {
    // Active state styling handled by button background
  },

  // Specific button styles
  speakingControlButton: {
    backgroundColor: theme.colors.primary[100],
    borderColor: theme.colors.primary[300],
  },
  stopButton: {
    backgroundColor: theme.colors.error[100],
    borderColor: theme.colors.error[300],
  },
  autoSpeakButton: {
    backgroundColor: theme.colors.neutral[100],
    borderColor: theme.colors.border.medium,
  },
  autoSpeakButtonActive: {
    backgroundColor: theme.colors.success[100],
    borderColor: theme.colors.success[300],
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
});

export default AudioManager;