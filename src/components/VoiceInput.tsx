import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { theme, text, spacing } from '../styles';
import { useResponsive } from '../hooks/useResponsive';
import { touchableStyles, accessibilityHelpers } from '../utils/touchUtils';

interface VoiceInputProps {
  onTranscript: (transcript: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscript,
  disabled = false,
  placeholder = "Hold to speak",
}) => {
  const {
    state,
    startHoldToTalk,
    stopHoldToTalk,
    resetTranscript,
    isHolding,
  } = useSpeechRecognition();

  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const glowAnim = React.useRef(new Animated.Value(0)).current;
  const { deviceType, responsiveSpacing } = useResponsive();

  // Handle transcript changes
  useEffect(() => {
    if (state.transcript && !state.isListening && !isHolding) {
      // Only send transcript when recognition has stopped and we have a result
      onTranscript(state.transcript);
      resetTranscript();
    }
  }, [state.transcript, state.isListening, isHolding, onTranscript, resetTranscript]);

  // Enhanced animation for microphone button when listening
  useEffect(() => {
    if (state.isListening) {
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
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1200,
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
  }, [state.isListening, pulseAnim, glowAnim]);

  const handlePressIn = useCallback(() => {
    if (!disabled && state.isSupported) {
      startHoldToTalk();
    }
  }, [disabled, state.isSupported, startHoldToTalk]);

  const handlePressOut = useCallback(() => {
    if (!disabled && state.isSupported) {
      stopHoldToTalk();
    }
  }, [disabled, state.isSupported, stopHoldToTalk]);

  if (!state.isSupported) {
    return (
      <View style={styles.unsupportedContainer}>
        <Text style={[text.sm, text.secondary, styles.unsupportedText]}>
          Voice input not supported in this browser
        </Text>
      </View>
    );
  }

  // Responsive button size
  const buttonSize = deviceType.isPhone ? 56 : deviceType.isTablet ? 64 : 72;
  const iconSize = deviceType.isPhone ? 20 : deviceType.isTablet ? 24 : 28;

  return (
    <View style={[styles.container, {
      paddingVertical: responsiveSpacing({ xs: theme.spacing[2], sm: theme.spacing[3] })
    }]}>
      {/* Voice Button */}
      <View style={styles.buttonContainer}>
        {/* Glow effect background */}
        <Animated.View
          style={[
            styles.glowEffect,
            {
              width: buttonSize + 20,
              height: buttonSize + 20,
              borderRadius: (buttonSize + 20) / 2,
              opacity: glowAnim,
            },
          ]}
        />

        <TouchableOpacity
          style={[
            styles.voiceButton,
            {
              width: buttonSize,
              height: buttonSize,
              borderRadius: buttonSize / 2,
            },
            state.isListening && styles.voiceButtonActive,
            disabled && styles.voiceButtonDisabled,
          ]}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled}
          activeOpacity={touchableStyles.button.activeOpacity}
          {...accessibilityHelpers.button(
            state.isListening ? 'Recording voice input' : 'Hold to speak',
            'Hold down to record your voice input, release to send'
          )}
        >
          <Animated.View
            style={[
              styles.microphoneIcon,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <Text style={[
              styles.microphoneText,
              { fontSize: iconSize },
              state.isListening && styles.microphoneTextActive,
              disabled && styles.microphoneTextDisabled,
            ]}>
              🎤
            </Text>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Status Text */}
      <View style={styles.statusContainer}>
        {state.isListening ? (
          <Text style={[text.sm, text.primary, styles.statusText]}>
            Listening... Release to send
          </Text>
        ) : isHolding ? (
          <Text style={[text.sm, text.secondary, styles.statusText]}>
            Starting...
          </Text>
        ) : state.error ? (
          <Text style={[text.sm, styles.errorText]}>
            {state.error}
          </Text>
        ) : (
          <Text style={[text.sm, text.secondary, styles.statusText]}>
            {placeholder}
          </Text>
        )}
      </View>

      {/* Transcript Preview */}
      {state.transcript && (
        <View style={styles.transcriptContainer}>
          <Text style={[text.sm, text.secondary, styles.transcriptLabel]}>
            Recognized:
          </Text>
          <Text style={[text.base, styles.transcriptText]}>
            "{state.transcript}"
          </Text>
          {state.confidence > 0 && (
            <Text style={[text.xs, text.tertiary, styles.confidenceText]}>
              Confidence: {Math.round(state.confidence * 100)}%
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: theme.spacing[2],
  },

  // Button Container
  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[2],
  },

  // Glow Effect
  glowEffect: {
    position: 'absolute',
    backgroundColor: theme.colors.primary[400],
    opacity: 0.3,
  },

  // Voice Button
  voiceButton: {
    backgroundColor: theme.colors.primary[100],
    borderWidth: 2,
    borderColor: theme.colors.primary[300],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  voiceButtonActive: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[600],
  },
  voiceButtonDisabled: {
    backgroundColor: theme.colors.neutral[200],
    borderColor: theme.colors.neutral[300],
  },

  // Microphone Icon
  microphoneIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  microphoneText: {
    opacity: 0.7,
  },
  microphoneTextActive: {
    opacity: 1,
  },
  microphoneTextDisabled: {
    opacity: 0.3,
  },

  // Status
  statusContainer: {
    minHeight: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    textAlign: 'center',
  },
  errorText: {
    color: theme.colors.error[600],
    textAlign: 'center',
  },

  // Transcript
  transcriptContainer: {
    marginTop: theme.spacing[3],
    padding: theme.spacing[3],
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    maxWidth: '100%',
  },
  transcriptLabel: {
    marginBottom: theme.spacing[1],
  },
  transcriptText: {
    color: theme.colors.text.primary,
    fontStyle: 'italic',
    marginBottom: theme.spacing[1],
  },
  confidenceText: {
    textAlign: 'right',
  },

  // Unsupported
  unsupportedContainer: {
    padding: theme.spacing[3],
    alignItems: 'center',
  },
  unsupportedText: {
    textAlign: 'center',
  },
});

export default VoiceInput;