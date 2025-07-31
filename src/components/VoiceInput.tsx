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
import { useAccessibility } from '../contexts/AccessibilityContext';
import { touchableStyles, accessibilityHelpers, touchFeedback } from '../utils/touchUtils';
import { voiceControl, screenReaderAnnouncements } from '../utils/accessibilityUtils';
import { usePressAndHoldGesture, pressAndHoldUtils } from '../utils/pressAndHoldGesture';
import { MicIcon } from '../components/icons';
import { 
  useOptimizedAnimations,
  createOptimizedPulse,
  createOptimizedFade 
} from '../utils/performanceAnimations';

interface VoiceInputProps {
  onTranscript: (transcript: string) => void;
  disabled?: boolean;
  placeholder?: string;
  compact?: boolean;
}

const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscript,
  disabled = false,
  placeholder = "Hold to speak",
  compact = false,
}) => {
  const {
    state,
    startHoldToTalk,
    stopHoldToTalk,
    resetTranscript,
    isHolding: speechIsHolding,
  } = useSpeechRecognition();

  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const glowAnim = React.useRef(new Animated.Value(0)).current;
  const waveAnim1 = React.useRef(new Animated.Value(0)).current;
  const waveAnim2 = React.useRef(new Animated.Value(0)).current;
  const waveAnim3 = React.useRef(new Animated.Value(0)).current;
  const buttonScaleAnim = React.useRef(new Animated.Value(1)).current;
  
  // Use optimized animation system
  const { startAnimation, stopAllAnimations, cleanup } = useOptimizedAnimations();
  const buttonRef = React.useRef<View>(null);
  const { deviceType, responsiveSpacing } = useResponsive();
  const { settings: accessibilitySettings, getAccessibilityProps, announceToScreenReader } = useAccessibility();

  // Enhanced press-and-hold gesture for voice input
  const { gestureHandlers, isHolding, holdProgress } = usePressAndHoldGesture(
    pressAndHoldUtils.createVoiceInputConfig(),
    {
      onHoldStart: () => {
        if (!disabled && state.isSupported) {
          startHoldToTalk();
          touchFeedback.smartTrigger('voiceStart', buttonRef.current as any);
        }
      },
      onHoldEnd: () => {
        if (!disabled && state.isSupported) {
          stopHoldToTalk();
          touchFeedback.smartTrigger('voiceEnd', buttonRef.current as any);
        }
      },
      onPressCancel: () => {
        if (!disabled && state.isSupported) {
          stopHoldToTalk();
          touchFeedback.smartTrigger('error', buttonRef.current as any);
        }
      },
    }
  );

  // Handle transcript changes
  useEffect(() => {
    if (state.transcript && !state.isListening && !speechIsHolding) {
      // Only send transcript when recognition has stopped and we have a result
      const transcript = state.transcript.trim();
      if (transcript) {
        // Announce transcript to screen reader
        if (accessibilitySettings.announceChanges) {
          announceToScreenReader(`Voice input recognized: ${transcript}`, 'polite');
        }
        
        onTranscript(transcript);
        resetTranscript();
      }
    }
  }, [state.transcript, state.isListening, speechIsHolding, onTranscript, resetTranscript, accessibilitySettings.announceChanges, announceToScreenReader]);

  // Optimized animation for microphone button when listening
  useEffect(() => {
    if (state.isListening) {
      // Optimized pulse animation with reduced intensity
      const pulseAnimation = createOptimizedPulse(pulseAnim, 1.05, 500);

      // Optimized glow effect
      const glowAnimation = Animated.loop(
        Animated.sequence([
          createOptimizedFade(glowAnim, 0.6, 800),
          createOptimizedFade(glowAnim, 0.2, 800),
        ])
      );

      // Optimized staggered wave animations with reduced duration
      const createWaveAnimation = (waveAnim: Animated.Value) => 
        Animated.loop(
          Animated.timing(waveAnim, {
            toValue: 1,
            duration: 1500, // Reduced from 2000ms
            useNativeDriver: true,
          })
        );

      const waveAnimation1 = createWaveAnimation(waveAnim1);
      const waveAnimation2 = createWaveAnimation(waveAnim2);
      const waveAnimation3 = createWaveAnimation(waveAnim3);

      // Start animations with optimized system
      pulseAnimation.start();
      startAnimation(glowAnimation);
      
      // Start waves with reduced stagger delays
      setTimeout(() => startAnimation(waveAnimation1), 0);
      setTimeout(() => startAnimation(waveAnimation2), 200);
      setTimeout(() => startAnimation(waveAnimation3), 400);

      return () => {
        pulseAnimation.stop();
        glowAnimation.stop();
        waveAnimation1.stop();
        waveAnimation2.stop();
        waveAnimation3.stop();
      };
    } else {
      pulseAnim.setValue(1);
      glowAnim.setValue(0);
      waveAnim1.setValue(0);
      waveAnim2.setValue(0);
      waveAnim3.setValue(0);
      stopAllAnimations();
    }
  }, [state.isListening, pulseAnim, glowAnim, waveAnim1, waveAnim2, waveAnim3, stopAllAnimations]);

  // Cleanup animations on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // Enhanced button press animations with gesture feedback
  React.useEffect(() => {
    if (isHolding || state.isListening) {
      Animated.timing(buttonScaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(buttonScaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [isHolding, state.isListening, buttonScaleAnim]);

  if (!state.isSupported) {
    return (
      <View style={styles.unsupportedContainer}>
        <Text style={[text.sm, text.secondary, styles.unsupportedText]}>
          Voice input not supported in this browser
        </Text>
      </View>
    );
  }

  // Responsive button size - bigger for mobile touch targets
  const buttonSize = compact 
    ? (deviceType.isPhone ? 56 : deviceType.isTablet ? 60 : 64)
    : (deviceType.isPhone ? 72 : deviceType.isTablet ? 80 : 88);
  const iconSize = compact
    ? (deviceType.isPhone ? 18 : deviceType.isTablet ? 20 : 22)
    : (deviceType.isPhone ? 24 : deviceType.isTablet ? 28 : 32);

  return (
    <View style={[
      compact ? styles.compactContainer : styles.container, 
      !compact && {
        paddingVertical: responsiveSpacing({ xs: theme.spacing[4], sm: theme.spacing[6] })
      }
    ]}>
      {/* Voice Button */}
      <View style={styles.buttonContainer}>
        {/* Animated sound waves */}
        {state.isListening && (
          <>
            <Animated.View
              style={[
                styles.soundWave,
                styles.soundWave1,
                {
                  width: buttonSize + 40,
                  height: buttonSize + 40,
                  borderRadius: (buttonSize + 40) / 2,
                  opacity: waveAnim1.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.8, 0.3, 0],
                  }),
                  transform: [{
                    scale: waveAnim1.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.8],
                    })
                  }]
                },
              ]}
            />
            <Animated.View
              style={[
                styles.soundWave,
                styles.soundWave2,
                {
                  width: buttonSize + 60,
                  height: buttonSize + 60,
                  borderRadius: (buttonSize + 60) / 2,
                  opacity: waveAnim2.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.6, 0.2, 0],
                  }),
                  transform: [{
                    scale: waveAnim2.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 2],
                    })
                  }]
                },
              ]}
            />
            <Animated.View
              style={[
                styles.soundWave,
                styles.soundWave3,
                {
                  width: buttonSize + 80,
                  height: buttonSize + 80,
                  borderRadius: (buttonSize + 80) / 2,
                  opacity: waveAnim3.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.4, 0.1, 0],
                  }),
                  transform: [{
                    scale: waveAnim3.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 2.2],
                    })
                  }]
                },
              ]}
            />
          </>
        )}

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

        <Animated.View
          style={[
            { transform: [{ scale: buttonScaleAnim }] }
          ]}
        >
          <TouchableOpacity
            ref={buttonRef}
            style={[
              styles.voiceButton,
              {
                width: buttonSize,
                height: buttonSize,
                borderRadius: buttonSize / 2,
              },
              (state.isListening || isHolding) && styles.voiceButtonActive,
              disabled && styles.voiceButtonDisabled,
            ]}
            {...gestureHandlers}
            disabled={disabled}
            activeOpacity={0.9}
            {...getAccessibilityProps('button', {
              label: state.isListening ? 'Recording voice input' : 'Hold to speak',
              hint: 'Hold down to record your voice input, release to send',
              state: {
                disabled: disabled,
                busy: state.isListening,
              },
            })}
          >
            <Animated.View
              style={[
                styles.microphoneIcon,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <MicIcon 
                size={iconSize} 
                color={
                  disabled 
                    ? theme.colors.text.muted 
                    : state.isListening 
                      ? theme.colors.primary[700] 
                      : theme.colors.text.secondary
                }
              />
            </Animated.View>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Status Text */}
      <View style={compact ? styles.compactStatusContainer : styles.statusContainer}>
        {state.isListening ? (
          <Text style={[
            compact ? text.lg : text.sm, 
            text.primary, 
            compact ? styles.compactStatusText : styles.statusText
          ]}>
            {compact ? 'Listening...' : 'Listening... Release to send'}
          </Text>
        ) : isHolding ? (
          <Text style={[
            compact ? text.base : text.sm, 
            text.secondary, 
            compact ? styles.compactStatusText : styles.statusText
          ]}>
            Starting...
          </Text>
        ) : state.error ? (
          <Text style={[
            compact ? text.base : text.sm, 
            styles.errorText,
            compact && styles.compactStatusText
          ]}>
            {state.error?.message || 'Voice input error'}
          </Text>
        ) : (
          <Text style={[
            compact ? text.base : text.sm, 
            text.secondary, 
            compact ? styles.compactStatusText : styles.statusText
          ]}>
            {placeholder}
          </Text>
        )}
      </View>

      {/* Transcript Preview */}
      {state.transcript && (
        <View style={compact ? styles.compactTranscriptContainer : styles.transcriptContainer}>
          <Text style={[
            compact ? text.sm : text.sm, 
            text.secondary, 
            styles.transcriptLabel
          ]}>
            Recognized:
          </Text>
          <Text style={[
            compact ? text.lg : text.base, 
            styles.transcriptText,
            compact && { fontWeight: theme.typography.fontWeights.semibold }
          ]}>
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
  
  compactContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
  },

  // Button Container
  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[2],
  },

  // Sound Waves
  soundWave: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: theme.colors.accent[500],
  },
  soundWave1: {
    borderColor: theme.colors.accent[500],
  },
  soundWave2: {
    borderColor: theme.colors.accent[500],
  },
  soundWave3: {
    borderColor: theme.colors.accent[300],
  },

  // Glow Effect
  glowEffect: {
    position: 'absolute',
    backgroundColor: theme.colors.primary[500],
  },

  // Voice Button
  voiceButton: {
    backgroundColor: theme.colors.background.elevated,
    borderWidth: 3,
    borderColor: theme.colors.primary[200],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  voiceButtonActive: {
    backgroundColor: theme.colors.primary[600],
    borderColor: theme.colors.primary[700],
    ...theme.shadows.xl,
  },
  voiceButtonDisabled: {
    backgroundColor: theme.colors.neutral[100],
    borderColor: theme.colors.neutral[300],
    opacity: 0.6,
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
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing[3],
  },
  
  compactStatusContainer: {
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing[4],
  },
  
  statusText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
  },
  
  compactStatusText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    textAlign: 'center',
  },
  errorText: {
    fontFamily: theme.typography.fontFamily,
    color: theme.colors.error[600],
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
  },

  // Transcript
  transcriptContainer: {
    marginTop: theme.spacing[4],
    padding: theme.spacing[4],
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.accent[200],
    maxWidth: '100%',
    ...theme.shadows.sm,
  },
  
  compactTranscriptContainer: {
    marginTop: theme.spacing[4],
    padding: theme.spacing[4],
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
    maxWidth: '100%',
  },
  transcriptLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.tertiary,
    marginBottom: theme.spacing[2],
  },
  transcriptText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.primary,
    fontStyle: 'italic',
    marginBottom: theme.spacing[2],
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
    textAlign: 'center',
  },
  confidenceText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.accent[600],
    textAlign: 'right',
  },

  // Unsupported
  unsupportedContainer: {
    padding: theme.spacing[6],
    backgroundColor: theme.colors.warning[50],
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.warning[200],
    alignItems: 'center',
    margin: theme.spacing[3],
  },
  unsupportedText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.warning[700],
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.sm,
  },
});

export default VoiceInput;