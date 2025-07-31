import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { useNetworkConnectivity } from '../utils/networkConnectivity';
import { useMobileRetry } from '../utils/mobileRetryMechanism';
import { touchableStyles, accessibilityHelpers, touchFeedback } from '../utils/touchUtils';
import { AppError, ErrorSeverity, ErrorType } from '../utils/errorHandling';
import { AlertCircleIcon, CheckCircleIcon, RefreshIcon } from './icons';

export type ErrorVariant = 'banner' | 'toast' | 'inline' | 'fullscreen';
export type ErrorPosition = 'top' | 'bottom' | 'center';

interface MobileErrorMessageProps {
  error: AppError;
  variant?: ErrorVariant;
  position?: ErrorPosition;
  onRetry?: () => void;
  onDismiss?: () => void;
  compact?: boolean;
  showDetails?: boolean;
  autoHide?: boolean;
  autoHideDelay?: number;
  style?: any;
}

const MobileErrorMessage: React.FC<MobileErrorMessageProps> = ({
  error,
  variant = 'banner',
  position = 'top',
  onRetry,
  onDismiss,
  compact = false,
  showDetails = false,
  autoHide = false,
  autoHideDelay = 5000,
  style,
}) => {
  const { theme } = useTheme();
  const { deviceType } = useResponsive();
  const { insets } = useSafeArea();
  const { isOnline, connectionType, getConnectionQuality } = useNetworkConnectivity();
  const { isRetryable, getRecommendedDelay } = useMobileRetry();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const styles = createStyles(theme, variant, position, error.severity, deviceType, insets);

  // Show animation on mount
  useEffect(() => {
    const showAnimation = () => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        variant === 'toast'
          ? Animated.spring(slideAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 8,
            })
          : Animated.spring(scaleAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 8,
            }),
      ]).start();
    };

    showAnimation();

    // Auto hide if enabled
    if (autoHide && onDismiss) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoHideDelay);

      return () => clearTimeout(timer);
    }
  }, [fadeAnim, slideAnim, scaleAnim, variant, autoHide, autoHideDelay, onDismiss]);

  const handleDismiss = () => {
    const hideAnimation = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      variant === 'toast'
        ? Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          })
        : Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 250,
            useNativeDriver: true,
          }),
    ]);

    hideAnimation.start(() => {
      onDismiss?.();
    });
  };

  const handleRetry = () => {
    touchFeedback.smartTrigger('medium');
    onRetry?.();
  };

  const getErrorIcon = () => {
    switch (error.type) {
      case ErrorType.NETWORK:
        return '📡';
      case ErrorType.API:
        return '🔧';
      case ErrorType.SPEECH_RECOGNITION:
        return '🎤';
      case ErrorType.TEXT_TO_SPEECH:
        return '🔊';
      case ErrorType.AUDIO:
        return '🎵';
      case ErrorType.GAME_LOGIC:
        return '🎮';
      case ErrorType.COMPONENT:
        return '⚠️';
      default:
        return '❌';
    }
  };

  const getErrorColor = () => {
    switch (error.severity) {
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

  const getConnectionStatusText = () => {
    if (!isOnline) return 'Offline';
    
    const quality = getConnectionQuality();
    const type = connectionType !== 'unknown' ? connectionType : '';
    
    switch (quality) {
      case 'excellent':
        return `${type} - Excellent`.trim();
      case 'good':
        return `${type} - Good`.trim();
      case 'fair':
        return `${type} - Fair`.trim();
      case 'poor':
        return `${type} - Poor`.trim();
      default:
        return type || 'Connected';
    }
  };

  const renderNetworkStatus = () => {
    if (error.type !== ErrorType.NETWORK) return null;

    return (
      <View style={styles.networkStatus}>
        <View style={[styles.networkIndicator, { 
          backgroundColor: isOnline ? theme.colors.success[500] : theme.colors.error[500] 
        }]} />
        <Text style={styles.networkStatusText}>
          {getConnectionStatusText()}
        </Text>
      </View>
    );
  };

  const getTransform = () => {
    switch (variant) {
      case 'toast':
        const translateY = position === 'top' 
          ? slideAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [-100, 0],
            })
          : slideAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [100, 0],
            });
        return [{ translateY }];
      default:
        return [{ scale: scaleAnim }];
    }
  };

  const renderCompactError = () => (
    <View style={styles.compactContent}>
      <Text style={styles.compactIcon}>{getErrorIcon()}</Text>
      <View style={styles.compactTextContainer}>
        <Text style={styles.compactMessage} numberOfLines={1}>
          {error.userMessage}
        </Text>
        {renderNetworkStatus()}
      </View>
      {onDismiss && (
        <TouchableOpacity
          style={styles.compactDismiss}
          onPress={handleDismiss}
          {...accessibilityHelpers.button('Dismiss', 'Dismiss error message')}
        >
          <Text style={styles.dismissText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderFullError = () => (
    <>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.errorIcon}>{getErrorIcon()}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.errorTitle}>
            {error.type.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())} Error
          </Text>
          <Text style={styles.errorTimestamp}>
            {new Date(error.timestamp).toLocaleTimeString()}
          </Text>
          {renderNetworkStatus()}
        </View>
        {onDismiss && (
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={handleDismiss}
            {...accessibilityHelpers.button('Dismiss', 'Dismiss error message')}
          >
            <Text style={styles.dismissText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.errorMessage}>{error.userMessage}</Text>

      {showDetails && error.message !== error.userMessage && (
        <View style={styles.detailsContainer}>
          <Text style={styles.detailsTitle}>Technical Details:</Text>
          <Text style={styles.detailsText}>{error.message}</Text>
          {error.context && Object.keys(error.context).length > 0 && (
            <Text style={styles.contextText}>
              Context: {JSON.stringify(error.context, null, 2)}
            </Text>
          )}
        </View>
      )}

      {error.retryable && onRetry && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRetry}
            {...accessibilityHelpers.button('Retry', 'Try the action again')}
          >
            <RefreshIcon size={16} color={getErrorColor()} />
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );

  const containerStyle = [
    styles.container,
    {
      opacity: fadeAnim,
      transform: getTransform(),
    },
    style,
  ];

  if (variant === 'fullscreen') {
    return (
      <View style={styles.fullscreenOverlay}>
        <Animated.View style={containerStyle}>
          {compact ? renderCompactError() : renderFullError()}
        </Animated.View>
      </View>
    );
  }

  return (
    <Animated.View style={containerStyle}>
      {compact ? renderCompactError() : renderFullError()}
    </Animated.View>
  );
};

const createStyles = (
  theme: any,
  variant: ErrorVariant,
  position: ErrorPosition,
  severity: ErrorSeverity,
  deviceType: any,
  insets: any
) => {
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  const getErrorColor = () => {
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

  const getBackgroundColor = () => {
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

  const getBorderColor = () => {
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

  const errorColor = getErrorColor();
  const backgroundColor = getBackgroundColor();
  const borderColor = getBorderColor();

  // Container positioning based on variant and position
  const getContainerStyle = () => {
    const baseStyle = {
      backgroundColor,
      borderColor,
      borderWidth: 1,
      borderRadius: theme.borderRadius.xl,
      ...theme.shadows.md,
    };

    switch (variant) {
      case 'toast':
        return {
          ...baseStyle,
          position: 'absolute',
          left: theme.spacing[4],
          right: theme.spacing[4],
          zIndex: 999999,
          elevation: 999999,
          ...(position === 'top' && {
            top: Math.max(insets.top, theme.spacing[4]),
          }),
          ...(position === 'bottom' && {
            bottom: Math.max(insets.bottom, theme.spacing[4]),
          }),
        };
      case 'banner':
        return {
          ...baseStyle,
          marginHorizontal: theme.spacing[4],
          marginVertical: theme.spacing[2],
        };
      case 'inline':
        return {
          ...baseStyle,
          marginVertical: theme.spacing[2],
        };
      case 'fullscreen':
        return {
          ...baseStyle,
          width: Math.min(screenWidth * 0.9, 400),
          maxHeight: screenHeight * 0.7,
        };
      default:
        return baseStyle;
    }
  };

  return StyleSheet.create({
    container: {
      ...getContainerStyle(),
      padding: theme.spacing[4],
    },
    fullscreenOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 999999,
      elevation: 999999,
      paddingHorizontal: theme.spacing[4],
    },

    // Compact styles
    compactContent: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 44, // Mobile touch target
    },
    compactIcon: {
      fontSize: 16,
      marginRight: theme.spacing[3],
    },
    compactTextContainer: {
      flex: 1,
    },
    compactMessage: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium,
      color: errorColor,
      marginBottom: theme.spacing[1],
    },
    compactDismiss: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: theme.spacing[2],
    },

    // Full error styles
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: theme.spacing[3],
    },
    iconContainer: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing[3],
    },
    errorIcon: {
      fontSize: 20,
    },
    headerText: {
      flex: 1,
    },
    errorTitle: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.base,
      fontWeight: theme.typography.fontWeights.bold,
      color: errorColor,
      marginBottom: theme.spacing[1],
    },
    errorTimestamp: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.xs,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.secondary,
    },
    dismissButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
    },
    dismissText: {
      fontSize: 16,
      color: theme.colors.text.secondary,
      fontWeight: theme.typography.fontWeights.medium,
    },
    errorMessage: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.base,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.primary,
      lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
      marginBottom: theme.spacing[3],
    },

    // Details section
    detailsContainer: {
      backgroundColor: 'rgba(0, 0, 0, 0.05)',
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing[3],
      marginBottom: theme.spacing[4],
    },
    detailsTitle: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.xs,
      fontWeight: theme.typography.fontWeights.bold,
      color: theme.colors.text.secondary,
      marginBottom: theme.spacing[2],
    },
    detailsText: {
      fontFamily: 'monospace',
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.text.secondary,
      lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.xs,
    },
    contextText: {
      fontFamily: 'monospace',
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.text.secondary,
      lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.xs,
      marginTop: theme.spacing[2],
    },

    // Actions
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    retryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[3],
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: errorColor,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      minHeight: 44, // Mobile touch target
      gap: theme.spacing[2],
    },
    retryButtonText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.semibold,
      color: errorColor,
    },

    // Network status
    networkStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing[1],
    },
    networkIndicator: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: theme.spacing[2],
    },
    networkStatusText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.text.secondary,
    },
  });
};

export default MobileErrorMessage;