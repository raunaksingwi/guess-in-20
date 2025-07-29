import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { flex, text, spacing } from '../styles';
import { useTheme } from '../contexts/ThemeContext';
import { GameEndScreenProps } from '../types/game';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { touchableStyles, accessibilityHelpers } from '../utils/touchUtils';
import { TrophyIcon, AlertCircleIcon, QuestionMarkIcon, RefreshIcon } from '../components/icons';
import { Button, Card } from '../components';

const GameEndScreen: React.FC<GameEndScreenProps> = ({
  gameResult,
  secretItem,
  questionsUsed,
  gameHistory,
  onPlayAgain,
}) => {
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, responsiveFontSize, wp } = useResponsive();
  const { theme } = useTheme();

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
          IconComponent: TrophyIcon,
          iconColor: theme.colors.warning[600],
          title: 'Incredible!',
          subtitle: 'You solved the mystery!',
          message: `Solved in just ${questionsUsed} ${questionsUsed === 1 ? 'question' : 'questions'}`,
          backgroundColor: theme.colors.success[50],
          borderColor: theme.colors.success[200],
          accentColor: theme.colors.success[600],
        };
      case 'lost':
        return {
          IconComponent: AlertCircleIcon,
          iconColor: theme.colors.error[600],
          title: 'So Close!',
          subtitle: 'Out of questions',
          message: `You used all 20 questions, but gave it a great try!`,
          backgroundColor: theme.colors.error[50],
          borderColor: theme.colors.error[200],
          accentColor: theme.colors.error[600],
        };
      case 'gave_up':
        return {
          IconComponent: QuestionMarkIcon,
          iconColor: theme.colors.warning[600],
          title: 'Mystery Revealed',
          subtitle: 'You decided to stop',
          message: `You asked ${questionsUsed} thoughtful ${questionsUsed === 1 ? 'question' : 'questions'}`,
          backgroundColor: theme.colors.warning[50],
          borderColor: theme.colors.warning[200],
          accentColor: theme.colors.warning[600],
        };
      default:
        return {
          IconComponent: QuestionMarkIcon,
          iconColor: theme.colors.neutral[600],
          title: 'Game Complete',
          subtitle: 'Thanks for playing',
          message: 'The mystery has been revealed.',
          backgroundColor: theme.colors.neutral[50],
          borderColor: theme.colors.neutral[200],
          accentColor: theme.colors.neutral[600],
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

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {/* Background with subtle gradient */}
      <View style={[styles.backgroundGradient, { backgroundColor: resultConfig.backgroundColor }]} />
      
      <View style={[styles.contentContainer, { padding: containerPadding }]}>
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
              maxWidth: deviceType.isPhone ? wp(95) : deviceType.isTablet ? wp(85) : 560,
            },
          ]}
        >
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Animated.View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: resultConfig.backgroundColor,
                  borderColor: resultConfig.accentColor,
                  transform: [{ scale: iconScaleAnim }],
                  width: iconContainerSize,
                  height: iconContainerSize,
                },
              ]}
            >
              <resultConfig.IconComponent size={iconSize} color={resultConfig.iconColor} />
            </Animated.View>

            <Animated.View
              style={[
                styles.titleContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                }
              ]}
            >
              <Text style={[styles.title, { fontSize: titleFontSize, color: resultConfig.accentColor }]}>
                {resultConfig.title}
              </Text>
              <Text style={styles.subtitle}>
                {resultConfig.subtitle}
              </Text>
              <Text style={styles.message}>
                {resultConfig.message}
              </Text>
            </Animated.View>
          </View>

          {/* Results Summary */}
          <Animated.View
            style={[
              styles.summaryContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.summaryGrid}>
              <Card variant="elevated" size="md" style={styles.summaryCard}>
                <Text style={styles.summaryNumber}>{questionsUsed}</Text>
                <Text style={styles.summaryLabel}>
                  Question{questionsUsed !== 1 ? 's' : ''} Used
                </Text>
              </Card>
              <Card variant="elevated" size="md" style={styles.summaryCard}>
                <Text style={styles.summaryNumber}>{20 - questionsUsed}</Text>
                <Text style={styles.summaryLabel}>
                  Question{(20 - questionsUsed) !== 1 ? 's' : ''} Left
                </Text>
              </Card>
            </View>
          </Animated.View>

          {/* Secret Item Reveal */}
          <Animated.View
            style={[
              styles.secretItemContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
                borderColor: resultConfig.accentColor,
              },
            ]}
          >
            <Text style={styles.secretItemLabel}>
              The mystery item was:
            </Text>
            <Text style={[styles.secretItemText, { color: resultConfig.accentColor }]}>
              "{secretItem}"
            </Text>
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View
            style={[
              styles.actionsContainer,
              {
                transform: [{ scale: buttonScaleAnim }],
              }
            ]}
          >
            <Button
              title="Play Again"
              onPress={handlePlayAgainPress}
              variant="primary"
              size="lg"
              icon={<RefreshIcon size={20} color="white" />}
              accessibilityLabel="Play again"
              accessibilityHint="Start a new game with a different item to guess"
              style={{ backgroundColor: resultConfig.accentColor }}
            />
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  
  // Background gradient effect
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
  },
  
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Result Card
  resultCard: {
    width: '100%',
    backgroundColor: theme.colors.background.elevated,
    borderRadius: theme.borderRadius['3xl'],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadows.xl,
  },
  
  // Hero Section
  heroSection: {
    alignItems: 'center',
    marginBottom: theme.spacing[8],
  },
  
  iconContainer: {
    borderRadius: theme.borderRadius.full,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[6],
    ...theme.shadows.lg,
  },
  
  emojiIcon: {
    // Font size handled dynamically
  },
  
  titleContainer: {
    alignItems: 'center',
  },
  
  title: {
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeights.bold,
    textAlign: 'center',
    marginBottom: theme.spacing[2],
  },
  
  subtitle: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing[3],
  },
  
  message: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.tertiary,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
  },
  
  // Summary Section
  summaryContainer: {
    marginBottom: theme.spacing[8],
  },
  
  summaryGrid: {
    flexDirection: 'row',
    gap: theme.spacing[4],
  },
  
  summaryCard: {
    flex: 1,
    alignItems: 'center',
  },
  
  summaryNumber: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes['3xl'],
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeights.tight * theme.typography.fontSizes['3xl'],
    marginBottom: theme.spacing[1],
  },
  
  summaryLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.tertiary,
    textAlign: 'center',
  },
  
  // Secret Item Section
  secretItemContainer: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 2,
    padding: theme.spacing[6],
    marginBottom: theme.spacing[8],
    alignItems: 'center',
    ...theme.shadows.md,
  },
  
  secretItemLabel: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[3],
    textAlign: 'center',
  },
  
  secretItemText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: theme.typography.fontWeights.bold,
    textAlign: 'center',
  },
  
  // Actions Section
  actionsContainer: {
    alignItems: 'center',
  },
  
  // Button styles removed - now using Button component
});

export default GameEndScreen;