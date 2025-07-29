import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, flex, text, spacing } from '../styles';
import { AppError, ErrorSeverity, ErrorType } from '../utils/errorHandling';

interface ErrorMessageProps {
  error: AppError;
  onRetry?: () => void;
  onDismiss?: () => void;
  compact?: boolean;
  showDetails?: boolean;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  error,
  onRetry,
  onDismiss,
  compact = false,
  showDetails = false
}) => {
  const getErrorIcon = (type: ErrorType): string => {
    switch (type) {
      case ErrorType.NETWORK:
        return 'wifi-outline';
      case ErrorType.API:
        return 'server-outline';
      case ErrorType.SPEECH_RECOGNITION:
        return 'mic-off-outline';
      case ErrorType.TEXT_TO_SPEECH:
        return 'volume-mute-outline';
      case ErrorType.AUDIO:
        return 'musical-notes-outline';
      case ErrorType.GAME_LOGIC:
        return 'game-controller-outline';
      case ErrorType.COMPONENT:
        return 'bug-outline';
      default:
        return 'alert-circle-outline';
    }
  };

  const getErrorColor = (severity: ErrorSeverity): string => {
    switch (severity) {
      case ErrorSeverity.CRITICAL:
        return theme.colors.error[600];
      case ErrorSeverity.HIGH:
        return theme.colors.error[500];
      case ErrorSeverity.MEDIUM:
        return theme.colors.warning[500];
      case ErrorSeverity.LOW:
        return theme.colors.info[500];
      default:
        return theme.colors.neutral[500];
    }
  };

  const getBackgroundColor = (severity: ErrorSeverity): string => {
    switch (severity) {
      case ErrorSeverity.CRITICAL:
        return theme.colors.error[50];
      case ErrorSeverity.HIGH:
        return theme.colors.error[25];
      case ErrorSeverity.MEDIUM:
        return theme.colors.warning[25];
      case ErrorSeverity.LOW:
        return theme.colors.info[25];
      default:
        return theme.colors.neutral[25];
    }
  };

  const getBorderColor = (severity: ErrorSeverity): string => {
    switch (severity) {
      case ErrorSeverity.CRITICAL:
        return theme.colors.error[200];
      case ErrorSeverity.HIGH:
        return theme.colors.error[150];
      case ErrorSeverity.MEDIUM:
        return theme.colors.warning[150];
      case ErrorSeverity.LOW:
        return theme.colors.info[150];
      default:
        return theme.colors.neutral[150];
    }
  };

  const errorColor = getErrorColor(error.severity);
  const backgroundColor = getBackgroundColor(error.severity);
  const borderColor = getBorderColor(error.severity);

  if (compact) {
    return (
      <View style={[
        styles.compactContainer,
        { backgroundColor, borderColor }
      ]}>
        <View style={styles.compactContent}>
          <Icon
            name={getErrorIcon(error.type)}
            size={16}
            color={errorColor}
            style={styles.compactIcon}
          />
          <Text style={[
            text.sm,
            { color: errorColor, flex: 1 }
          ]}>
            {error.userMessage}
          </Text>
          {onDismiss && (
            <TouchableOpacity
              onPress={onDismiss}
              style={styles.compactDismiss}
            >
              <Icon name="close" size={16} color={errorColor} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={[
      styles.container,
      { backgroundColor, borderColor }
    ]}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Icon
            name={getErrorIcon(error.type)}
            size={24}
            color={errorColor}
          />
        </View>
        <View style={styles.headerText}>
          <Text style={[
            text.base,
            text.medium,
            { color: errorColor }
          ]}>
            {error.type.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())} Error
          </Text>
          <Text style={[
            text.sm,
            text.secondary,
            spacing.mt1
          ]}>
            {new Date(error.timestamp).toLocaleTimeString()}
          </Text>
        </View>
        {onDismiss && (
          <TouchableOpacity
            onPress={onDismiss}
            style={styles.dismissButton}
          >
            <Icon name="close" size={20} color={theme.colors.neutral[500]} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={[
        text.base,
        { color: theme.colors.neutral[700] },
        spacing.mb4
      ]}>
        {error.userMessage}
      </Text>

      {showDetails && error.message !== error.userMessage && (
        <View style={styles.detailsContainer}>
          <Text style={[
            text.xs,
            text.medium,
            { color: theme.colors.neutral[600] },
            spacing.mb2
          ]}>
            Technical Details:
          </Text>
          <Text style={[
            text.xs,
            {
              color: theme.colors.neutral[500],
              fontFamily: 'monospace'
            }
          ]}>
            {error.message}
          </Text>
          {error.context && Object.keys(error.context).length > 0 && (
            <Text style={[
              text.xs,
              {
                color: theme.colors.neutral[500],
                fontFamily: 'monospace'
              },
              spacing.mt2
            ]}>
              Context: {JSON.stringify(error.context, null, 2)}
            </Text>
          )}
        </View>
      )}

      {(error.retryable && onRetry) && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.retryButton,
              { borderColor: errorColor }
            ]}
            onPress={onRetry}
          >
            <Icon
              name="refresh"
              size={16}
              color={errorColor}
              style={styles.buttonIcon}
            />
            <Text style={[
              text.sm,
              text.medium,
              { color: errorColor }
            ]}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    padding: theme.spacing[4],
    margin: theme.spacing[2],
  },
  compactContainer: {
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    padding: theme.spacing[2],
    margin: theme.spacing[1],
  },
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactIcon: {
    marginRight: theme.spacing[2],
  },
  compactDismiss: {
    marginLeft: theme.spacing[2],
    padding: theme.spacing[1],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[3],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[3],
  },
  headerText: {
    flex: 1,
  },
  dismissButton: {
    padding: theme.spacing[1],
  },
  detailsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing[3],
    marginBottom: theme.spacing[4],
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  buttonIcon: {
    marginRight: theme.spacing[2],
  },
});

export default ErrorMessage;