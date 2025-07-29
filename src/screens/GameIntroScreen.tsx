import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ImageBackground } from 'react-native';
import { flex, text, spacing, shadow } from '../styles';
import { useTheme } from '../contexts/ThemeContext';
import { GameIntroScreenProps } from '../types/game';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { touchableStyles, accessibilityHelpers } from '../utils/touchUtils';
import {
  createEntranceAnimation,
  createButtonPressAnimation,
  createStaggerAnimation,
  AnimationPresets
} from '../utils/animations';
import { 
  LightbulbIcon, 
  QuestionMarkIcon, 
  MicIcon, 
  TrophyIcon,
  PlayIcon
} from '../components/icons';
import { Button, Card } from '../components';

const GameIntroScreen: React.FC<GameIntroScreenProps> = ({ onStartGame }) => {
  const [isStarting, setIsStarting] = useState(false);
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, responsiveFontSize, wp } = useResponsive();
  const { theme } = useTheme();

  // Animation values
  const cardFade = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.8)).current;
  const cardSlide = useRef(new Animated.Value(50)).current;
  const titleFade = useRef(new Animated.Value(0)).current;
  const subtitleFade = useRef(new Animated.Value(0)).current;
  const rulesFade = useRef(new Animated.Value(0)).current;
  const buttonFade = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Entrance animation on mount
  useEffect(() => {
    const entranceSequence = Animated.sequence([
      // Card entrance
      createEntranceAnimation(cardFade, cardScale, cardSlide),
      // Staggered content animation
      Animated.parallel([
        Animated.delay(200),
        createStaggerAnimation([titleFade, subtitleFade, rulesFade, buttonFade], 150),
      ]),
    ]);

    entranceSequence.start();
  }, [cardFade, cardScale, cardSlide, titleFade, subtitleFade, rulesFade, buttonFade]);

  const handleStartGame = async () => {
    createButtonPressAnimation(buttonScale).start();
    playEffect('button_click');
    setIsStarting(true);

    // Add a small delay to show loading state
    setTimeout(() => {
      onStartGame();
      setIsStarting(false);
    }, 500);
  };
  // Responsive styles
  const containerPadding = responsiveSpacing({
    xs: theme.spacing[3],
    sm: theme.spacing[4],
    md: theme.spacing[6],
    lg: theme.spacing[8],
  });

  const cardPadding = responsiveSpacing({
    xs: theme.spacing[4],
    sm: theme.spacing[6],
    md: theme.spacing[8],
    lg: theme.spacing[10],
  });

  const titleFontSize = responsiveFontSize({
    xs: theme.typography.fontSizes['2xl'],
    sm: theme.typography.fontSizes['3xl'],
    md: theme.typography.fontSizes['4xl'],
  });

  const iconSize = deviceType.isPhone ? 28 : deviceType.isTablet ? 32 : 36;

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {/* Background with subtle gradient effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Main content */}
      <View style={styles.contentContainer}>
        <Animated.View
          style={[
            styles.heroCard,
            {
              padding: cardPadding,
              opacity: cardFade,
              transform: [
                { scale: cardScale },
                { translateY: cardSlide }
              ]
            }
          ]}
        >
          {/* Hero Section */}
          <Animated.View
            style={[
              styles.heroSection,
              { opacity: titleFade }
            ]}
          >
            <View style={styles.iconContainer}>
              <View style={styles.iconBackground}>
                <LightbulbIcon size={iconSize} color={theme.colors.primary[600]} />
              </View>
            </View>
            
            <Text style={[styles.title, { fontSize: titleFontSize }]}>
              Guess in 20
            </Text>
            
            <Animated.View style={{ opacity: subtitleFade }}>
              <Text style={styles.subtitle}>
                I'm thinking of something mysterious...{'\n'}
                Can you discover what it is?
              </Text>
            </Animated.View>
          </Animated.View>

          {/* Features Grid */}
          <Animated.View style={[styles.featuresContainer, { opacity: rulesFade }]}>
            <View style={styles.featureRow}>
              <Card variant="elevated" size="md" style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <QuestionMarkIcon size={20} color={theme.colors.accent[600]} />
                </View>
                <Text style={styles.featureTitle}>Ask Questions</Text>
                <Text style={styles.featureText}>Yes or no questions only</Text>
              </Card>
              
              <Card variant="elevated" size="md" style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <Text style={[styles.featureIconText, { color: theme.colors.primary[600] }]}>
                    20
                  </Text>
                </View>
                <Text style={styles.featureTitle}>20 Chances</Text>
                <Text style={styles.featureText}>Make each question count</Text>
              </Card>
            </View>
            
            <View style={styles.featureRow}>
              <Card variant="elevated" size="md" style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <MicIcon size={20} color={theme.colors.secondary[600]} />
                </View>
                <Text style={styles.featureTitle}>Voice Input</Text>
                <Text style={styles.featureText}>Speak or type your questions</Text>
              </Card>
              
              <Card variant="elevated" size="md" style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <TrophyIcon size={20} color={theme.colors.warning} />
                </View>
                <Text style={styles.featureTitle}>Win Big</Text>
                <Text style={styles.featureText}>Guess correctly to win</Text>
              </Card>
            </View>
          </Animated.View>

          {/* CTA Button */}
          <Animated.View
            style={[
              styles.ctaContainer,
              { 
                opacity: buttonFade,
                transform: [{ scale: buttonScale }] 
              }
            ]}
          >
            <Button
              title={isStarting ? "Starting Game..." : "Start Game"}
              onPress={handleStartGame}
              variant="primary"
              size="xl"
              disabled={isStarting}
              loading={isStarting}
              icon={!isStarting ? <PlayIcon size={20} color={theme.colors.text.inverse} /> : undefined}
              accessibilityLabel={isStarting ? 'Starting game...' : 'Start new game'}
              accessibilityHint="Tap to begin a new 20 questions game"
            />
            
            <Text style={styles.helpText}>
              Ready for the challenge? Let's begin!
            </Text>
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
    backgroundColor: theme.colors.background.secondary, // Fallback for React Native
  },
  
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  
  // Hero Card - Full screen layout
  heroCard: {
    width: '100%',
    backgroundColor: 'transparent',
    borderRadius: 0,
    borderWidth: 0,
  },
  
  // Hero Section
  heroSection: {
    alignItems: 'center',
    marginBottom: theme.spacing[8],
  },
  
  iconContainer: {
    marginBottom: theme.spacing[6],
  },
  
  iconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  
  title: {
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing[4],
  },
  
  subtitle: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSizes.lg * theme.typography.lineHeights.relaxed,
    marginBottom: theme.spacing[6],
  },
  
  // Features Container
  featuresContainer: {
    marginBottom: theme.spacing[10],
  },
  
  featureRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing[4],
    gap: theme.spacing[4],
  },
  
  featureCard: {
    flex: 1,
    alignItems: 'center',
  },
  
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[3],
  },
  
  featureTitle: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing[1],
  },
  
  featureText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSizes.sm * theme.typography.lineHeights.normal,
  },
  
  // CTA Section
  ctaContainer: {
    alignItems: 'center',
  },
  
  // Button styles removed - now using Button component
  
  helpText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  
  // Icon Text Styles
  heroIconText: {
    textAlign: 'center',
  },
  
  featureIconText: {
    fontSize: 20,
    textAlign: 'center',
    fontWeight: theme.typography.fontWeights.bold,
  },
  
  buttonIcon: {
    fontSize: 20,
    color: 'white',
  },
  
  // Loading animation
  loadingDots: {
    flexDirection: 'row',
    gap: 4,
  },
  
  loadingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.text.inverse,
  },
  
  loadingDot1: {
    opacity: 0.3,
  },
  
  loadingDot2: {
    opacity: 0.6,
  },
  
  loadingDot3: {
    opacity: 1,
  },
});

export default GameIntroScreen;