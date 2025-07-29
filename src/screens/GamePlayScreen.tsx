import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { GamePlayScreenProps } from '../types/game';
import ChatInterface from '../components/ChatInterface';
import GameHeader from '../components/GameHeader';
import { createEntranceAnimation } from '../utils/animations';
import { useTheme } from '../contexts/ThemeContext';

const GamePlayScreen: React.FC<GamePlayScreenProps> = ({
  questionsUsed,
  maxQuestions,
  gameHistory,
  isLoading,
  onSendMessage,
  onGiveUp,
}) => {
  const { theme } = useTheme();
  // Animation values for entrance
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerScale = useRef(new Animated.Value(0.9)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;

  const chatFade = useRef(new Animated.Value(0)).current;
  const chatScale = useRef(new Animated.Value(0.95)).current;
  const chatSlide = useRef(new Animated.Value(30)).current;

  // Entrance animation on mount
  useEffect(() => {
    const entranceSequence = Animated.sequence([
      // Header entrance
      createEntranceAnimation(headerFade, headerScale, headerSlide),
      // Chat interface entrance with slight delay
      Animated.delay(150),
      createEntranceAnimation(chatFade, chatScale, chatSlide),
    ]);

    entranceSequence.start();
  }, [headerFade, headerScale, headerSlide, chatFade, chatScale, chatSlide]);

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {/* Game Header */}
      <Animated.View
        style={{
          opacity: headerFade,
          transform: [
            { scale: headerScale },
            { translateY: headerSlide }
          ]
        }}
      >
        <GameHeader
          questionsUsed={questionsUsed}
          maxQuestions={maxQuestions}
          onGiveUp={onGiveUp}
          disabled={isLoading}
        />
      </Animated.View>

      {/* Chat Interface */}
      <Animated.View
        style={[
          styles.chatContainer,
          {
            opacity: chatFade,
            transform: [
              { scale: chatScale },
              { translateY: chatSlide }
            ]
          }
        ]}
      >
        <ChatInterface
          entries={gameHistory}
          onSubmitMessage={onSendMessage}
          disabled={isLoading}
          questionsUsed={questionsUsed}
          maxQuestions={maxQuestions}
          onGiveUp={onGiveUp}
        />
      </Animated.View>
    </View>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  chatContainer: {
    flex: 1,
  },
});

export default GamePlayScreen;