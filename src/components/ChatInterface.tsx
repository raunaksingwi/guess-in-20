import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
} from 'react-native';
import { GameEntry } from '../types/game';
import { flex, text, spacing } from '../styles';
import { useTheme } from '../contexts/ThemeContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import AudioManager from './AudioManager';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { useKeyboardHandler } from '../hooks/useKeyboardHandler';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { touchableStyles, accessibilityHelpers, debounce, touchFeedback } from '../utils/touchUtils';
import { screenReaderAnnouncements, mobileScreenReader } from '../utils/accessibilityUtils';
import { useMomentumScrolling } from '../utils/momentumScrolling';
import {
  createFadeAnimation,
  createScaleAnimation,
  createSlideAnimation,
  createButtonPressAnimation,
  createLoadingDotsAnimation,
  AnimationPresets
} from '../utils/animations';
import { QuestionMarkIcon, LightbulbIcon, MicIcon, ChevronRightIcon } from '../components/icons';

interface ChatInterfaceProps {
  entries: GameEntry[];
  onSubmitMessage: (message: string) => void;
  disabled: boolean;
  questionsUsed: number;
  maxQuestions: number;
  onGiveUp?: () => void;
  enableVoiceInput?: boolean;
  enableTextToSpeech?: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  entries,
  onSubmitMessage,
  disabled,
  questionsUsed,
  maxQuestions,
  onGiveUp,
  enableVoiceInput = true,
  enableTextToSpeech = true,
}) => {
  const [message, setMessage] = useState('');
  const [latestAIResponse, setLatestAIResponse] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isVoiceHolding, setIsVoiceHolding] = useState(false);
  
  // Speech recognition hook
  const {
    state: speechState,
    startHoldToTalk,
    stopHoldToTalk,
    resetTranscript
  } = useSpeechRecognition();
  const inputRef = useRef<TextInput>(null);
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, responsiveFontSize, wp } = useResponsive();
  const { keyboardVisible, keyboardHeight } = useKeyboardHandler();
  const { theme } = useTheme();
  const { settings: accessibilitySettings, getAccessibilityProps, announceToScreenReader } = useAccessibility();

  // Enhanced momentum scrolling
  const { scrollViewRef, scrollManager, scrollViewProps } = useMomentumScrolling({
    decelerationRate: 0.998,
    bounces: true,
    showsVerticalScrollIndicator: false,
    scrollEventThrottle: 16,
  });

  const styles = createStyles(theme);

  // Animation values for messages
  const messageAnimations = useRef<Map<string, {
    fadeAnim: Animated.Value;
    slideAnim: Animated.Value;
    scaleAnim: Animated.Value;
  }>>(new Map()).current;

  // Animation values for loading dots
  const loadingDot1 = useRef(new Animated.Value(0.3)).current;
  const loadingDot2 = useRef(new Animated.Value(0.3)).current;
  const loadingDot3 = useRef(new Animated.Value(0.3)).current;

  // Animation values for send button
  const sendButtonScale = useRef(new Animated.Value(1)).current;

  // Auto-scroll to bottom when new entries are added
  const scrollToBottom = () => {
    scrollManager.scrollToBottom(true);
  };

  // Create animation values for new messages
  const getMessageAnimation = (entryId: string) => {
    if (!messageAnimations.has(entryId)) {
      messageAnimations.set(entryId, {
        fadeAnim: new Animated.Value(0),
        slideAnim: new Animated.Value(30),
        scaleAnim: new Animated.Value(0.8),
      });
    }
    return messageAnimations.get(entryId)!;
  };

  // Animate new messages
  useEffect(() => {
    if (entries.length > 0) {
      const latestEntry = entries[entries.length - 1];
      const animation = getMessageAnimation(latestEntry.id);

      // Animate the new message in
      Animated.parallel([
        createFadeAnimation(animation.fadeAnim, 1, AnimationPresets.timing.normal),
        createSlideAnimation(animation.slideAnim, 0, AnimationPresets.timing.normal),
        createScaleAnimation(animation.scaleAnim, 1, AnimationPresets.timing.normal),
      ]).start();

      // Scroll to bottom after animation starts
      setTimeout(scrollToBottom, 100);
    }
  }, [entries]);

  // Loading dots animation - only show for API loading, not speech
  useEffect(() => {
    if (disabled && !isSpeaking) {
      createLoadingDotsAnimation(loadingDot1, loadingDot2, loadingDot3).start();
    } else {
      // Reset dots when not loading
      loadingDot1.setValue(0.3);
      loadingDot2.setValue(0.3);
      loadingDot3.setValue(0.3);
    }
  }, [disabled, isSpeaking, loadingDot1, loadingDot2, loadingDot3]);

  // Auto-focus input when not disabled
  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  }, [disabled, message]);

  // Handle speech recognition transcript
  useEffect(() => {
    if (speechState.transcript && !speechState.isListening && !isVoiceHolding) {
      const transcript = speechState.transcript.trim();
      if (transcript && !disabled) {
        playEffect('message_sent');
        onSubmitMessage(transcript);
        resetTranscript();
      }
    }
  }, [speechState.transcript, speechState.isListening, isVoiceHolding, disabled, onSubmitMessage, playEffect, resetTranscript]);

  // Track latest AI response for text-to-speech and audio effects
  useEffect(() => {
    if (entries.length > 0) {
      const latestEntry = entries[entries.length - 1];
      if (latestEntry.response && latestEntry.response !== latestAIResponse) {
        setLatestAIResponse(latestEntry.response);

        // Announce new response to screen reader
        if (accessibilitySettings.announceChanges) {
          const optimizedResponse = mobileScreenReader.optimizeContent(latestEntry.response);
          announceToScreenReader(`AI response: ${optimizedResponse}`, 'polite');
        }

        // Play audio effects based on response content
        const response = latestEntry.response.toLowerCase();
        if (latestEntry.type === 'guess') {
          // Handle guess responses
          if (latestEntry.isCorrect) {
            playEffect('correct_guess');
            if (accessibilitySettings.announceChanges) {
              announceToScreenReader('Correct guess!', 'assertive');
            }
          } else {
            playEffect('incorrect_guess');
            if (accessibilitySettings.announceChanges) {
              announceToScreenReader('Incorrect guess, try again', 'polite');
            }
          }
        } else {
          // Handle yes/no responses for questions
          if (response.includes('yes') || response.includes('correct') || response.includes('right')) {
            playEffect('yes_response');
          } else if (response.includes('no') || response.includes('incorrect') || response.includes('wrong')) {
            playEffect('no_response');
          }
        }
      }
    }
  }, [entries, latestAIResponse, playEffect, accessibilitySettings.announceChanges, announceToScreenReader]);

  const handleSubmit = debounce(() => {
    if (message.trim() && !disabled) {
      // Animate button press
      createButtonPressAnimation(sendButtonScale).start();

      // Enhanced haptic feedback (respecting accessibility settings)
      if (accessibilitySettings.hapticFeedback) {
        touchFeedback.smartTrigger('buttonPress');
      }
      
      // Announce message sent to screen reader
      if (accessibilitySettings.announceChanges) {
        announceToScreenReader(`Message sent: ${mobileScreenReader.optimizeContent(message.trim())}`, 'polite');
      }
      
      playEffect('message_sent');
      onSubmitMessage(message.trim());
      setMessage('');
    }
  }, 300);

  const handleVoicePressIn = () => {
    if (disabled || questionsUsed >= maxQuestions || !speechState.isSupported) return;
    
    touchFeedback.smartTrigger('voiceStart');
    playEffect('button_click');
    setIsVoiceHolding(true);
    startHoldToTalk();
  };
  
  const handleVoicePressOut = () => {
    touchFeedback.smartTrigger('voiceEnd');
    setIsVoiceHolding(false);
    stopHoldToTalk();
  };

  const renderEntry = (entry: GameEntry, index: number) => {
    const isQuestion = entry.type === 'question';
    const isGuess = entry.type === 'guess';
    const animation = getMessageAnimation(entry.id);


    return (
      <Animated.View
        key={entry.id}
        style={[
          styles.entryContainer,
          {
            opacity: animation.fadeAnim,
            transform: [
              { translateY: animation.slideAnim },
              { scale: animation.scaleAnim }
            ]
          }
        ]}
      >
        {/* User Message */}
        <View style={styles.userMessageWrapper}>
          <View style={styles.userMessageBubble}>
            <Text style={styles.userMessageText}>{entry.content}</Text>
            {isGuess && entry.isCorrect !== undefined && (
              <View style={[
                styles.guessIndicator,
                entry.isCorrect ? styles.correctGuess : styles.incorrectGuess
              ]}>
                <Text style={styles.guessIndicatorText}>
                  {entry.isCorrect ? '✓' : '✗'}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* AI Response - only show if there's a response */}
        {entry.response && (
          <View style={styles.aiMessageWrapper}>
            <View style={styles.aiMessageBubble}>
              <Text style={styles.aiMessageText}>{entry.response}</Text>
            </View>
          </View>
        )}
      </Animated.View>
    );
  };

  const chatContent = (
    <View style={[styles.container, keyboardVisible && { marginBottom: keyboardHeight }]}>
      {/* Chat Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={[
          styles.messagesContent,
          { paddingHorizontal: responsiveSpacing({ xs: theme.spacing[3], sm: theme.spacing[4] }) }
        ]}
        keyboardShouldPersistTaps="handled"
        {...scrollViewProps}
      >
        {entries.length === 0 ? (
          <View style={styles.welcomeContainer}>
            <View style={styles.welcomeIcon}>
              <View style={styles.welcomeIconBackground}>
                <QuestionMarkIcon size={32} color={theme.colors.primary[600]} />
              </View>
            </View>
            <Text style={styles.welcomeTitle}>
              Let's Play 20 Questions!
            </Text>
            <Text style={styles.welcomeText}>
              I'm thinking of something interesting. Ask me yes or no questions to figure out what it is. You have 20 questions to solve the mystery!
            </Text>
            <View style={styles.welcomeHint}>
              <View style={styles.welcomeHintIcon}>
                <LightbulbIcon size={16} color={theme.colors.warning[600]} />
              </View>
              <Text style={styles.welcomeHintText}>
                Start with broad categories like "Is it alive?" or "Can I hold it?"
              </Text>
            </View>
          </View>
        ) : (
          entries.map(renderEntry)
        )}

        {/* Loading indicator - only show for API response, not speech */}
        {disabled && !isSpeaking && (
          <View style={styles.loadingContainer}>
            <View style={styles.aiMessageWrapper}>
              <View style={styles.loadingBubble}>
                <View style={styles.loadingDots}>
                  <Animated.View style={[styles.dot, { opacity: loadingDot1 }]} />
                  <Animated.View style={[styles.dot, { opacity: loadingDot2 }]} />
                  <Animated.View style={[styles.dot, { opacity: loadingDot3 }]} />
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Modern Input Area */}
      <View style={[
        styles.inputContainer,
        { padding: responsiveSpacing({ xs: theme.spacing[4], sm: theme.spacing[5] }) }
      ]}>
        {/* Modern Input Row */}
        <View style={styles.modernInputRow}>
            {/* Input with embedded buttons */}
            <View style={[
              styles.modernInputContainer,
              disabled && styles.modernInputContainerDisabled
            ]}>
              <TextInput
                ref={inputRef}
                style={[styles.modernTextInput]}
                value={message}
                onChangeText={setMessage}
                placeholder={
                  questionsUsed >= maxQuestions
                    ? "Game over - no more questions"
                    : "Ask a yes/no question or make your guess..."
                }
                placeholderTextColor={theme.colors.text.tertiary}
                editable={!disabled && questionsUsed < maxQuestions}
                multiline={false}
                onSubmitEditing={handleSubmit}
                returnKeyType="send"
              />
              
              {/* Right side buttons */}
              <View style={styles.inputButtonsContainer}>
                {/* Voice button - Press and Hold */}
                {enableVoiceInput && (
                  <TouchableOpacity
                    style={[
                      styles.modernInputButton,
                      (isVoiceHolding || speechState.isListening) && styles.modernInputButtonActive,
                      (disabled || questionsUsed >= maxQuestions) && styles.modernInputButtonDisabled,
                    ]}
                    onPressIn={handleVoicePressIn}
                    onPressOut={handleVoicePressOut}
                    disabled={disabled || questionsUsed >= maxQuestions}
                    activeOpacity={0.6}
                    {...getAccessibilityProps('button', {
                      label: 'Voice input',
                      hint: 'Hold to speak your question or guess',
                      state: {
                        disabled: disabled || questionsUsed >= maxQuestions,
                      },
                    })}
                  >
                    <MicIcon 
                      size={20} 
                      color={(isVoiceHolding || speechState.isListening) ? theme.colors.primary[700] : theme.colors.text.secondary}
                    />
                  </TouchableOpacity>
                )}
                
                {/* Send button */}
                <Animated.View style={{ transform: [{ scale: sendButtonScale }] }}>
                  <TouchableOpacity
                    style={[
                      styles.modernSendButton,
                      (!message.trim() || disabled || questionsUsed >= maxQuestions) && styles.modernSendButtonDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={!message.trim() || disabled || questionsUsed >= maxQuestions}
                    activeOpacity={0.6}
                    {...getAccessibilityProps('button', {
                      label: 'Send message',
                      hint: 'Send your question or guess',
                      state: {
                        disabled: !message.trim() || disabled || questionsUsed >= maxQuestions,
                      },
                    })}
                  >
                    <ChevronRightIcon 
                      size={18} 
                      color={(!message.trim() || disabled || questionsUsed >= maxQuestions) ? theme.colors.text.muted : theme.colors.text.inverse}
                    />
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </View>
          </View>

        {/* Voice Input Status - show when listening */}
        {enableVoiceInput && (speechState.isListening || isVoiceHolding) && (
          <View style={styles.voiceStatusContainer}>
            <View style={styles.voiceStatusRow}>
              <View style={styles.voiceStatusDot} />
              <Text style={styles.voiceStatusText}>
                {speechState.isListening ? 'Listening... Release to send' : 'Starting...'}
              </Text>
            </View>
            {speechState.transcript && (
              <Text style={styles.voiceTranscriptPreview}>
                "{speechState.transcript}"
              </Text>
            )}
          </View>
        )}

        {/* Question Counter */}
        <View style={styles.modernCounterContainer}>
          <Text style={[text.xs, text.secondary]}>
            {questionsUsed} of {maxQuestions} questions used
          </Text>
        </View>
      </View>
    </View>
  );

  if (!enableTextToSpeech) {
    return chatContent;
  }

  return (
    <AudioManager
      autoSpeakText={latestAIResponse}
      onSpeakingStateChange={setIsSpeaking}
    >
      {chatContent}
    </AudioManager>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },

  // Messages Area
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: theme.spacing[4],
  },

  // Welcome Message
  welcomeContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing[12],
    paddingHorizontal: theme.spacing[6],
  },
  
  welcomeIcon: {
    marginBottom: theme.spacing[6],
  },
  
  welcomeIconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.accent[100],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  
  welcomeIconText: {
    fontSize: 32,
  },
  
  welcomeTitle: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing[4],
  },
  
  welcomeText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
    marginBottom: theme.spacing[6],
  },
  
  welcomeHint: {
    backgroundColor: theme.colors.accent[50],
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.accent[200],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  
  welcomeHintIcon: {
    flexShrink: 0,
  },
  
  welcomeHintText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.accent[700],
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.sm,
    flex: 1,
  },

  // Entry Container
  entryContainer: {
    marginBottom: theme.spacing[4],
  },

  // Message Wrappers
  userMessageWrapper: {
    alignItems: 'flex-end',
    marginBottom: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
  },
  
  aiMessageWrapper: {
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing[4],
  },

  // Message Bubbles
  userMessageBubble: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    maxWidth: '80%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  aiMessageBubble: {
    backgroundColor: theme.colors.background.elevated,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    maxWidth: '80%',
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },

  // Guess Indicator
  guessIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing[2],
  },
  
  correctGuess: {
    backgroundColor: theme.colors.success[500],
  },
  
  incorrectGuess: {
    backgroundColor: theme.colors.error[500],
  },
  
  guessIndicatorText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.inverse,
  },

  // Message Text
  userMessageText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.inverse,
    lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.base,
    flex: 1,
  },
  
  aiMessageText: {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.base,
  },

  // Loading
  loadingContainer: {
    marginBottom: theme.spacing[4],
  },
  
  loadingBubble: {
    backgroundColor: theme.colors.background.elevated,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.accent[500],
  },

  // Modern Input Area - more mobile-friendly padding
  inputContainer: {
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[5],
    paddingBottom: theme.spacing[8],
    ...theme.shadows.lg,
  },
  
  // Modern Input Row
  modernInputRow: {
    marginBottom: theme.spacing[3],
  },
  
  modernInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.borderRadius['3xl'], // More rounded like Twitter
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    minHeight: 52,
    // Clean shadow like Twitter
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
    // Focus state will be handled by React Native Web automatically
  },
  
  modernInputContainerDisabled: {
    backgroundColor: theme.colors.neutral[50],
    borderColor: theme.colors.neutral[200],
    opacity: 0.8,
  },
  
  modernTextInput: {
    flex: 1,
    fontSize: theme.typography.fontSizes.base,
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.primary,
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[1],
    marginRight: theme.spacing[3],
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
    borderWidth: 0,
    backgroundColor: 'transparent',
    // Twitter-like placeholder styling
    '::placeholder': {
      color: theme.colors.text.tertiary,
      opacity: 1,
      fontWeight: theme.typography.fontWeights.normal,
    },
  },
  
  // Input Buttons Container
  inputButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  // Modern Input Button (mic) - Twitter-style clean icons
  modernInputButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    // Subtle hover effect like Twitter
    transition: 'backgroundColor 0.2s ease',
  },
  
  modernInputButtonActive: {
    backgroundColor: theme.colors.primary[100],
    transform: [{ scale: 0.9 }],
  },
  
  modernInputButtonDisabled: {
    opacity: 0.3,
  },
  
  modernInputButtonIcon: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    fontFamily: 'system-ui, -apple-system', // Force system emoji
    textRendering: 'auto',
    fontVariantEmoji: 'text', // Force text style emoji
  },
  
  modernInputButtonIconActive: {
    color: theme.colors.primary[700],
  },
  
  modernInputButtonIconDisabled: {
    color: theme.colors.text.tertiary,
  },
  
  // Modern Send Button - Twitter-style clean design
  modernSendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    // Clean shadow like Twitter
    shadowColor: 'rgba(29, 161, 242, 0.3)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
    // Hover effect transition
    transition: 'all 0.2s ease',
  },
  
  modernSendButtonDisabled: {
    backgroundColor: theme.colors.neutral[300],
    opacity: 0.5,
    shadowColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  
  modernSendButtonIcon: {
    fontSize: 16,
    color: theme.colors.text.inverse,
    marginLeft: 1, // Slight offset to center the arrow visually
  },
  
  modernSendButtonIconDisabled: {
    color: theme.colors.text.muted,
  },
  
  // Voice Status Indicator
  voiceStatusContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing[2],
    marginTop: theme.spacing[1],
    marginBottom: theme.spacing[1],
  },
  
  voiceStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  voiceStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.error[500],
    marginRight: theme.spacing[2],
  },
  
  voiceStatusText: {
    fontSize: theme.typography.fontSizes.sm,
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
  },
  
  voiceTranscriptPreview: {
    fontSize: theme.typography.fontSizes.sm,
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
    marginTop: theme.spacing[1],
    textAlign: 'center',
  },

  // Modern Counter
  modernCounterContainer: {
    alignItems: 'center',
    marginTop: theme.spacing[2],
  },

});

export default ChatInterface;