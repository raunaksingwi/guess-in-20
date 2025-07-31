import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, BackHandler, Platform } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { useNetworkConnectivity } from '../utils/networkConnectivity';
import { useMobileRetry } from '../utils/mobileRetryMechanism';
import { AppError, ErrorHandler, ErrorSeverity, ErrorType } from '../utils/errorHandling';
import MobileErrorDisplay from './MobileErrorDisplay';

interface ErrorRecoveryState {
  activeErrors: Map<string, AppError>;
  dismissedErrors: Set<string>;
  retryingErrors: Set<string>;
  recoveryActions: Map<string, () => Promise<void>>;
}

interface MobileErrorRecoverySystemProps {
  maxActiveErrors?: number;
  autoRecoveryEnabled?: boolean;
  showNetworkErrors?: boolean;
  showLowSeverityErrors?: boolean;
  onErrorRecovered?: (error: AppError) => void;
  onErrorPersistent?: (error: AppError) => void;
  onReportIssue?: (error: AppError) => void;
  children?: React.ReactNode;
}

/**
 * Comprehensive mobile error recovery system
 * Manages error display, retry logic, and recovery actions
 */
const MobileErrorRecoverySystem: React.FC<MobileErrorRecoverySystemProps> = ({
  maxActiveErrors = 3,
  autoRecoveryEnabled = true,
  showNetworkErrors = true,
  showLowSeverityErrors = false,
  onErrorRecovered,
  onErrorPersistent,
  onReportIssue,
  children,
}) => {
  const { theme } = useTheme();
  const { insets } = useSafeArea();
  const { isOnline, status: networkStatus } = useNetworkConnectivity();
  const { retryOperation, isRetryable } = useMobileRetry();

  // State management
  const [recoveryState, setRecoveryState] = useState<ErrorRecoveryState>({
    activeErrors: new Map(),
    dismissedErrors: new Set(),
    retryingErrors: new Set(),
    recoveryActions: new Map(),
  });

  const errorHandler = useRef(ErrorHandler.getInstance());
  const lastErrorCheck = useRef(Date.now());
  const networkRecoveryTimer = useRef<NodeJS.Timeout>();

  // Check for new errors periodically
  useEffect(() => {
    const checkForNewErrors = () => {
      const recentErrors = errorHandler.current.getRecentErrors(20);
      const currentTime = Date.now();
      
      // Only process errors that occurred after our last check
      const newErrors = recentErrors.filter(error => 
        error.timestamp.getTime() > lastErrorCheck.current &&
        !recoveryState.dismissedErrors.has(error.id) &&
        shouldShowError(error)
      );

      if (newErrors.length > 0) {
        setRecoveryState(prev => {
          const updated = { ...prev };
          
          newErrors.forEach(error => {
            updated.activeErrors.set(error.id, error);
          });

          // Limit active errors
          if (updated.activeErrors.size > maxActiveErrors) {
            const sortedErrors = Array.from(updated.activeErrors.values())
              .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
            
            updated.activeErrors.clear();
            sortedErrors.slice(0, maxActiveErrors).forEach(error => {
              updated.activeErrors.set(error.id, error);
            });
          }

          return updated;
        });
      }

      lastErrorCheck.current = currentTime;
    };

    // Check immediately and then periodically
    checkForNewErrors();
    const interval = setInterval(checkForNewErrors, 2000);

    return () => clearInterval(interval);
  }, [recoveryState.dismissedErrors, maxActiveErrors]);

  // Auto-recovery for network errors when connection is restored
  useEffect(() => {
    if (isOnline && autoRecoveryEnabled) {
      // Clear any existing timer
      if (networkRecoveryTimer.current) {
        clearTimeout(networkRecoveryTimer.current);
      }

      // Wait a bit for connection to stabilize, then attempt recovery
      networkRecoveryTimer.current = setTimeout(() => {
        attemptAutoRecovery();
      }, 2000);
    }

    return () => {
      if (networkRecoveryTimer.current) {
        clearTimeout(networkRecoveryTimer.current);
      }
    };
  }, [isOnline, autoRecoveryEnabled]);

  // Handle Android back button for error dismissal
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      const activeErrorsArray = Array.from(recoveryState.activeErrors.values());
      const criticalErrors = activeErrorsArray.filter(e => e.severity === ErrorSeverity.CRITICAL);
      
      if (criticalErrors.length > 0) {
        // Don't allow back navigation with critical errors
        return true;
      }

      if (activeErrorsArray.length > 0) {
        // Dismiss the most recent error
        const mostRecent = activeErrorsArray.sort((a, b) => 
          b.timestamp.getTime() - a.timestamp.getTime()
        )[0];
        
        handleDismissError(mostRecent.id);
        return true;
      }

      return false;
    });

    return () => backHandler.remove();
  }, [recoveryState.activeErrors]);

  const shouldShowError = (error: AppError): boolean => {
    // Don't show dismissed errors
    if (recoveryState.dismissedErrors.has(error.id)) return false;

    // Don't show low severity errors unless enabled
    if (!showLowSeverityErrors && error.severity === ErrorSeverity.LOW) return false;

    // Don't show network errors if disabled
    if (!showNetworkErrors && error.type === ErrorType.NETWORK) return false;

    return true;
  };

  const attemptAutoRecovery = useCallback(async () => {
    const networkErrors = Array.from(recoveryState.activeErrors.values())
      .filter(error => 
        error.type === ErrorType.NETWORK && 
        isRetryable(error) &&
        !recoveryState.retryingErrors.has(error.id)
      );

    for (const error of networkErrors) {
      const recoveryAction = recoveryState.recoveryActions.get(error.id);
      if (recoveryAction) {
        try {
          setRecoveryState(prev => ({
            ...prev,
            retryingErrors: new Set([...prev.retryingErrors, error.id]),
          }));

          await retryOperation(recoveryAction, error);
          
          // Success - remove error and notify
          handleErrorRecovered(error);
        } catch (retryError) {
          // Auto-recovery failed, keep error visible
          setRecoveryState(prev => ({
            ...prev,
            retryingErrors: new Set([...prev.retryingErrors].filter(id => id !== error.id)),
          }));
        }
      }
    }
  }, [recoveryState, isRetryable, retryOperation]);

  const handleDismissError = useCallback((errorId: string) => {
    setRecoveryState(prev => ({
      ...prev,
      activeErrors: new Map([...prev.activeErrors].filter(([id]) => id !== errorId)),
      dismissedErrors: new Set([...prev.dismissedErrors, errorId]),
      retryingErrors: new Set([...prev.retryingErrors].filter(id => id !== errorId)),
      recoveryActions: new Map([...prev.recoveryActions].filter(([id]) => id !== errorId)),
    }));
  }, []);

  const handleRetryError = useCallback(async (error: AppError) => {
    const recoveryAction = recoveryState.recoveryActions.get(error.id);
    if (!recoveryAction) {
      console.warn('No recovery action found for error:', error.id);
      return;
    }

    try {
      setRecoveryState(prev => ({
        ...prev,
        retryingErrors: new Set([...prev.retryingErrors, error.id]),
      }));

      await retryOperation(recoveryAction, error);
      
      // Success - remove error and notify
      handleErrorRecovered(error);
    } catch (retryError) {
      // Retry failed, update state
      setRecoveryState(prev => ({
        ...prev,
        retryingErrors: new Set([...prev.retryingErrors].filter(id => id !== error.id)),
      }));

      // Check if we should mark as persistent
      const retryCount = (error.context as any)?.retryCount || 0;
      if (retryCount >= 3) {
        onErrorPersistent?.(error);
      }
    }
  }, [recoveryState, retryOperation, onErrorPersistent]);

  const handleErrorRecovered = useCallback((error: AppError) => {
    handleDismissError(error.id);
    onErrorRecovered?.(error);
  }, [handleDismissError, onErrorRecovered]);

  const handleReportIssue = useCallback((error: AppError) => {
    onReportIssue?.(error);
    // Optionally dismiss after reporting
    handleDismissError(error.id);
  }, [onReportIssue, handleDismissError]);

  // Public API for registering recovery actions
  const registerRecoveryAction = useCallback((errorId: string, action: () => Promise<void>) => {
    setRecoveryState(prev => ({
      ...prev,
      recoveryActions: new Map([...prev.recoveryActions, [errorId, action]]),
    }));
  }, []);

  const unregisterRecoveryAction = useCallback((errorId: string) => {
    setRecoveryState(prev => ({
      ...prev,
      recoveryActions: new Map([...prev.recoveryActions].filter(([id]) => id !== errorId)),
    }));
  }, []);

  // Expose recovery system API through context or ref
  React.useImperativeHandle(React.forwardRef(() => null), () => ({
    registerRecoveryAction,
    unregisterRecoveryAction,
    dismissError: handleDismissError,
    retryError: handleRetryError,
    getActiveErrors: () => Array.from(recoveryState.activeErrors.values()),
    clearAllErrors: () => setRecoveryState(prev => ({
      ...prev,
      activeErrors: new Map(),
      retryingErrors: new Set(),
    })),
  }));

  const activeErrorsArray = Array.from(recoveryState.activeErrors.values())
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  // Determine display strategy based on errors
  const criticalErrors = activeErrorsArray.filter(e => e.severity === ErrorSeverity.CRITICAL);
  const highErrors = activeErrorsArray.filter(e => e.severity === ErrorSeverity.HIGH);
  const otherErrors = activeErrorsArray.filter(e => 
    e.severity !== ErrorSeverity.CRITICAL && e.severity !== ErrorSeverity.HIGH
  );

  const styles = createStyles(theme, insets);

  return (
    <View style={styles.container}>
      {children}
      
      {/* Critical errors - fullscreen modal */}
      {criticalErrors.map(error => (
        <MobileErrorDisplay
          key={error.id}
          error={error}
          variant="fullscreen"
          onRetry={() => handleRetryError(error)}
          onDismiss={error.recoverable ? () => handleDismissError(error.id) : undefined}
          onReportIssue={() => handleReportIssue(error)}
          showNetworkStatus={error.type === ErrorType.NETWORK}
          retryable={isRetryable(error) && recoveryState.recoveryActions.has(error.id)}
        />
      ))}

      {/* High severity errors - bottom sheet */}
      {criticalErrors.length === 0 && highErrors.slice(0, 1).map(error => (
        <MobileErrorDisplay
          key={error.id}
          error={error}
          variant="bottom-sheet"
          onRetry={() => handleRetryError(error)}
          onDismiss={() => handleDismissError(error.id)}
          onReportIssue={() => handleReportIssue(error)}
          showNetworkStatus={error.type === ErrorType.NETWORK}
          retryable={isRetryable(error) && recoveryState.recoveryActions.has(error.id)}
        />
      ))}

      {/* Other errors - toast notifications */}
      <View style={styles.toastContainer}>
        {criticalErrors.length === 0 && highErrors.length <= 1 && 
          otherErrors.slice(0, 2).map((error, index) => (
            <MobileErrorDisplay
              key={error.id}
              error={error}
              variant="toast"
              position="top"
              compact={true}
              onRetry={() => handleRetryError(error)}
              onDismiss={() => handleDismissError(error.id)}
              showNetworkStatus={error.type === ErrorType.NETWORK}
              autoHide={error.severity === ErrorSeverity.LOW}
              autoHideDelay={5000}
              retryable={isRetryable(error) && recoveryState.recoveryActions.has(error.id)}
              style={{ marginTop: index * 60 }} // Stack toasts
            />
          ))
        }
      </View>
    </View>
  );
};

const createStyles = (theme: any, insets: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  toastContainer: {
    position: 'absolute',
    top: Math.max(insets.top, theme.spacing[4]),
    left: 0,
    right: 0,
    zIndex: 999998,
    pointerEvents: 'box-none',
  },
});

// Context for accessing the recovery system
export const MobileErrorRecoveryContext = React.createContext<{
  registerRecoveryAction: (errorId: string, action: () => Promise<void>) => void;
  unregisterRecoveryAction: (errorId: string) => void;
  dismissError: (errorId: string) => void;
  retryError: (error: AppError) => Promise<void>;
} | null>(null);

// Hook for using the recovery system
export const useMobileErrorRecovery = () => {
  const context = React.useContext(MobileErrorRecoveryContext);
  if (!context) {
    throw new Error('useMobileErrorRecovery must be used within MobileErrorRecoverySystem');
  }
  return context;
};

// HOC for wrapping components with error recovery
export const withMobileErrorRecovery = <P extends object>(
  Component: React.ComponentType<P>
) => {
  return React.forwardRef<any, P>((props, ref) => (
    <MobileErrorRecoverySystem>
      <Component {...props} ref={ref} />
    </MobileErrorRecoverySystem>
  ));
};

export default MobileErrorRecoverySystem;