import { AppError, ErrorType, ErrorSeverity, RetryHandler } from './errorHandling';
import { NetworkConnectivityManager } from './networkConnectivity';

export interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitter: boolean;
  retryCondition?: (error: any, attempt: number) => boolean;
  onRetry?: (error: any, attempt: number) => void;
  onMaxRetriesReached?: (error: any) => void;
}

export interface MobileRetryOptions extends Partial<RetryConfig> {
  respectDataSaver?: boolean;
  waitForConnection?: boolean;
  connectionTimeout?: number;
}

/**
 * Mobile-optimized retry mechanism with network awareness
 * Handles mobile-specific scenarios like poor connectivity and data saving
 */
export class MobileRetryMechanism {
  private static instance: MobileRetryMechanism;
  private networkManager: NetworkConnectivityManager;

  private constructor() {
    this.networkManager = NetworkConnectivityManager.getInstance();
  }

  static getInstance(): MobileRetryMechanism {
    if (!MobileRetryMechanism.instance) {
      MobileRetryMechanism.instance = new MobileRetryMechanism();
    }
    return MobileRetryMechanism.instance;
  }

  /**
   * Default retry configurations for different error types
   */
  private getDefaultConfig(errorType: ErrorType): RetryConfig {
    switch (errorType) {
      case ErrorType.NETWORK:
        return {
          maxRetries: 5,
          initialDelay: 1000,
          maxDelay: 30000,
          backoffMultiplier: 2,
          jitter: true,
          retryCondition: (error, attempt) => {
            // Don't retry if we've been offline for too long
            return attempt <= 3 || this.networkManager.getStatus().isOnline;
          },
        };

      case ErrorType.API:
        return {
          maxRetries: 3,
          initialDelay: 500,
          maxDelay: 10000,
          backoffMultiplier: 1.5,
          jitter: true,
          retryCondition: (error, attempt) => {
            // Retry on 5xx errors and network issues, not on 4xx
            const status = error?.status || error?.response?.status;
            if (status && status >= 400 && status < 500) {
              return false; // Don't retry client errors
            }
            return true;
          },
        };

      case ErrorType.SPEECH_RECOGNITION:
        return {
          maxRetries: 2,
          initialDelay: 1000,
          maxDelay: 5000,
          backoffMultiplier: 2,
          jitter: false,
          retryCondition: (error, attempt) => {
            // Don't retry permission errors
            const speechError = error?.speechError || error?.error;
            return speechError !== 'not-allowed' && speechError !== 'service-not-allowed';
          },
        };

      case ErrorType.TEXT_TO_SPEECH:
        return {
          maxRetries: 2,
          initialDelay: 500,
          maxDelay: 2000,
          backoffMultiplier: 2,
          jitter: false,
        };

      case ErrorType.AUDIO:
        return {
          maxRetries: 1,
          initialDelay: 500,
          maxDelay: 1000,
          backoffMultiplier: 1,
          jitter: false,
        };

      default:
        return {
          maxRetries: 2,
          initialDelay: 1000,
          maxDelay: 5000,
          backoffMultiplier: 2,
          jitter: true,
        };
    }
  }

  /**
   * Execute operation with mobile-optimized retry logic
   */
  async executeWithRetry<T>(
    operation: () => Promise<T>,
    errorType: ErrorType,
    options: MobileRetryOptions = {}
  ): Promise<T> {
    const config = { ...this.getDefaultConfig(errorType), ...options };
    
    // Check if we should respect data saver settings
    if (options.respectDataSaver && !this.networkManager.isSuitableForHeavyOperations()) {
      // Reduce retry attempts for data saving
      config.maxRetries = Math.min(config.maxRetries, 2);
      config.maxDelay = Math.min(config.maxDelay, 5000);
    }

    let lastError: any;
    let attempt = 0;

    while (attempt < config.maxRetries) {
      attempt++;

      try {
        // Wait for connection if requested and we're offline
        if (options.waitForConnection && !this.networkManager.getStatus().isOnline) {
          await this.waitForConnection(options.connectionTimeout || 30000);
        }

        return await operation();
      } catch (error) {
        lastError = error;

        // Check if we should retry this error
        if (config.retryCondition && !config.retryCondition(error, attempt)) {
          break;
        }

        // Don't retry if this is the last attempt
        if (attempt >= config.maxRetries) {
          break;
        }

        // Calculate delay with backoff and jitter
        const delay = this.calculateDelay(
          config.initialDelay,
          config.maxDelay,
          config.backoffMultiplier,
          attempt,
          config.jitter
        );

        // Notify retry callback
        if (config.onRetry) {
          config.onRetry(error, attempt);
        }

        // Wait before retrying
        await this.delay(delay);
      }
    }

    // Max retries reached
    if (config.onMaxRetriesReached) {
      config.onMaxRetriesReached(lastError);
    }

    throw lastError;
  }

  /**
   * Wait for network connection to be restored
   */
  private async waitForConnection(timeout: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        unsubscribe();
        reject(new Error('Connection timeout'));
      }, timeout);

      const unsubscribe = this.networkManager.addListener((event) => {
        if (event.isOnline) {
          clearTimeout(timeoutId);
          unsubscribe();
          resolve();
        }
      });

      // If already online, resolve immediately
      if (this.networkManager.getStatus().isOnline) {
        clearTimeout(timeoutId);
        unsubscribe();
        resolve();
      }
    });
  }

  /**
   * Calculate retry delay with exponential backoff and jitter
   */
  private calculateDelay(
    initialDelay: number,
    maxDelay: number,
    backoffMultiplier: number,
    attempt: number,
    jitter: boolean
  ): number {
    let delay = initialDelay * Math.pow(backoffMultiplier, attempt - 1);
    delay = Math.min(delay, maxDelay);

    if (jitter) {
      // Add random jitter to prevent thundering herd
      delay = delay * (0.5 + Math.random() * 0.5);
    }

    return Math.floor(delay);
  }

  /**
   * Simple delay utility
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Retry a failed operation with smart mobile defaults
   */
  async retryOperation<T>(
    operation: () => Promise<T>,
    error: AppError,
    options: MobileRetryOptions = {}
  ): Promise<T> {
    const retryOptions: MobileRetryOptions = {
      respectDataSaver: true,
      waitForConnection: error.type === ErrorType.NETWORK,
      connectionTimeout: 15000,
      ...options,
    };

    return this.executeWithRetry(operation, error.type, retryOptions);
  }

  /**
   * Create a retry-enabled version of a function
   */
  withRetry<T extends (...args: any[]) => Promise<any>>(
    fn: T,
    errorType: ErrorType,
    options: MobileRetryOptions = {}
  ): T {
    return ((...args: Parameters<T>) => {
      return this.executeWithRetry(
        () => fn(...args),
        errorType,
        options
      );
    }) as T;
  }

  /**
   * Check if an error is retryable based on mobile context
   */
  isRetryable(error: AppError): boolean {
    // Check basic retryability
    if (!error.retryable) return false;

    // Additional mobile-specific checks
    switch (error.type) {
      case ErrorType.NETWORK:
        // Always retryable unless it's a permanent network issue
        return true;

      case ErrorType.API:
        // Check status code if available
        const status = (error.context as any)?.statusCode;
        if (status && status >= 400 && status < 500) {
          return false; // Client errors are not retryable
        }
        return true;

      case ErrorType.SPEECH_RECOGNITION:
        // Don't retry permission errors
        const speechError = (error.context as any)?.speechError;
        return speechError !== 'not-allowed' && speechError !== 'service-not-allowed';

      case ErrorType.TEXT_TO_SPEECH:
      case ErrorType.AUDIO:
        // Generally retryable but with low priority
        return true;

      case ErrorType.GAME_LOGIC:
      case ErrorType.COMPONENT:
        // Usually not retryable automatically
        return false;

      default:
        return error.retryable;
    }
  }

  /**
   * Get recommended retry delay for an error
   */
  getRecommendedDelay(error: AppError, attempt: number = 1): number {
    const config = this.getDefaultConfig(error.type);
    return this.calculateDelay(
      config.initialDelay,
      config.maxDelay,
      config.backoffMultiplier,
      attempt,
      config.jitter
    );
  }

  /**
   * Get maximum recommended retries for an error
   */
  getMaxRetries(error: AppError): number {
    const config = this.getDefaultConfig(error.type);
    
    // Reduce retries if data saver is enabled
    if (!this.networkManager.isSuitableForHeavyOperations()) {
      return Math.min(config.maxRetries, 2);
    }
    
    return config.maxRetries;
  }
}

/**
 * React hook for using mobile retry mechanism
 */
export function useMobileRetry() {
  const retryMechanism = React.useMemo(() => 
    MobileRetryMechanism.getInstance(), []
  );

  const executeWithRetry = React.useCallback(
    <T>(
      operation: () => Promise<T>,
      errorType: ErrorType,
      options?: MobileRetryOptions
    ) => retryMechanism.executeWithRetry(operation, errorType, options),
    [retryMechanism]
  );

  const retryOperation = React.useCallback(
    <T>(
      operation: () => Promise<T>,
      error: AppError,
      options?: MobileRetryOptions
    ) => retryMechanism.retryOperation(operation, error, options),
    [retryMechanism]
  );

  const isRetryable = React.useCallback(
    (error: AppError) => retryMechanism.isRetryable(error),
    [retryMechanism]
  );

  const getRecommendedDelay = React.useCallback(
    (error: AppError, attempt?: number) => 
      retryMechanism.getRecommendedDelay(error, attempt),
    [retryMechanism]
  );

  const getMaxRetries = React.useCallback(
    (error: AppError) => retryMechanism.getMaxRetries(error),
    [retryMechanism]
  );

  return {
    executeWithRetry,
    retryOperation,
    isRetryable,
    getRecommendedDelay,
    getMaxRetries,
  };
}

// Import React for the hook
import React from 'react';