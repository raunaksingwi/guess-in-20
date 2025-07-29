import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { theme } from '../styles';
import { AppError, ErrorHandler, ErrorSeverity } from '../utils/errorHandling';
import ErrorMessage from './ErrorMessage';

interface ErrorNotification extends AppError {
  id: string;
  dismissed: boolean;
  retryCount: number;
}

interface ErrorNotificationSystemProps {
  maxNotifications?: number;
  autoHideDelay?: number;
  position?: 'top' | 'bottom';
  onErrorRetry?: (error: AppError) => void;
}

const ErrorNotificationSystem: React.FC<ErrorNotificationSystemProps> = ({
  maxNotifications = 3,
  autoHideDelay = 5000,
  position = 'top',
  onErrorRetry
}) => {
  const [notifications, setNotifications] = useState<ErrorNotification[]>([]);
  const [errorHandler] = useState(() => ErrorHandler.getInstance());

  // Animation values for each notification
  const [animationValues] = useState(() => new Map<string, Animated.Value>());

  // Subscribe to new errors
  useEffect(() => {
    const checkForNewErrors = () => {
      const recentErrors = errorHandler.getRecentErrors(10);
      const currentErrorIds = new Set(notifications.map(n => n.id));

      const newErrors = recentErrors.filter(error =>
        !currentErrorIds.has(error.id) &&
        error.severity !== ErrorSeverity.LOW // Don't show low severity errors as notifications
      );

      if (newErrors.length > 0) {
        setNotifications(prev => {
          const updated = [...prev];

          newErrors.forEach(error => {
            const notification: ErrorNotification = {
              ...error,
              dismissed: false,
              retryCount: 0
            };

            updated.unshift(notification);

            // Create animation value for this notification
            const animValue = new Animated.Value(0);
            animationValues.set(error.id, animValue);

            // Animate in
            Animated.spring(animValue, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 8
            }).start();
          });

          // Keep only the most recent notifications
          const trimmed = updated.slice(0, maxNotifications);

          // Clean up animation values for removed notifications
          const keptIds = new Set(trimmed.map(n => n.id));
          for (const [id, animValue] of animationValues.entries()) {
            if (!keptIds.has(id)) {
              animationValues.delete(id);
            }
          }

          return trimmed;
        });
      }
    };

    // Check immediately and then periodically
    checkForNewErrors();
    const interval = setInterval(checkForNewErrors, 1000);

    return () => clearInterval(interval);
  }, [errorHandler, notifications, maxNotifications, animationValues]);

  // Auto-hide notifications after delay
  useEffect(() => {
    const timeouts: NodeJS.Timeout[] = [];

    notifications.forEach(notification => {
      if (!notification.dismissed && autoHideDelay > 0) {
        const timeout = setTimeout(() => {
          handleDismiss(notification.id);
        }, autoHideDelay);
        timeouts.push(timeout);
      }
    });

    return () => {
      timeouts.forEach(timeout => clearTimeout(timeout));
    };
  }, [notifications, autoHideDelay]);

  const handleDismiss = useCallback((notificationId: string) => {
    const animValue = animationValues.get(notificationId);

    if (animValue) {
      // Animate out
      Animated.timing(animValue, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true
      }).start(() => {
        // Remove from state after animation
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        animationValues.delete(notificationId);
      });
    } else {
      // Fallback: remove immediately if no animation value
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    }
  }, [animationValues]);

  const handleRetry = useCallback((notification: ErrorNotification) => {
    if (onErrorRetry) {
      onErrorRetry(notification);
    }

    // Update retry count
    setNotifications(prev =>
      prev.map(n =>
        n.id === notification.id
          ? { ...n, retryCount: n.retryCount + 1 }
          : n
      )
    );

    // Dismiss after retry
    setTimeout(() => {
      handleDismiss(notification.id);
    }, 1000);
  }, [onErrorRetry, handleDismiss]);

  const handleDismissAll = useCallback(() => {
    notifications.forEach(notification => {
      handleDismiss(notification.id);
    });
  }, [notifications, handleDismiss]);

  if (notifications.length === 0) {
    return null;
  }

  return (
    <View style={[
      styles.container,
      position === 'top' ? styles.containerTop : styles.containerBottom
    ]}>
      {notifications.map(notification => {
        const animValue = animationValues.get(notification.id);

        return (
          <Animated.View
            key={notification.id}
            style={[
              styles.notificationWrapper,
              {
                opacity: animValue || 1,
                transform: [
                  {
                    translateY: animValue
                      ? animValue.interpolate({
                          inputRange: [0, 1],
                          outputRange: position === 'top' ? [-50, 0] : [50, 0]
                        })
                      : 0
                  },
                  {
                    scale: animValue
                      ? animValue.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.9, 1]
                        })
                      : 1
                  }
                ]
              }
            ]}
          >
            <ErrorMessage
              error={notification}
              onRetry={notification.retryable ? () => handleRetry(notification) : undefined}
              onDismiss={() => handleDismiss(notification.id)}
              compact={true}
            />
          </Animated.View>
        );
      })}

      {notifications.length > 1 && (
        <View style={styles.dismissAllContainer}>
          <Animated.View
            style={{
              opacity: animationValues.get(notifications[0]?.id) || 1
            }}
          >
            {/* We could add a "Dismiss All" button here if needed */}
          </Animated.View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: theme.spacing[4],
    right: theme.spacing[4],
    zIndex: 1000,
    pointerEvents: 'box-none', // Allow touches to pass through to underlying components
  },
  containerTop: {
    top: theme.spacing[4],
  },
  containerBottom: {
    bottom: theme.spacing[4],
  },
  notificationWrapper: {
    marginBottom: theme.spacing[2],
    pointerEvents: 'auto', // Enable touches for the notification itself
  },
  dismissAllContainer: {
    alignItems: 'center',
    marginTop: theme.spacing[2],
  },
});

export default ErrorNotificationSystem;