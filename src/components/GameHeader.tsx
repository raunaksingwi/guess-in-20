import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { theme, text, spacing, flex } from '../styles';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { useTheme } from '../contexts/ThemeContext';
import { SpeakerIcon, SpeakerOffIcon } from './icons';
import { touchableStyles, accessibilityHelpers } from '../utils/touchUtils';
import {
  createProgressAnimation,
  createButtonPressAnimation,
  createFadeAnimation,
  createScaleAnimation,
  AnimationPresets
} from '../utils/animations';

interface GameHeaderProps {
  questionsUsed: number;
  maxQuestions: number;
  onGiveUp: () => void;
  disabled?: boolean;
}

const GameHeader: React.FC<GameHeaderProps> = ({
  questionsUsed,
  maxQuestions,
  onGiveUp,
  disabled = false,
}) => {
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, wp } = useResponsive();
  const { theme: currentTheme } = useTheme();
  const { settings: audioSettings, toggleEnabled: toggleAudio } = useAudioEffects();

  const progressPercentage = (questionsUsed / maxQuestions) * 100;
  const questionsRemaining = maxQuestions - questionsUsed;

  // Animation values
  const progressWidth = useRef(new Animated.Value(0)).current;
  const giveUpButtonScale = useRef(new Animated.Value(1)).current;
  const counterPulse = useRef(new Animated.Value(1)).current;

  // Animate progress bar when questionsUsed changes
  useEffect(() => {
    createProgressAnimation(progressWidth, progressPercentage, AnimationPresets.timing.slow).start();
  }, [questionsUsed, progressPercentage, progressWidth]);

  // Pulse animation for counter when questions are running low
  useEffect(() => {
    if (questionsRemaining <= 5 && questionsRemaining > 0) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(counterPulse, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(counterPulse, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
      return () => pulseAnimation.stop();
    } else {
      counterPulse.setValue(1);
    }
  }, [questionsRemaining, counterPulse]);

  const handleGiveUpPress = () => {
    createButtonPressAnimation(giveUpButtonScale).start();
    playEffect('button_click');
    onGiveUp();
  };

  const handleAudioToggle = () => {
    playEffect('button_click');
    toggleAudio();
  };

  // Responsive styles
  const headerPadding = responsiveSpacing({
    xs: theme.spacing[3],
    sm: theme.spacing[4],
    md: theme.spacing[5],
  });

  const modalWidth = deviceType.isPhone ? wp(90) : deviceType.isTablet ? wp(70) : 400;

  // Dynamic styles using current theme
  const styles = createStyles(currentTheme);

  return (
    <View style={[styles.container, {
      paddingHorizontal: headerPadding,
      paddingVertical: responsiveSpacing({ xs: theme.spacing[4], sm: theme.spacing[5] })
    }]}>
        {/* Header Content */}
        <View style={styles.headerContent}>
          {/* Progress Details and Counter */}
          <View style={styles.progressContainer}>
            <View style={styles.progressDetails}>
              <Animated.View style={[
                styles.questionCounter,
                { transform: [{ scale: counterPulse }] }
              ]}>
                <Text style={[
                  styles.questionNumber,
                  questionsRemaining <= 3 && { color: theme.colors.error[600] }
                ]}>
                  {questionsUsed}
                </Text>
                <Text style={styles.questionTotal}>/{maxQuestions}</Text>
              </Animated.View>
              <Text style={[
                styles.progressLabel,
                questionsRemaining <= 3 && { color: theme.colors.error[600] }
              ]}>
                {questionsRemaining === 0 ? 'No questions left' : 
                 questionsRemaining === 1 ? '1 question left' : 
                 `${questionsRemaining} questions left`}
              </Text>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarTrack}>
                  <Animated.View
                    style={[
                      styles.progressBar,
                      {
                        width: progressWidth.interpolate({
                          inputRange: [0, 100],
                          outputRange: ['0%', '100%'],
                          extrapolate: 'clamp',
                        }),
                        backgroundColor: progressPercentage >= 90
                          ? theme.colors.error[500]
                          : progressPercentage >= 70
                          ? theme.colors.warning[500]
                          : progressPercentage >= 40
                          ? theme.colors.primary[500]
                          : theme.colors.accent[500],
                      }
                    ]}
                  />
                </View>
                <Text style={styles.progressPercentage}>
                  {Math.round(progressPercentage)}%
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionContainer}>
            {/* Audio Toggle Button */}
            <TouchableOpacity
              style={styles.audioToggleButton}
              onPress={handleAudioToggle}
              activeOpacity={0.7}
              {...accessibilityHelpers.button(
                'Toggle audio',
                `Turn ${audioSettings.enabled ? 'off' : 'on'} audio effects`
              )}
            >
              {audioSettings.enabled ? (
                <SpeakerIcon size={20} color={currentTheme.colors.text.secondary} />
              ) : (
                <SpeakerOffIcon size={20} color={currentTheme.colors.text.secondary} />
              )}
            </TouchableOpacity>

            {/* Give Up Button */}
            <Animated.View style={{ transform: [{ scale: giveUpButtonScale }] }}>
              <TouchableOpacity
                style={[
                  styles.giveUpButton,
                  disabled && styles.giveUpButtonDisabled,
                ]}
                onPress={handleGiveUpPress}
                disabled={disabled}
                activeOpacity={0.8}
                {...accessibilityHelpers.button(
                  'Give up',
                  'End the current game and reveal the answer'
                )}
              >
                <Text style={[
                  styles.giveUpButtonText,
                  disabled && styles.giveUpButtonTextDisabled,
                ]}>
                  Give Up
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </View>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background.elevated,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    position: 'relative', // Ensure modal can position relative to viewport
    overflow: 'visible', // Don't clip the modal
    ...theme.shadows.sm,
  },

  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // Progress Container
  progressContainer: {
    flex: 1,
  },


  // Question Counter
  questionCounter: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: theme.spacing[2],
  },
  
  questionNumber: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeights.tight * theme.typography.fontSizes.lg,
  },
  
  questionTotal: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.tertiary,
    marginTop: -2,
  },

  // Progress Details
  progressDetails: {
    flex: 1,
  },
  
  progressLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[2],
  },
  
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
  },
  
  progressBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: theme.colors.neutral[200],
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  
  progressBar: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    // Background color handled by animation
  },
  
  progressPercentage: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.tertiary,
    minWidth: 32,
    textAlign: 'right',
  },

  // Action Container
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
    marginLeft: theme.spacing[4],
  },

  // Audio Toggle Button - bigger for mobile
  audioToggleButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.background.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },

  
  giveUpButton: {
    backgroundColor: theme.colors.error[500],
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[4],
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 96,
    minHeight: 44,
    borderWidth: 0,
    ...theme.shadows.md,
  },
  
  giveUpButtonDisabled: {
    backgroundColor: theme.colors.neutral[300],
    opacity: 0.6,
  },
  
  giveUpButtonText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.inverse,
  },
  
  giveUpButtonTextDisabled: {
    color: theme.colors.text.tertiary,
  },

});

export default GameHeader;