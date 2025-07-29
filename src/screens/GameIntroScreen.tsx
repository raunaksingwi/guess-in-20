import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, flex, text, spacing, shadow } from '../styles';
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

const GameIntroScreen: React.FC<GameIntroScreenProps> = ({ onStartGame }) => {
  const [isStarting, setIsStarting] = useState(false);
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, responsiveFontSize, wp } = useResponsive();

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

  return (
    <View style={[styles.container, flex.center, { padding: containerPadding }]}>
      <Animated.View
        style={[
          styles.introCard,
          {
            padding: cardPadding,
            maxWidth: deviceType.isPhone ? wp(95) : deviceType.isTablet ? wp(80) : 500,
            opacity: cardFade,
            transform: [
              { scale: cardScale },
              { translateY: cardSlide }
            ]
          }
        ]}
      >
        <Animated.View
          style={[
            flex.row,
            flex.center,
            spacing.mb4,
            { opacity: titleFade }
          ]}
        >
          <View style={spacing.mr3}>
            <Icon
              name="game-controller"
              size={iconSize}
              color={theme.colors.primary[600]}
            />
          </View>
          <Text style={[text.bold, text.center, {
            color: theme.colors.primary[700],
            fontSize: titleFontSize,
          }]}>
            Guess in 20
          </Text>
        </Animated.View>

        <Animated.View style={{ opacity: subtitleFade }}>
          <Text style={[text.lg, text.secondary, text.center, spacing.mb6]}>
            I'm thinking of something... Can you guess what it is in 20 questions?
          </Text>
        </Animated.View>

        <Animated.View style={[styles.rulesContainer, { opacity: rulesFade }]}>
          <Text style={[text.lg, text.medium, spacing.mb3]}>How to Play:</Text>

          <View style={[flex.row, spacing.mb3, flex.alignStart]}>
            <View style={[spacing.mr3, spacing.mt1]}>
              <Icon
                name="help-circle"
                size={20}
                color={theme.colors.primary[500]}
              />
            </View>
            <Text style={[text.base, text.secondary, { flex: 1, lineHeight: 22 }]}>
              Ask yes or no questions to narrow down the possibilities
            </Text>
          </View>

          <View style={[flex.row, spacing.mb3, flex.alignStart]}>
            <View style={[spacing.mr3, spacing.mt1]}>
              <Icon
                name="time"
                size={20}
                color={theme.colors.primary[500]}
              />
            </View>
            <Text style={[text.base, text.secondary, { flex: 1, lineHeight: 22 }]}>
              You have 20 questions to guess correctly
            </Text>
          </View>

          <View style={[flex.row, spacing.mb4, flex.alignStart]}>
            <View style={[spacing.mr3, spacing.mt1]}>
              <Icon
                name="trophy"
                size={20}
                color={theme.colors.primary[500]}
              />
            </View>
            <Text style={[text.base, text.secondary, { flex: 1, lineHeight: 22 }]}>
              Make your final guess when you think you know the answer
            </Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            { opacity: buttonFade },
            { transform: [{ scale: buttonScale }] }
          ]}
        >
          <TouchableOpacity
            style={[
              styles.startButton,
              touchableStyles.largeButton.style,
              isStarting && styles.startButtonDisabled
            ]}
            onPress={handleStartGame}
            disabled={isStarting}
            activeOpacity={touchableStyles.largeButton.activeOpacity}
            {...accessibilityHelpers.button(
              isStarting ? 'Starting game...' : 'Start new game',
              'Tap to begin a new 20 questions game'
            )}
          >
            {isStarting ? (
              <>
                <View style={spacing.mr2}>
                  <Text style={{ color: 'white' }}>⏳</Text>
                </View>
                <Text style={[text.lg, text.medium, { color: 'white' }]}>
                  Starting...
                </Text>
              </>
            ) : (
              <>
                <View style={spacing.mr2}>
                  <Icon
                    name="play-circle"
                    size={24}
                    color="white"
                  />
                </View>
                <Text style={[text.lg, text.medium, { color: 'white' }]}>
                  Start Game
                </Text>
              </>
            )}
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
  introCard: {
    width: '100%',
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.background.primary,
    ...theme.shadows.lg,
  },
  rulesContainer: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[4],
    marginBottom: theme.spacing[6],
  },
  startButton: {
    backgroundColor: theme.colors.primary[600],
    paddingHorizontal: theme.spacing[8],
    paddingVertical: theme.spacing[4],
    borderRadius: theme.borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
    // Enhanced touch feedback
    transform: [{ scale: 1 }],
  },
  startButtonDisabled: {
    backgroundColor: theme.colors.primary[400],
    opacity: 0.8,
  },
});

export default GameIntroScreen;