import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Text, Animated } from 'react-native';

// Import screens
import GameIntroScreen from './screens/GameIntroScreen';
import GamePlayScreen from './screens/GamePlayScreen';
import GameEndScreen from './screens/GameEndScreen';
import ErrorBoundary from './components/ErrorBoundary';
import AudioEffectsManager from './components/AudioEffectsManager';
import ThemeTransition from './components/ThemeTransition';
import Modal from './components/Modal';
import VoiceControlManager from './components/VoiceControlManager';
// import ErrorNotificationSystem from './components/ErrorNotificationSystem';

// Import hooks
import { useGameLogic } from './hooks/useGameLogic';
import { useAudioEffects } from './hooks/useAudioEffects';
import { useResponsive } from './hooks/useResponsive';

// Import design system
import { flex, text } from './styles';
import { AppError, ErrorHandler } from './utils/errorHandling';

// Import theme context
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { SafeAreaProvider } from './contexts/SafeAreaContext';
import { AccessibilityProvider } from './contexts/AccessibilityContext';

// Import PWA utilities
import { setupPWAListeners, getDeviceInfo } from './utils/pwa';

// Import performance optimizations
import { initializePerformanceOptimizations, cleanupPerformanceOptimizations } from './utils/performanceInit';

// Import browser compatibility utilities
import { getBrowserInfo, getFeatureSupport, getMobileBrowserQuirks } from './utils/browserCompatibility';
import { initializeMobileFallbacks } from './utils/mobileFallbacks';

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

const AppContent: React.FC = () => {
  const { theme } = useTheme();
  const { playEffect } = useAudioEffects();
  const { deviceType, wp, hp } = useResponsive();
  const [errorHandler] = useState(() => ErrorHandler.getInstance());
  
  // Modal state for give up confirmation
  const [showGiveUpModal, setShowGiveUpModal] = useState(false);
  const [giveUpCallback, setGiveUpCallback] = useState<(() => void) | null>(null);
  const modalFade = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.8)).current;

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

  // Modal functions
  const showGiveUpConfirmation = (callback: () => void) => {
    setGiveUpCallback(() => callback);
    setShowGiveUpModal(true);
    Animated.parallel([
      Animated.timing(modalFade, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(modalScale, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const hideGiveUpModal = () => {
    Animated.parallel([
      Animated.timing(modalFade, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(modalScale, {
        toValue: 0.8,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowGiveUpModal(false);
      setGiveUpCallback(null);
      modalFade.setValue(0);
      modalScale.setValue(0.8);
    });
  };

  const handleConfirmGiveUp = () => {
    if (giveUpCallback) {
      giveUpCallback();
    }
    hideGiveUpModal();
  };

  const styles = createStyles(theme);

  return (
    <ErrorBoundary
      onError={handleErrorBoundaryError}
      showErrorDetails={typeof __DEV__ !== 'undefined' ? __DEV__ : false}
    >
      <ThemeTransition style={styles.container}>
        <AudioEffectsManager>
          <VoiceControlManager>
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
                        showGiveUpConfirmation(() => {
                          handleGameEvent('give_up', gameState);
                          giveUp();
                        });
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
              <View style={styles.screenContainer}>
                {renderCurrentScreen()}

                {/* Give Up Confirmation Modal */}
                <Modal
                  visible={showGiveUpModal}
                  title="Give Up?"
                  message="Are you sure you want to give up? The secret item will be revealed and the game will end."
                  subMessage={`You've used ${questionsUsed} of ${maxQuestions} questions so far.`}
                  confirmText="Give Up"
                  cancelText="Keep Playing"
                  onConfirm={handleConfirmGiveUp}
                  onCancel={hideGiveUpModal}
                  fadeAnim={modalFade}
                  scaleAnim={modalScale}
                />

                {/* Error notification system overlay - temporarily disabled for debugging */}
                {/* <ErrorNotificationSystem
                  maxNotifications={3}
                  autoHideDelay={5000}
                  position="top"
                  onErrorRetry={handleErrorRetry}
                /> */}
              </View>
            );
          }}
        </GameLogicProvider>
          </VoiceControlManager>
        </AudioEffectsManager>
      </ThemeTransition>
    </ErrorBoundary>
  );
};

// Main App wrapper with ThemeProvider and SafeAreaProvider
const App: React.FC = () => {
  useEffect(() => {
    // Initialize browser compatibility detection and fallbacks first
    const browserInfo = getBrowserInfo();
    const featureSupport = getFeatureSupport();
    const mobileBrowserQuirks = getMobileBrowserQuirks();
    
    console.log('Browser compatibility info:', {
      browser: browserInfo,
      features: featureSupport,
      quirks: mobileBrowserQuirks,
    });
    
    // Initialize mobile fallbacks for unsupported features
    initializeMobileFallbacks();
    
    // Initialize performance optimizations
    initializePerformanceOptimizations();
    
    // Initialize PWA functionality
    setupPWAListeners();
    
    // Log device info for debugging
    const deviceInfo = getDeviceInfo();
    console.log('Device info:', deviceInfo);
    
    // Note: Dynamic viewport height is handled by SafeAreaContext
    
    // Cleanup on unmount
    return () => {
      cleanupPerformanceOptimizations();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          <AppContent />
        </AccessibilityProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

// Create dynamic styles function
const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    // Ensure proper layout on all screen sizes
    minHeight: '100%',
    width: '100%',
    margin: 0,
    padding: 0,
    overflow: 'visible', // Allow modals to render above
  },
  screenContainer: {
    flex: 1,
    overflow: 'visible', // Allow modals to render above
  },
});

export default App;