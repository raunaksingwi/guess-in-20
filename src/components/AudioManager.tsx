import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { text } from '../styles';
import { useTheme } from '../contexts/ThemeContext';

interface AudioManagerProps {
  children?: React.ReactNode;
  autoSpeakText?: string; // Text to automatically speak when it changes
  onSpeakingStateChange?: (isSpeaking: boolean) => void;
}

const AudioManager: React.FC<AudioManagerProps> = ({
  children,
  autoSpeakText,
  onSpeakingStateChange,
}) => {
  const { theme } = useTheme();

  const {
    state,
    speakAIResponse,
  } = useTextToSpeech();

  // Handle auto-speak when text changes
  useEffect(() => {
    if (autoSpeakText && autoSpeakText.trim()) {
      speakAIResponse(autoSpeakText);
    }
  }, [autoSpeakText, speakAIResponse]);

  // Notify parent of speaking state changes
  useEffect(() => {
    onSpeakingStateChange?.(state.isSpeaking);
  }, [state.isSpeaking, onSpeakingStateChange]);


  const styles = createStyles(theme);

  if (!state.isSupported) {
    return (
      <View style={styles.unsupportedContainer}>
        <Text style={[text.sm, styles.unsupportedText]}>
          Text-to-speech not supported in this browser
        </Text>
        {children}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Error Display */}
      {state.error && (
        <View style={styles.errorContainer}>
          <Text style={[text.xs, styles.errorText]}>{state.error?.message || 'An error occurred'}</Text>
        </View>
      )}

      {/* Main Content */}
      {children}
    </View>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
  },

  // Unsupported
  unsupportedContainer: {
    flex: 1,
  },
  unsupportedText: {
    color: theme.colors.text.secondary,
    textAlign: 'center',
    padding: theme.spacing[2],
    backgroundColor: theme.colors.warning[50],
    borderColor: theme.colors.warning[200],
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    margin: theme.spacing[2],
  },


  // Error
  errorContainer: {
    backgroundColor: theme.colors.error[50],
    borderColor: theme.colors.error[200],
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing[2],
    margin: theme.spacing[2],
  },
  errorText: {
    color: theme.colors.error[700],
    textAlign: 'center',
  },
});

export default AudioManager;