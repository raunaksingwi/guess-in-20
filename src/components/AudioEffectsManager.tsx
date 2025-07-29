import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useAudioEffects, AudioEffectType } from '../hooks/useAudioEffects';
import { theme, text, spacing } from '../styles';
import { SpeakerIcon, SpeakerOffIcon } from '../components/icons';

interface AudioEffectsManagerProps {
  children?: React.ReactNode;
  onEffectPlayed?: (effectType: AudioEffectType) => void;
}

const AudioEffectsManager: React.FC<AudioEffectsManagerProps> = ({
  children,
  onEffectPlayed,
}) => {
  const [pulseAnim] = useState(new Animated.Value(1));
  const [glowAnim] = useState(new Animated.Value(0));

  const {
    settings,
    state,
    playEffect,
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
      {/* Error Display */}
      {state.error && (
        <View style={styles.errorContainer}>
          <Text style={[text.xs, styles.errorText]}>{state.error.message || 'An error occurred'}</Text>
        </View>
      )}

      {/* Main Content */}
      {children}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...theme.shadows.sm,
  },

  // Status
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
    backgroundColor: theme.colors.success[200],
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

  // Controls
  quickControls: {
    flexDirection: 'row',
    alignItems: 'center',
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
  toggleButton: {
    backgroundColor: theme.colors.neutral[100],
    borderColor: theme.colors.border.medium,
  },
  toggleButtonActive: {
    backgroundColor: theme.colors.success[100],
    borderColor: theme.colors.success[200],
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

export default AudioEffectsManager;