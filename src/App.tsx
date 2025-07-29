import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Text, Animated } from 'react-native';

// Import screens
import GameIntroScreen from './screens/GameIntroScreen';
import GamePlayScreen from './screens/GamePlayScreen';
import GameEndScreen from './screens/GameEndScreen';
import ErrorBoundary from './components/ErrorBoundary';
import AudioEffectsManager from './components/AudioEffectsManager';
// import ErrorNotificationSystem from './components/ErrorNotificationSystem';

// Import hooks
import { useGameLogic } from './hooks/useGameLogic';
import { useAudioEffects } from './hooks/useAudioEffects';
import { useResponsive } from './hooks/useResponsive';

// Import design system
import { theme, flex, text } from './styles';
import { ScreenTransitions } from './utils/animations';
import { AppError, ErrorHandler } from './utils/errorHandling';

// Component to handle game logic with error boundary
const GameLogicProvider: React.FC<{ children: (gameState: any) => React.ReactNode }> = ({ children }) => {
  const [hasError, setHasError] = useState(false);

  try {
    const gameState = useGameLogic();
    return <>{children(gameState)}</>;
  } catch (error) {
    console.error('Error in game logic:', error);
    if (!hasError) {
      setHasError(true);
    }

    // Fallback state
    const fallbackState = {
      gamePhase: 'intro' as const,
      questionsUsed: 0,
      maxQuestions: 20,
      gameHistory: [],
      secretItem: '',
      isLoading: false,
      startNewGame: () => console.log('Start game - fallback'),
      handleMessage: (msg: string) => console.log('Handle message - fallback:', msg),
      resetGame: () => console.log('Reset game - fallback'),
      giveUp: () => console.log('Give up - fallback'),
    };

    return <>{children(fallbackState)}</>;
  }
};

const App: React.FC = () => {
  const { playEffect } = useAudioEffects();
  const { deviceType, wp, hp } = useResponsive();
  const [errorHandler] = useState(() => ErrorHandler.getInstance());

  // Screen transition animations
  const screenFade = useRef(new Animated.Value(1)).current;
  const screenScale = useRef(new Animated.Value(1)).current;
  const [currentPhase, setCurrentPhase] = useState<string>('intro');

  // Play audio effects based on game events
  const handleGameEvent = (eventType: string, gameState: any) => {
    switch (eventType) {
      case 'game_start':
        playEffect('game_start');
        break;
      case 'game_won':
        playEffect('game_won');
        break;
      case 'game_lost':
        playEffect('game_lost');
        break;
      case 'give_up':
        playEffect('give_up');
        break;
    }
  };

  // Handle error retry attempts
  const handleErrorRetry = (error: AppError) => {
    console.log('Retrying operation for error:', error.id);
    // Here you could implement specific retry logic based on error type
    // For now, we'll just log it
  };

  // Handle error boundary errors
  const handleErrorBoundaryError = (error: AppError) => {
    console.error('Error boundary caught error:', error);
    // Additional error handling logic could go here
  };

  return (
    <ErrorBoundary
      onError={handleErrorBoundaryError}
      showErrorDetails={typeof __DEV__ !== 'undefined' ? __DEV__ : false}
    >
      <View style={styles.container}>
        <AudioEffectsManager>
          <GameLogicProvider>
            {(gameState) => {
            const {
              gamePhase,
              questionsUsed,
              maxQuestions,
              gameHistory,
              secretItem,
              isLoading,
              startNewGame,
              handleMessage,
              resetGame,
              giveUp
            } = gameState;

            // Handle screen transitions
            useEffect(() => {
              if (gamePhase !== currentPhase) {
                // Animate out current screen
                const transition = ScreenTransitions.fadeScale(screenFade, screenScale);
                transition.exit.start(() => {
                  setCurrentPhase(gamePhase);
                  // Animate in new screen
                  transition.enter.start();
                });
              }
            }, [gamePhase, currentPhase, screenFade, screenScale]);

            // Render current screen based on game phase
            const renderCurrentScreen = () => {
              switch (gamePhase) {
                case 'intro':
                  return (
                    <GameIntroScreen
                      onStartGame={() => {
                        handleGameEvent('game_start', gameState);
                        startNewGame();
                      }}
                    />
                  );

                case 'waiting':
                case 'playing':
                  return (
                    <GamePlayScreen
                      questionsUsed={questionsUsed}
                      maxQuestions={maxQuestions}
                      gameHistory={gameHistory}
                      isLoading={isLoading}
                      onSendMessage={handleMessage}
                      onGiveUp={() => {
                        handleGameEvent('give_up', gameState);
                        giveUp();
                      }}
                    />
                  );

                case 'won':
                  handleGameEvent('game_won', gameState);
                  return (
                    <GameEndScreen
                      gameResult={gamePhase}
                      secretItem={secretItem}
                      questionsUsed={questionsUsed}
                      gameHistory={gameHistory}
                      onPlayAgain={resetGame}
                    />
                  );

                case 'lost':
                  handleGameEvent('game_lost', gameState);
                  return (
                    <GameEndScreen
                      gameResult={gamePhase}
                      secretItem={secretItem}
                      questionsUsed={questionsUsed}
                      gameHistory={gameHistory}
                      onPlayAgain={resetGame}
                    />
                  );

                case 'gave_up':
                  return (
                    <GameEndScreen
                      gameResult={gamePhase}
                      secretItem={secretItem}
                      questionsUsed={questionsUsed}
                      gameHistory={gameHistory}
                      onPlayAgain={resetGame}
                    />
                  );

                default:
                  return <GameIntroScreen onStartGame={startNewGame} />;
              }
            };

            return (
              <Animated.View
                style={[
                  styles.screenContainer,
                  {
                    opacity: screenFade,
                    transform: [{ scale: screenScale }]
                  }
                ]}
              >
                {renderCurrentScreen()}

                {/* Error notification system overlay - temporarily disabled for debugging */}
                {/* <ErrorNotificationSystem
                  maxNotifications={3}
                  autoHideDelay={5000}
                  position="top"
                  onErrorRetry={handleErrorRetry}
                /> */}
              </Animated.View>
            );
          }}
        </GameLogicProvider>
        </AudioEffectsManager>
      </View>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    // Ensure proper layout on all screen sizes
    minHeight: '100vh',
    width: '100%',
  },
  screenContainer: {
    flex: 1,
  },
});

export default App;