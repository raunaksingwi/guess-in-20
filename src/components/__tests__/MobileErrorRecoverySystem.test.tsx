import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { SafeAreaProvider } from '../../contexts/SafeAreaContext';
import MobileErrorRecoverySystem from '../MobileErrorRecoverySystem';
import { ErrorCreators, ErrorType, ErrorSeverity } from '../../utils/errorHandling';
import { theme } from '../../styles/theme';

// Mock the network connectivity hook
jest.mock('../../utils/networkConnectivity', () => ({
  useNetworkConnectivity: () => ({
    isOnline: true,
    status: { isOnline: true, connectionType: '4g' },
    connectionType: '4g',
    getConnectionQuality: () => 'excellent',
  }),
  NetworkConnectivityManager: {
    getInstance: () => ({
      getStatus: () => ({ isOnline: true, connectionType: '4g' }),
      isSuitableForHeavyOperations: () => true,
    }),
  },
}));

// Mock the mobile retry hook
jest.mock('../../utils/mobileRetryMechanism', () => ({
  useMobileRetry: () => ({
    retryOperation: jest.fn(),
    isRetryable: () => true,
  }),
  MobileRetryMechanism: {
    getInstance: () => ({
      isRetryable: () => true,
      getRecommendedDelay: () => 1000,
      getMaxRetries: () => 3,
    }),
  },
}));

// Mock error handler
const mockErrorHandler = {
  getRecentErrors: jest.fn(() => []),
};

jest.mock('../../utils/errorHandling', () => ({
  ...jest.requireActual('../../utils/errorHandling'),
  ErrorHandler: {
    getInstance: () => mockErrorHandler,
  },
}));

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>
    <SafeAreaProvider>
      {children}
    </SafeAreaProvider>
  </ThemeProvider>
);

describe('MobileErrorRecoverySystem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockErrorHandler.getRecentErrors.mockReturnValue([]);
  });

  it('renders without errors', () => {
    const { getByTestId } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem>
          <div testID="test-content">Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    expect(getByTestId('test-content')).toBeTruthy();
  });

  it('displays network errors when they occur', async () => {
    const networkError = ErrorCreators.networkError(
      'Connection failed',
      new Error('Network error')
    );

    mockErrorHandler.getRecentErrors.mockReturnValue([networkError]);

    const { getByText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem showNetworkErrors={true}>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText(/Network connection failed/)).toBeTruthy();
    });
  });

  it('handles critical errors with fullscreen display', async () => {
    const criticalError = {
      ...ErrorCreators.networkError('Critical failure'),
      severity: ErrorSeverity.CRITICAL,
    };

    mockErrorHandler.getRecentErrors.mockReturnValue([criticalError]);

    const { getByText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText(/Network Error/)).toBeTruthy();
    });
  });

  it('filters out low severity errors when disabled', async () => {
    const lowSeverityError = {
      ...ErrorCreators.networkError('Minor issue'),
      severity: ErrorSeverity.LOW,
    };

    mockErrorHandler.getRecentErrors.mockReturnValue([lowSeverityError]);

    const { queryByText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem showLowSeverityErrors={false}>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    await waitFor(() => {
      expect(queryByText(/Minor issue/)).toBeNull();
    });
  });

  it('limits the number of active errors', async () => {
    const errors = Array.from({ length: 5 }, (_, i) => 
      ErrorCreators.networkError(`Error ${i + 1}`)
    );

    mockErrorHandler.getRecentErrors.mockReturnValue(errors);

    const { queryByText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem maxActiveErrors={2}>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    await waitFor(() => {
      // Should only show the 2 most recent errors
      expect(queryByText(/Error 5/)).toBeTruthy();
      expect(queryByText(/Error 4/)).toBeTruthy();
      expect(queryByText(/Error 1/)).toBeNull();
    });
  });

  it('handles error dismissal', async () => {
    const error = ErrorCreators.networkError('Test error');
    mockErrorHandler.getRecentErrors.mockReturnValue([error]);

    const { getByText, queryByText, getByLabelText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText(/Network connection failed/)).toBeTruthy();
    });

    // Find and click dismiss button
    const dismissButton = getByLabelText('Dismiss');
    fireEvent.press(dismissButton);

    await waitFor(() => {
      expect(queryByText(/Network connection failed/)).toBeNull();
    });
  });

  it('calls onErrorRecovered when error is resolved', async () => {
    const onErrorRecovered = jest.fn();
    const error = ErrorCreators.networkError('Test error');
    mockErrorHandler.getRecentErrors.mockReturnValue([error]);

    const { getByLabelText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem onErrorRecovered={onErrorRecovered}>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    await waitFor(() => {
      const dismissButton = getByLabelText('Dismiss');
      fireEvent.press(dismissButton);
    });

    await waitFor(() => {
      expect(onErrorRecovered).toHaveBeenCalledWith(error);
    });
  });

  it('respects network error visibility setting', async () => {
    const networkError = ErrorCreators.networkError('Network issue');
    mockErrorHandler.getRecentErrors.mockReturnValue([networkError]);

    const { queryByText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem showNetworkErrors={false}>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    await waitFor(() => {
      expect(queryByText(/Network connection failed/)).toBeNull();
    });
  });
});

describe('MobileErrorRecoverySystem Integration', () => {
  it('integrates with network connectivity changes', async () => {
    // This would test auto-recovery when network comes back online
    // Implementation would depend on mocking network state changes
  });

  it('handles multiple error types appropriately', async () => {
    const errors = [
      { ...ErrorCreators.networkError('Network error'), severity: ErrorSeverity.CRITICAL },
      { ...ErrorCreators.apiError('API error', 500), severity: ErrorSeverity.HIGH },
      { ...ErrorCreators.speechRecognitionError('Speech error'), severity: ErrorSeverity.MEDIUM },
    ];

    mockErrorHandler.getRecentErrors.mockReturnValue(errors);

    const { getByText } = render(
      <TestWrapper>
        <MobileErrorRecoverySystem>
          <div>Test Content</div>
        </MobileErrorRecoverySystem>
      </TestWrapper>
    );

    // Critical error should be shown as fullscreen
    await waitFor(() => {
      expect(getByText(/Network Error/)).toBeTruthy();
    });
  });
});