import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { flex, text, spacing, shadow } from '../styles';
import { useTheme } from '../contexts/ThemeContext';
import { GameIntroScreenProps } from '../types/game';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { useSafeArea } from '../contexts/SafeAreaContext';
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
  const { deviceType, responsiveSpacing, responsiveFontSize } = useResponsive();
  const { theme } = useTheme();
  const { SafeAreaView } = useSafeArea();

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

  const titleFontSize = responsiveFontSize({
    xs: theme.typography.fontSizes['2xl'],
    sm: theme.typography.fontSizes['3xl'],
    md: theme.typography.fontSizes['4xl'],
  });

  const iconSize = deviceType.isPhone ? 20 : deviceType.isTablet ? 24 : 28;

  const styles = createStyles(theme, deviceType);

  return (
    <SafeAreaView style={styles.container}>
      {/* Background with subtle gradient effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Scrollable content with simplified layout */}
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        bounces={true}
        keyboardShouldPersistTaps="handled"
        alwaysBounceVertical={false}
      >
        <Animated.View
          style={[
            styles.heroCard,
            {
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
              size={deviceType.isPhone ? "lg" : "xl"}
              disabled={isStarting}
              loading={isStarting}
              icon={!isStarting ? <PlayIcon size={deviceType.isPhone ? 18 : 20} color={theme.colors.text.inverse} /> : undefined}
              accessibilityLabel={isStarting ? 'Starting game...' : 'Start new game'}
              accessibilityHint="Tap to begin a new 20 questions game"
            />
            
            <Text style={styles.helpText}>
              Ready for the challenge? Let's begin!
            </Text>
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (theme: any, deviceType: any) => {
  const spacing = deviceType.isPhone ? theme.spacing[3] : deviceType.isTablet ? theme.spacing[4] : theme.spacing[5];
  // Much smaller vertical spacing to fit content on one screen
  const verticalSpacing = deviceType.isPhone ? theme.spacing[2] : deviceType.isTablet ? theme.spacing[3] : theme.spacing[4];
  
  return StyleSheet.create({
    // Standard React Native Web container pattern
    container: {
      flex: 1, // This is the key - let flex handle the layout
      backgroundColor: theme.colors.background.secondary,
    },
    
    // Background gradient effect
    backgroundGradient: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.background.secondary,
    },

    // Standard ScrollView container  
    scrollContainer: {
      flex: 1,
    },
    
    // Content container - simple layout that prevents overflow
    contentContainer: {
      alignItems: 'center',
      paddingHorizontal: spacing,
      paddingVertical: verticalSpacing,
    },
    
    // Hero Card - standard responsive layout
    heroCard: {
      width: '100%',
      maxWidth: 600,
      backgroundColor: 'transparent',
      alignSelf: 'center',
    },
    
    // Hero Section - much more compact
    heroSection: {
      alignItems: 'center',
      marginBottom: deviceType.isPhone ? theme.spacing[3] : theme.spacing[4],
    },
    
    iconContainer: {
      marginBottom: deviceType.isPhone ? theme.spacing[2] : theme.spacing[3],
    },
    
    iconBackground: {
      width: deviceType.isPhone ? 48 : 64,
      height: deviceType.isPhone ? 48 : 64,
      borderRadius: deviceType.isPhone ? 24 : 32,
      backgroundColor: theme.colors.primary[100],
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.shadows.md,
    },
    
    title: {
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.fontWeights.bold,
      color: theme.colors.text.primary,
      textAlign: 'center',
      marginBottom: deviceType.isPhone ? theme.spacing[1] : theme.spacing[2],
    },
    
    subtitle: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.regular,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSizes.lg * theme.typography.lineHeights.relaxed,
      marginBottom: deviceType.isPhone ? theme.spacing[3] : theme.spacing[4],
    },
    
    // Features Container - more compact
    featuresContainer: {
      marginBottom: deviceType.isPhone ? theme.spacing[3] : theme.spacing[4],
      width: '100%',
    },
    
    featureRow: {
      flexDirection: 'row',
      marginBottom: deviceType.isPhone ? theme.spacing[2] : theme.spacing[3],
      gap: theme.spacing[2],
      justifyContent: 'space-between',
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
    
    helpText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: deviceType.isPhone ? theme.typography.fontSizes.xs : theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.regular,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      marginTop: deviceType.isPhone ? theme.spacing[2] : theme.spacing[3],
    },
    
    // Icon Text Styles
    featureIconText: {
      fontSize: 20,
      textAlign: 'center',
      fontWeight: theme.typography.fontWeights.bold,
    },
  });
};

export default GameIntroScreen;