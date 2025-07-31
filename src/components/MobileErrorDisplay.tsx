import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { useNetworkConnectivity } from '../utils/networkConnectivity';
import { useMobileRetry } from '../utils/mobileRetryMechanism';
import { touchableStyles, accessibilityHelpers, touchFeedback } from '../utils/touchUtils';
import { AppError, ErrorSeverity, ErrorType } from '../utils/errorHandling';
import { 
  AlertCircleIcon, 
  CheckCircleIcon, 
  RefreshIcon,
  MicOffIcon,
  SpeakerOffIcon,
} from './icons';

export type MobileErrorVariant = 'banner' | 'toast' | 'inline' | 'fullscreen' | 'bottom-sheet';
export type MobileErrorPosition = 'top' | 'bottom' | 'center';

interface MobileErrorDisplayProps {
  error: AppError;
  variant?: MobileErrorVariant;
  position?: MobileErrorPosition;
  onRetry?: () => Promise<void>;
  onDismiss?: () => void;
  onReportIssue?: () => void;
  compact?: boolean;
  showDetails?: boolean;
  showNetworkStatus?: boolean;
  autoHide?: boolean;
  autoHideDelay?: number;
  retryable?: boolean;
  style?: any;
}

const MobileErrorDisplay: React.FC<MobileErrorDisplayProps> = ({
  error,
  variant = 'banner',
  position = 'top',
  onRetry,
  onDismiss,
  onReportIssue,
  compact = false,
  showDetails = false,
  showNetworkStatus = true,
  autoHide = false,
  autoHideDelay = 5000,
  retryable,
  style,
}) => {
  const { theme } = useTheme();
  const { deviceType, screenSize } = useResponsive();
  const { insets } = useSafeArea();
  const { status: networkStatus, isOnline, connectionType, getConnectionQuality } = useNetworkConnectivity();
  const { isRetryable, getRecommendedDelay, getMaxRetries } = useMobileRetry();

  // State
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [retryDelay, setRetryDelay] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const retryButtonScale = useRef(new Animated.Value(1)).current;

  // Determine if error is retryable
  const canRetry = retryable !== undefined ? retryable : (onRetry && isRetryable(error));
  const maxRetries = getMaxRetries(error);

  const styles = createStyles(
    theme, 
    variant, 
    position, 
    error.severity, 
    deviceType, 
    insets,
    isOnline,
    screenSize
  );

  // Show animation on mount
  useEffect(() => {
    const showAnimation = () => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        variant === 'toast' || variant === 'bottom-sheet'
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
    if (autoHide && onDismiss && !isRetrying) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoHideDelay);

      return () => clearTimeout(timer);
    }
  }, [fadeAnim, slideAnim, scaleAnim, variant, autoHide, autoHideDelay, onDismiss, isRetrying]);

  // Countdown timer for retry delay
  useEffect(() => {
    if (retryDelay > 0) {
      const timer = setTimeout(() => {
        setRetryDelay(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [retryDelay]);

  const handleDismiss = useCallback(() => {
    const hideAnimation = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      variant === 'toast' || variant === 'bottom-sheet'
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
  }, [fadeAnim, slideAnim, scaleAnim, variant, onDismiss]);

  const handleRetry = useCallback(async () => {
    if (!onRetry || isRetrying || retryCount >= maxRetries) return;

    touchFeedback.smartTrigger('medium');
    
    // Animate retry button
    Animated.sequence([
      Animated.timing(retryButtonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(retryButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setIsRetrying(true);
    const newRetryCount = retryCount + 1;
    setRetryCount(newRetryCount);

    try {
      await onRetry();
      // Success - component will likely be unmounted
    } catch (retryError) {
      // Retry failed, show delay before next retry
      const delay = Math.ceil(getRecommendedDelay(error, newRetryCount) / 1000);
      setRetryDelay(delay);
    } finally {
      setIsRetrying(false);
    }
  }, [onRetry, isRetrying, retryCount, maxRetries, error, getRecommendedDelay, retryButtonScale]);

  const handleToggleDetails = useCallback(() => {
    setIsExpanded(!isExpanded);
    touchFeedback.smartTrigger('light');
  }, [isExpanded]);

  const getErrorIcon = () => {
    switch (error.type) {
      case ErrorType.NETWORK:
        return isOnline ? '📡' : '📵';
      case ErrorType.API:
        return '🔧';
      case ErrorType.SPEECH_RECOGNITION:
        return <MicOffIcon size={20} color={getErrorColor()} />;
      case ErrorType.TEXT_TO_SPEECH:
        return <SpeakerOffIcon size={20} color={getErrorColor()} />;
      case ErrorType.AUDIO:
        return '🔇';
      case ErrorType.GAME_LOGIC:
        return '🎮';
      case ErrorType.COMPONENT:
        return '⚠️';
      default:
        return <AlertCircleIcon size={20} color={getErrorColor()} />;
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
      case 'bottom-sheet':
        return [{
          translateY: slideAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [300, 0],
          })
        }];
      default:
        return [{ scale: scaleAnim }];
    }
  };

  const renderNetworkStatus = () => {
    if (!showNetworkStatus || error.type !== ErrorType.NETWORK) return null;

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

  const renderRetryButton = () => {
    if (!canRetry || retryCount >= maxRetries) return null;

    const isDisabled = isRetrying || retryDelay > 0;
    const buttonText = isRetrying 
      ? 'Retrying...' 
      : retryDelay > 0 
        ? `Retry in ${retryDelay}s`
        : retryCount > 0 
          ? `Try Again (${retryCount}/${maxRetries})`
          : 'Try Again';

    return (
      <Animated.View style={{ transform: [{ scale: retryButtonScale }] }}>
        <TouchableOpacity
          style={[
            styles.retryButton,
            isDisabled && styles.retryButtonDisabled,
          ]}
          onPress={handleRetry}
          disabled={isDisabled}
          {...accessibilityHelpers.button('Retry', 'Try the action again')}
        >
          {!isRetrying && <RefreshIcon size={16} color={getErrorColor()} />}
          {isRetrying && (
            <Animated.View style={styles.loadingSpinner}>
              <Text style={styles.loadingText}>⟳</Text>
            </Animated.View>
          )}
          <Text style={[
            styles.retryButtonText,
            isDisabled && styles.retryButtonTextDisabled,
          ]}>
            {buttonText}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderCompactError = () => (
    <View style={styles.compactContent}>
      <View style={styles.compactIcon}>
        {getErrorIcon()}
      </View>
      <View style={styles.compactTextContainer}>
        <Text style={styles.compactMessage} numberOfLines={1}>
          {error.userMessage}
        </Text>
        {renderNetworkStatus()}
      </View>
      <View style={styles.compactActions}>
        {renderRetryButton()}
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
    </View>
  );

  const renderFullError = () => (
    <>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          {getErrorIcon()}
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

      {(showDetails || isExpanded) && error.message !== error.userMessage && (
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

      <View style={styles.actions}>
        {renderRetryButton()}
        
        {!showDetails && error.message !== error.userMessage && (
          <TouchableOpacity
            style={styles.detailsButton}
            onPress={handleToggleDetails}
            {...accessibilityHelpers.button('Details', 'Show error details')}
          >
            <Text style={styles.detailsButtonText}>
              {isExpanded ? 'Hide Details' : 'Show Details'}
            </Text>
          </TouchableOpacity>
        )}

        {onReportIssue && (
          <TouchableOpacity
            style={styles.reportButton}
            onPress={onReportIssue}
            {...accessibilityHelpers.button('Report', 'Report this issue')}
          >
            <Text style={styles.reportButtonText}>Report Issue</Text>
          </TouchableOpacity>
        )}
      </View>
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

  if (variant === 'bottom-sheet') {
    return (
      <View style={styles.bottomSheetOverlay}>
        <TouchableOpacity 
          style={styles.bottomSheetBackdrop} 
          onPress={handleDismiss}
          activeOpacity={1}
        />
        <Animated.View style={containerStyle}>
          <View style={styles.bottomSheetHandle} />
          {renderFullError()}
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
  variant: MobileErrorVariant,
  position: MobileErrorPosition,
  severity: ErrorSeverity,
  deviceType: any,
  insets: any,
  isOnline: boolean,
  screenSize: any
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
      case 'bottom-sheet':
        return {
          ...baseStyle,
          borderTopLeftRadius: theme.borderRadius.xl,
          borderTopRightRadius: theme.borderRadius.xl,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          borderBottomWidth: 0,
          maxHeight: screenHeight * 0.7,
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
    bottomSheetOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 999999,
      elevation: 999999,
    },
    bottomSheetBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    bottomSheetHandle: {
      width: 40,
      height: 4,
      backgroundColor: theme.colors.neutral[300],
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: theme.spacing[4],
    },

    // Compact styles
    compactContent: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 44, // Mobile touch target
    },
    compactIcon: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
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
    compactActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    compactDismiss: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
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
      marginBottom: theme.spacing[1],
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
      marginBottom: theme.spacing[4],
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
      flexWrap: 'wrap',
      gap: theme.spacing[2],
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
    retryButtonDisabled: {
      opacity: 0.6,
      borderColor: theme.colors.neutral[300],
    },
    retryButtonText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.semibold,
      color: errorColor,
    },
    retryButtonTextDisabled: {
      color: theme.colors.neutral[500],
    },
    loadingSpinner: {
      width: 16,
      height: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loadingText: {
      fontSize: 16,
      color: errorColor,
      fontWeight: 'bold',
    },
    detailsButton: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      borderRadius: theme.borderRadius.md,
      backgroundColor: 'rgba(0, 0, 0, 0.05)',
      minHeight: 44,
      justifyContent: 'center',
    },
    detailsButtonText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text.secondary,
    },
    reportButton: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.neutral[100],
      minHeight: 44,
      justifyContent: 'center',
    },
    reportButtonText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text.secondary,
    },
  });
};

export default MobileErrorDisplay;