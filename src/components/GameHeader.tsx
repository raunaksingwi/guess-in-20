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
  const [showGiveUpModal, setShowGiveUpModal] = useState(false);
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, wp } = useResponsive();

  const progressPercentage = (questionsUsed / maxQuestions) * 100;
  const questionsRemaining = maxQuestions - questionsUsed;

  // Animation values
  const progressWidth = useRef(new Animated.Value(0)).current;
  const giveUpButtonScale = useRef(new Animated.Value(1)).current;
  const modalFade = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.8)).current;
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

    // Animate modal in
    setShowGiveUpModal(true);
    Animated.parallel([
      createFadeAnimation(modalFade, 1, AnimationPresets.timing.normal),
      createScaleAnimation(modalScale, 1, AnimationPresets.timing.normal),
    ]).start();
  };

  const handleConfirmGiveUp = () => {
    playEffect('button_click');

    // Animate modal out
    Animated.parallel([
      createFadeAnimation(modalFade, 0, AnimationPresets.timing.fast),
      createScaleAnimation(modalScale, 0.8, AnimationPresets.timing.fast),
    ]).start(() => {
      setShowGiveUpModal(false);
      modalFade.setValue(0);
      modalScale.setValue(0.8);
      onGiveUp();
    });
  };

  const handleCancelGiveUp = () => {
    playEffect('button_click');

    // Animate modal out
    Animated.parallel([
      createFadeAnimation(modalFade, 0, AnimationPresets.timing.fast),
      createScaleAnimation(modalScale, 0.8, AnimationPresets.timing.fast),
    ]).start(() => {
      setShowGiveUpModal(false);
      modalFade.setValue(0);
      modalScale.setValue(0.8);
    });
  };

  // Responsive styles
  const headerPadding = responsiveSpacing({
    xs: theme.spacing[3],
    sm: theme.spacing[4],
    md: theme.spacing[5],
  });

  const modalWidth = deviceType.isPhone ? wp(90) : deviceType.isTablet ? wp(70) : 400;

  return (
    <>
      <View style={[styles.container, {
        paddingHorizontal: headerPadding,
        paddingVertical: responsiveSpacing({ xs: theme.spacing[2], sm: theme.spacing[3] })
      }]}>
        {/* Question Counter Section */}
        <Animated.View
          style={[
            styles.counterSection,
            { transform: [{ scale: counterPulse }] }
          ]}
        >
          <Text style={[
            deviceType.isPhone ? text.base : text.lg,
            text.medium,
            styles.questionText,
            questionsRemaining <= 3 && { color: theme.colors.error[600] }
          ]}>
            Question {questionsUsed} of {maxQuestions}
          </Text>
          <Text style={[
            deviceType.isPhone ? text.xs : text.sm,
            styles.remainingText,
            questionsRemaining <= 3 && { color: theme.colors.error[500] }
          ]}>
            {questionsRemaining} questions remaining
          </Text>
        </Animated.View>

        {/* Progress Bar Section */}
        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progressWidth.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                    extrapolate: 'clamp',
                  }),
                  backgroundColor: progressPercentage > 80
                    ? theme.colors.warning[500]
                    : progressPercentage > 60
                    ? theme.colors.primary[500]
                    : theme.colors.success[500],
                },
              ]}
            />
          </View>
          <Text style={[text.xs, styles.progressText]}>
            {Math.round(progressPercentage)}% complete
          </Text>
        </View>

        {/* Give Up Button */}
        <View style={styles.actionSection}>
          <Animated.View style={{ transform: [{ scale: giveUpButtonScale }] }}>
            <TouchableOpacity
              style={[
                styles.giveUpButton,
                touchableStyles.button.style,
                disabled && styles.giveUpButtonDisabled,
              ]}
              onPress={handleGiveUpPress}
              disabled={disabled}
              activeOpacity={touchableStyles.button.activeOpacity}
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

      {/* Give Up Confirmation Modal */}
      {showGiveUpModal && (
        <Animated.View
          style={[
            styles.modalOverlay,
            { opacity: modalFade }
          ]}
        >
          <Animated.View
            style={[
              styles.modalContainer,
              {
                width: modalWidth,
                margin: responsiveSpacing({ xs: theme.spacing[4], sm: theme.spacing[6] }),
                transform: [{ scale: modalScale }]
              }
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[
                deviceType.isPhone ? text.lg : text.xl,
                text.medium,
                styles.modalTitle
              ]}>
                Give Up?
              </Text>
            </View>

            <View style={styles.modalBody}>
              <Text style={[text.base, styles.modalMessage]}>
                Are you sure you want to give up? The secret item will be revealed and the game will end.
              </Text>
              <Text style={[text.sm, styles.modalSubMessage]}>
                You've used {questionsUsed} of {maxQuestions} questions so far.
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, touchableStyles.button.style]}
                onPress={handleCancelGiveUp}
                activeOpacity={touchableStyles.button.activeOpacity}
                {...accessibilityHelpers.button('Keep playing', 'Continue the current game')}
              >
                <Text style={[text.base, text.medium, styles.cancelButtonText]}>
                  Keep Playing
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton, touchableStyles.button.style]}
                onPress={handleConfirmGiveUp}
                activeOpacity={touchableStyles.button.activeOpacity}
                {...accessibilityHelpers.button('Give up', 'End the game and show the answer')}
              >
                <Text style={[text.base, text.medium, styles.confirmButtonText]}>
                  Give Up
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    ...theme.shadows.sm,
  },

  // Question Counter Section
  counterSection: {
    alignItems: 'center',
    marginBottom: theme.spacing[3],
  },
  questionText: {
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  remainingText: {
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
    textAlign: 'center',
  },

  // Progress Bar Section
  progressSection: {
    marginBottom: theme.spacing[3],
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.neutral[200],
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing[1],
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    // Animation handled by Animated.View
  },
  progressText: {
    color: theme.colors.text.tertiary,
    textAlign: 'center',
  },

  // Action Section
  actionSection: {
    alignItems: 'center',
  },
  giveUpButton: {
    backgroundColor: theme.colors.error[600],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    minWidth: 100,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  giveUpButtonDisabled: {
    backgroundColor: theme.colors.neutral[300],
    ...theme.shadows.sm,
  },
  giveUpButtonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
  },
  giveUpButtonTextDisabled: {
    color: theme.colors.text.tertiary,
  },

  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing[4],
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    maxWidth: '100%',
    ...theme.shadows.xl,
  },
  modalHeader: {
    padding: theme.spacing[4],
    paddingBottom: theme.spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  modalTitle: {
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  modalBody: {
    padding: theme.spacing[4],
    paddingTop: theme.spacing[3],
    paddingBottom: theme.spacing[3],
  },
  modalMessage: {
    color: theme.colors.text.primary,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
    marginBottom: theme.spacing[2],
  },
  modalSubMessage: {
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.sm,
  },
  modalActions: {
    flexDirection: 'row',
    padding: theme.spacing[4],
    paddingTop: theme.spacing[2],
    gap: theme.spacing[3],
  },
  modalButton: {
    flex: 1,
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  cancelButton: {
    backgroundColor: theme.colors.neutral[100],
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },
  cancelButtonText: {
    color: theme.colors.text.primary,
  },
  confirmButton: {
    backgroundColor: theme.colors.error[600],
  },
  confirmButtonText: {
    color: theme.colors.text.inverse,
  },
});

export default GameHeader;