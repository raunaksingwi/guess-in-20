import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, flex, text, spacing } from '../styles';
import { GameEndScreenProps } from '../types/game';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { touchableStyles, accessibilityHelpers } from '../utils/touchUtils';

const GameEndScreen: React.FC<GameEndScreenProps> = ({
  gameResult,
  secretItem,
  questionsUsed,
  gameHistory,
  onPlayAgain,
}) => {
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, responsiveFontSize, wp } = useResponsive();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const iconScaleAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const buttonScaleAnim = useRef(new Animated.Value(0.9)).current;

  // Initialize animations on mount
  useEffect(() => {
    const animationSequence = Animated.sequence([
      // Initial fade and scale in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      // Icon bounce animation
      Animated.timing(iconScaleAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      // Button scale in
      Animated.timing(buttonScaleAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animationSequence.start();
  }, [fadeAnim, scaleAnim, iconScaleAnim, slideAnim, buttonScaleAnim]);

  // Button press animation
  const handlePlayAgainPress = () => {
    playEffect('button_click');
    Animated.sequence([
      Animated.timing(buttonScaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onPlayAgain();
    });
  };
  const getResultConfig = () => {
    switch (gameResult) {
      case 'won':
        return {
          icon: 'trophy',
          iconColor: theme.colors.success[600],
          title: 'Congratulations!',
          message: `You guessed it correctly in ${questionsUsed} questions!`,
          backgroundColor: theme.colors.success[50],
          borderColor: theme.colors.success[200],
        };
      case 'lost':
        return {
          icon: 'close-circle',
          iconColor: theme.colors.error[600],
          title: 'Game Over',
          message: `You've used all 20 questions. Better luck next time!`,
          backgroundColor: theme.colors.error[50],
          borderColor: theme.colors.error[200],
        };
      case 'gave_up':
        return {
          icon: 'flag',
          iconColor: theme.colors.warning[600],
          title: 'Game Ended',
          message: `You gave up after ${questionsUsed} questions.`,
          backgroundColor: theme.colors.warning[50],
          borderColor: theme.colors.warning[200],
        };
      default:
        return {
          icon: 'help-circle',
          iconColor: theme.colors.neutral[600],
          title: 'Game Ended',
          message: 'The game has ended.',
          backgroundColor: theme.colors.neutral[50],
          borderColor: theme.colors.neutral[200],
        };
    }
  };

  const resultConfig = getResultConfig();

  // Responsive styles
  const containerPadding = responsiveSpacing({
    xs: theme.spacing[3],
    sm: theme.spacing[4],
    md: theme.spacing[6],
  });

  const cardPadding = responsiveSpacing({
    xs: theme.spacing[4],
    sm: theme.spacing[6],
    md: theme.spacing[8],
  });

  const titleFontSize = responsiveFontSize({
    xs: theme.typography.fontSizes.xl,
    sm: theme.typography.fontSizes['2xl'],
    md: theme.typography.fontSizes['3xl'],
  });

  const iconSize = deviceType.isPhone ? 40 : deviceType.isTablet ? 48 : 56;
  const iconContainerSize = deviceType.isPhone ? 80 : deviceType.isTablet ? 96 : 112;

  return (
    <View style={[styles.container, flex.center, { padding: containerPadding }]}>
      <Animated.View
        style={[
          styles.resultCard,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim }
            ],
            padding: cardPadding,
            maxWidth: deviceType.isPhone ? wp(95) : deviceType.isTablet ? wp(80) : 500,
          },
        ]}
      >
        <View style={[flex.center, spacing.mb6]}>
          <Animated.View
            style={[
              styles.iconContainer,
              {
                backgroundColor: resultConfig.backgroundColor,
                borderColor: resultConfig.borderColor,
                transform: [{ scale: iconScaleAnim }],
                width: iconContainerSize,
                height: iconContainerSize,
              },
            ]}
          >
            <Icon
              name={resultConfig.icon}
              size={iconSize}
              color={resultConfig.iconColor}
            />
          </Animated.View>
        </View>

        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <Text style={[text.bold, text.center, spacing.mb3, { fontSize: titleFontSize }]}>
            {resultConfig.title}
          </Text>

          <Text style={[text.base, text.secondary, text.center, spacing.mb6]}>
            {resultConfig.message}
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.secretItemContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[text.lg, text.medium, text.center, spacing.mb2]}>
            The answer was:
          </Text>
          <Text style={[text.xl, text.bold, text.center, { color: theme.colors.primary[600] }]}>
            {secretItem}
          </Text>
        </Animated.View>

        <Animated.View
          style={{
            transform: [{ scale: buttonScaleAnim }],
          }}
        >
          <TouchableOpacity
            style={[styles.playAgainButton, touchableStyles.largeButton.style]}
            onPress={handlePlayAgainPress}
            activeOpacity={touchableStyles.largeButton.activeOpacity}
            {...accessibilityHelpers.button('Play again', 'Start a new game with a different item to guess')}
          >
            <Icon
              name="refresh"
              size={24}
              color="white"
              style={spacing.mr2}
            />
            <Text style={[text.lg, text.medium, { color: 'white' }]}>
              Play Again
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  resultCard: {
    width: '100%',
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.background.primary,
    ...theme.shadows.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  iconContainer: {
    borderRadius: theme.borderRadius.full,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[4],
    ...theme.shadows.md,
  },
  secretItemContainer: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[6],
    marginBottom: theme.spacing[6],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadows.sm,
  },
  playAgainButton: {
    backgroundColor: theme.colors.primary[600],
    paddingHorizontal: theme.spacing[8],
    paddingVertical: theme.spacing[4],
    borderRadius: theme.borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: theme.colors.primary[700],
    minHeight: 56,
  },
});

export default GameEndScreen;