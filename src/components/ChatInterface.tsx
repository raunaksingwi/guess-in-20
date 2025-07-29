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
import { theme, flex, text, spacing } from '../styles';
import VoiceInput from './VoiceInput';
import AudioManager from './AudioManager';
import { useAudioEffects } from '../hooks/useAudioEffects';
import { useResponsive } from '../hooks/useResponsive';
import { useKeyboardHandler } from '../hooks/useKeyboardHandler';
import { touchableStyles, accessibilityHelpers, debounce } from '../utils/touchUtils';
import {
  createFadeAnimation,
  createScaleAnimation,
  createSlideAnimation,
  createButtonPressAnimation,
  createLoadingDotsAnimation,
  AnimationPresets
} from '../utils/animations';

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
  const [showVoiceInput, setShowVoiceInput] = useState(false);
  const [latestAIResponse, setLatestAIResponse] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const { playEffect } = useAudioEffects();
  const { deviceType, responsiveSpacing, responsiveFontSize, wp } = useResponsive();
  const { keyboardVisible, keyboardHeight } = useKeyboardHandler();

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
    scrollViewRef.current?.scrollToEnd({ animated: true });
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

  // Loading dots animation
  useEffect(() => {
    if (disabled || isSpeaking) {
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

  // Track latest AI response for text-to-speech and audio effects
  useEffect(() => {
    if (entries.length > 0) {
      const latestEntry = entries[entries.length - 1];
      if (latestEntry.response && latestEntry.response !== latestAIResponse) {
        setLatestAIResponse(latestEntry.response);

        // Play audio effects based on response content
        const response = latestEntry.response.toLowerCase();
        if (latestEntry.type === 'guess') {
          // Handle guess responses
          if (latestEntry.isCorrect) {
            playEffect('correct_guess');
          } else {
            playEffect('incorrect_guess');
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
  }, [entries, latestAIResponse, playEffect]);

  const handleSubmit = debounce(() => {
    if (message.trim() && !disabled) {
      // Animate button press
      createButtonPressAnimation(sendButtonScale).start();

      playEffect('message_sent');
      onSubmitMessage(message.trim());
      setMessage('');
    }
  }, 300);

  const handleVoiceTranscript = (transcript: string) => {
    if (transcript.trim() && !disabled) {
      playEffect('message_sent');
      onSubmitMessage(transcript.trim());
      setShowVoiceInput(false);
    }
  };

  const toggleVoiceInput = () => {
    playEffect('button_click');
    setShowVoiceInput(!showVoiceInput);
  };

  const renderEntry = (entry: GameEntry, index: number) => {
    const isQuestion = entry.type === 'question';
    const isGuess = entry.type === 'guess';
    const animation = getMessageAnimation(entry.id);

    // Responsive message width
    const messageMaxWidth = deviceType.isPhone ? '90%' : deviceType.isTablet ? '85%' : '80%';
    const messagePadding = responsiveSpacing({
      xs: theme.spacing[2],
      sm: theme.spacing[3],
      md: theme.spacing[4],
    });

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
        <View style={[
          styles.messageContainer,
          styles.userMessage,
          { maxWidth: messageMaxWidth, padding: messagePadding }
        ]}>
          <View style={styles.messageHeader}>
            <Text style={[text.sm, text.medium, styles.messageLabel]}>
              {isGuess ? 'Your Guess' : `Question ${entry.questionNumber || questionsUsed}`}
            </Text>
          </View>
          <Text style={[text.base, styles.messageText]}>{entry.content}</Text>
        </View>

        {/* AI Response */}
        <View style={[
          styles.messageContainer,
          styles.aiMessage,
          { maxWidth: messageMaxWidth, padding: messagePadding }
        ]}>
          <View style={styles.messageHeader}>
            <Text style={[text.sm, text.medium, styles.aiLabel]}>
              {isGuess ? (entry.isCorrect ? '🎉 Correct!' : '❌ Incorrect') : 'Answer'}
            </Text>
          </View>
          <Text style={[text.base, styles.aiMessageText]}>{entry.response}</Text>
        </View>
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
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {entries.length === 0 ? (
          <View style={styles.welcomeContainer}>
            <Text style={[text.lg, text.medium, styles.welcomeTitle]}>
              Ready to play!
            </Text>
            <Text style={[text.base, text.secondary, styles.welcomeText]}>
              Ask your first yes/no question to start guessing what I'm thinking of.
            </Text>
          </View>
        ) : (
          entries.map(renderEntry)
        )}

        {/* Loading indicator */}
        {(disabled || isSpeaking) && (
          <View style={styles.loadingContainer}>
            <View style={styles.loadingDots}>
              <Animated.View style={[styles.dot, styles.dot1, { opacity: loadingDot1 }]} />
              <Animated.View style={[styles.dot, styles.dot2, { opacity: loadingDot2 }]} />
              <Animated.View style={[styles.dot, styles.dot3, { opacity: loadingDot3 }]} />
            </View>
            <Text style={[text.sm, text.secondary, styles.loadingText]}>
              {isSpeaking ? 'Speaking...' : 'Thinking...'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View style={[
        styles.inputContainer,
        { padding: responsiveSpacing({ xs: theme.spacing[3], sm: theme.spacing[4] }) }
      ]}>
        {/* Voice Input Section */}
        {enableVoiceInput && showVoiceInput && (
          <View style={styles.voiceInputContainer}>
            <VoiceInput
              onTranscript={handleVoiceTranscript}
              disabled={disabled || questionsUsed >= maxQuestions}
              placeholder="Hold to speak your question or guess"
            />
          </View>
        )}

        {/* Text Input Section */}
        {!showVoiceInput && (
          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={[styles.textInput, disabled && styles.textInputDisabled]}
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
            <Animated.View style={{ transform: [{ scale: sendButtonScale }] }}>
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  touchableStyles.button.style,
                  (!message.trim() || disabled || questionsUsed >= maxQuestions) && styles.sendButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={!message.trim() || disabled || questionsUsed >= maxQuestions}
                activeOpacity={touchableStyles.button.activeOpacity}
                {...accessibilityHelpers.button(
                  'Send message',
                  'Send your question or guess'
                )}
              >
                <Text style={[
                  styles.sendButtonText,
                  (!message.trim() || disabled || questionsUsed >= maxQuestions) && styles.sendButtonTextDisabled,
                ]}>
                  Send
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        )}

        {/* Input Mode Toggle and Counter */}
        <View style={styles.bottomRow}>
          {enableVoiceInput && (
            <TouchableOpacity
              style={[
                styles.voiceToggleButton,
                touchableStyles.button.style,
                showVoiceInput && styles.voiceToggleButtonActive,
                (disabled || questionsUsed >= maxQuestions) && styles.voiceToggleButtonDisabled,
              ]}
              onPress={toggleVoiceInput}
              disabled={disabled || questionsUsed >= maxQuestions}
              activeOpacity={touchableStyles.button.activeOpacity}
              {...accessibilityHelpers.button(
                showVoiceInput ? 'Switch to typing' : 'Switch to voice input',
                showVoiceInput ? 'Tap to use keyboard input' : 'Tap to use voice input'
              )}
            >
              <Text style={[
                styles.voiceToggleText,
                showVoiceInput && styles.voiceToggleTextActive,
                (disabled || questionsUsed >= maxQuestions) && styles.voiceToggleTextDisabled,
              ]}>
                {showVoiceInput ? '⌨️ Type' : '🎤 Voice'}
              </Text>
            </TouchableOpacity>
          )}

          {/* Question Counter */}
          <View style={styles.counterContainer}>
            <Text style={[text.xs, text.secondary]}>
              {questionsUsed} of {maxQuestions} questions used
            </Text>
          </View>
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

const styles = StyleSheet.create({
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
    paddingVertical: theme.spacing[8],
    paddingHorizontal: theme.spacing[4],
  },
  welcomeTitle: {
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
    textAlign: 'center',
  },
  welcomeText: {
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
  },

  // Entry Container
  entryContainer: {
    marginBottom: theme.spacing[4],
  },

  // Message Containers
  messageContainer: {
    marginBottom: theme.spacing[2],
    borderRadius: theme.borderRadius.lg,
  },
  userMessage: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
    borderWidth: 1,
    alignSelf: 'flex-end',
  },
  aiMessage: {
    backgroundColor: theme.colors.background.primary,
    borderColor: theme.colors.border.light,
    borderWidth: 1,
    alignSelf: 'flex-start',
    ...theme.shadows.sm,
  },

  // Message Headers
  messageHeader: {
    marginBottom: theme.spacing[1],
  },
  messageLabel: {
    color: theme.colors.primary[600],
  },
  aiLabel: {
    color: theme.colors.text.secondary,
  },

  // Message Text
  messageText: {
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
  },
  aiMessageText: {
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
  },

  // Loading
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing[4],
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing[2],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary[400],
    marginHorizontal: 2,
  },
  dot1: {
    // Opacity controlled by animation
  },
  dot2: {
    // Opacity controlled by animation
  },
  dot3: {
    // Opacity controlled by animation
  },
  loadingText: {
    textAlign: 'center',
  },

  // Input Area
  inputContainer: {
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    ...theme.shadows.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: theme.spacing[2],
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[3],
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.primary,
    marginRight: theme.spacing[2],
    maxHeight: 100,
  },
  textInputDisabled: {
    backgroundColor: theme.colors.neutral[100],
    color: theme.colors.text.tertiary,
  },

  // Send Button
  sendButton: {
    backgroundColor: theme.colors.primary[600],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
    ...theme.shadows.sm,
  },
  sendButtonDisabled: {
    backgroundColor: theme.colors.neutral[300],
  },
  sendButtonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
  },
  sendButtonTextDisabled: {
    color: theme.colors.text.tertiary,
  },

  // Voice Input
  voiceInputContainer: {
    paddingVertical: theme.spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    marginBottom: theme.spacing[3],
  },

  // Bottom Row
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // Voice Toggle Button
  voiceToggleButton: {
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.neutral[100],
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },
  voiceToggleButtonActive: {
    backgroundColor: theme.colors.primary[100],
    borderColor: theme.colors.primary[300],
  },
  voiceToggleButtonDisabled: {
    backgroundColor: theme.colors.neutral[50],
    borderColor: theme.colors.neutral[200],
  },
  voiceToggleText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeights.medium,
  },
  voiceToggleTextActive: {
    color: theme.colors.primary[700],
  },
  voiceToggleTextDisabled: {
    color: theme.colors.text.tertiary,
  },

  // Counter
  counterContainer: {
    alignItems: 'center',
  },
});

export default ChatInterface;