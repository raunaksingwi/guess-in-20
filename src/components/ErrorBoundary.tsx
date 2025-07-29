import React, { Component, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, flex, text, spacing } from '../styles';
import { ErrorHandler, ErrorCreators, AppError } from '../utils/errorHandling';
import ErrorMessage from './ErrorMessage';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: AppError) => void;
  showErrorDetails?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  appError?: AppError;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private errorHandler: ErrorHandler;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
    this.errorHandler = ErrorHandler.getInstance();
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Create structured error using error handling system
    const appError = ErrorCreators.componentError(
      `Component error: ${error.message}`,
      errorInfo.componentStack?.split('\n')[1]?.trim() || 'Unknown Component',
      error,
      {
        componentStack: errorInfo.componentStack,
        errorBoundary: true
      }
    );

    this.setState({
      error,
      errorInfo,
      appError
    });

    // Call optional error callback
    if (this.props.onError) {
      this.props.onError(appError);
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      appError: undefined
    });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Use structured error message if available
      if (this.state.appError) {
        return (
          <View style={[styles.container, flex.center]}>
            <View style={styles.errorCard}>
              <ErrorMessage
                error={this.state.appError}
                onRetry={this.handleReset}
                showDetails={this.props.showErrorDetails || (typeof __DEV__ !== 'undefined' ? __DEV__ : false)}
              />

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.reloadButton}
                  onPress={() => window.location.reload()}
                >
                  <Icon
                    name="reload"
                    size={20}
                    color={theme.colors.primary[600]}
                  />
                  <Text style={[text.base, text.medium, { color: theme.colors.primary[600] }]}>
                    Reload Page
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );
      }

      // Fallback to original error UI
      return (
        <View style={[styles.container, flex.center]}>
          <View style={styles.errorCard}>
            <View style={[flex.center, spacing.mb4]}>
              <View style={styles.iconContainer}>
                <Icon
                  name="warning"
                  size={48}
                  color={theme.colors.error[600]}
                />
              </View>
            </View>

            <Text style={[text['2xl'], text.bold, text.center, spacing.mb3]}>
              Oops! Something went wrong
            </Text>

            <Text style={[text.base, text.secondary, text.center, spacing.mb6]}>
              The application encountered an unexpected error. Please try refreshing the page or contact support if the problem persists.
            </Text>

            {(typeof __DEV__ !== 'undefined' ? __DEV__ : false) && this.state.error && (
              <View style={styles.errorDetails}>
                <Text style={[text.sm, text.medium, spacing.mb2]}>
                  Error Details (Development Mode):
                </Text>
                <Text style={[text.xs, { fontFamily: 'monospace' }]}>
                  {this.state.error.toString()}
                </Text>
                {this.state.errorInfo && (
                  <Text style={[text.xs, { fontFamily: 'monospace', marginTop: theme.spacing[2] }]}>
                    {this.state.errorInfo.componentStack}
                  </Text>
                )}
              </View>
            )}

            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.retryButton} onPress={this.handleReset}>
                <Icon
                  name="refresh"
                  size={20}
                  color="white"
                />
                <Text style={[text.base, text.medium, { color: 'white' }]}>
                  Try Again
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.reloadButton}
                onPress={() => window.location.reload()}
              >
                <Icon
                  name="reload"
                  size={20}
                  color={theme.colors.primary[600]}
                />
                <Text style={[text.base, text.medium, { color: theme.colors.primary[600] }]}>
                  Reload Page
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    padding: theme.spacing[4],
  },
  errorCard: {
    maxWidth: 500,
    width: '100%',
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[8],
    backgroundColor: theme.colors.background.primary,
    ...theme.shadows.lg,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.error[50],
    borderWidth: 2,
    borderColor: theme.colors.error[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorDetails: {
    backgroundColor: theme.colors.neutral[50],
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing[3],
    marginBottom: theme.spacing[4],
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error[500],
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing[3],
  },
  retryButton: {
    flex: 1,
    backgroundColor: theme.colors.primary[600],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reloadButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary[600],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ErrorBoundary;