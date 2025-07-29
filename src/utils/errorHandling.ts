import { Platform } from 'react-native';

// Error types for different categories of errors
export enum ErrorType {
  NETWORK = 'NETWORK',
  API = 'API',
  SPEECH_RECOGNITION = 'SPEECH_RECOGNITION',
  TEXT_TO_SPEECH = 'TEXT_TO_SPEECH',
  AUDIO = 'AUDIO',
  GAME_LOGIC = 'GAME_LOGIC',
  COMPONENT = 'COMPONENT',
  UNKNOWN = 'UNKNOWN'
}

// Error severity levels
export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

// Structured error interface
export interface AppError {
  id: string;
  type: ErrorType;
  severity: ErrorSeverity;
  message: string;
  userMessage: string;
  originalError?: Error;
  context?: Record<string, any>;
  timestamp: Date;
  stack?: string;
  recoverable: boolean;
  retryable: boolean;
}

// Error context for logging
export interface ErrorContext {
  component?: string;
  action?: string;
  userId?: string;
  sessionId?: string;
  gamePhase?: string;
  additionalData?: Record<string, any>;
}

// Error handler class
export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorLog: AppError[] = [];
  private maxLogSize = 100;
  private sessionId: string;

  private constructor() {
    this.sessionId = this.generateSessionId();
  }

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Create a structured error
  createError(
    type: ErrorType,
    message: string,
    userMessage: string,
    originalError?: Error,
    context?: ErrorContext,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM
  ): AppError {
    const error: AppError = {
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      severity,
      message,
      userMessage,
      originalError,
      context: {
        ...context,
        sessionId: this.sessionId,
        platform: Platform.OS,
        userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'unknown'
      },
      timestamp: new Date(),
      stack: originalError?.stack || new Error().stack,
      recoverable: this.isRecoverable(type, severity),
      retryable: this.isRetryable(type)
    };

    this.logError(error);
    return error;
  }

  // Log error to internal storage
  private logError(error: AppError): void {
    this.errorLog.unshift(error);

    // Keep log size manageable
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(0, this.maxLogSize);
    }

    // Console logging based on severity
    const logMethod = this.getLogMethod(error.severity);
    logMethod(`[${error.type}] ${error.message}`, {
      id: error.id,
      userMessage: error.userMessage,
      context: error.context,
      originalError: error.originalError
    });
  }

  private getLogMethod(severity: ErrorSeverity): typeof console.log {
    switch (severity) {
      case ErrorSeverity.CRITICAL:
      case ErrorSeverity.HIGH:
        return console.error;
      case ErrorSeverity.MEDIUM:
        return console.warn;
      case ErrorSeverity.LOW:
      default:
        return console.log;
    }
  }

  private isRecoverable(type: ErrorType, severity: ErrorSeverity): boolean {
    if (severity === ErrorSeverity.CRITICAL) return false;

    switch (type) {
      case ErrorType.NETWORK:
      case ErrorType.API:
      case ErrorType.SPEECH_RECOGNITION:
      case ErrorType.TEXT_TO_SPEECH:
      case ErrorType.AUDIO:
        return true;
      case ErrorType.GAME_LOGIC:
      case ErrorType.COMPONENT:
        return severity !== ErrorSeverity.HIGH;
      default:
        return false;
    }
  }

  private isRetryable(type: ErrorType): boolean {
    switch (type) {
      case ErrorType.NETWORK:
      case ErrorType.API:
      case ErrorType.SPEECH_RECOGNITION:
      case ErrorType.TEXT_TO_SPEECH:
      case ErrorType.AUDIO:
        return true;
      default:
        return false;
    }
  }

  // Get recent errors
  getRecentErrors(limit: number = 10): AppError[] {
    return this.errorLog.slice(0, limit);
  }

  // Get errors by type
  getErrorsByType(type: ErrorType): AppError[] {
    return this.errorLog.filter(error => error.type === type);
  }

  // Clear error log
  clearErrorLog(): void {
    this.errorLog = [];
  }

  // Export error log for debugging
  exportErrorLog(): string {
    return JSON.stringify({
      sessionId: this.sessionId,
      timestamp: new Date().toISOString(),
      errors: this.errorLog
    }, null, 2);
  }
}

// Specific error creators for different scenarios
export class ErrorCreators {
  private static errorHandler = ErrorHandler.getInstance();

  static networkError(
    message: string,
    originalError?: Error,
    context?: ErrorContext
  ): AppError {
    return this.errorHandler.createError(
      ErrorType.NETWORK,
      message,
      'Network connection failed. Please check your internet connection and try again.',
      originalError,
      context,
      ErrorSeverity.HIGH
    );
  }

  static apiError(
    message: string,
    statusCode?: number,
    originalError?: Error,
    context?: ErrorContext
  ): AppError {
    const userMessage = statusCode === 429
      ? 'Too many requests. Please wait a moment and try again.'
      : statusCode && statusCode >= 500
      ? 'Server error occurred. Please try again later.'
      : 'API request failed. Please try again.';

    return this.errorHandler.createError(
      ErrorType.API,
      message,
      userMessage,
      originalError,
      { ...context, statusCode },
      statusCode && statusCode >= 500 ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM
    );
  }

  static speechRecognitionError(
    message: string,
    speechError?: string,
    context?: ErrorContext
  ): AppError {
    const userMessages: Record<string, string> = {
      'no-speech': 'No speech detected. Please try speaking again.',
      'audio-capture': 'Microphone access failed. Please check your microphone permissions.',
      'not-allowed': 'Microphone access denied. Please allow microphone access to use voice features.',
      'network': 'Network error during speech recognition. Please check your connection.',
      'service-not-allowed': 'Speech recognition service is not available.',
      'language-not-supported': 'Your language is not supported for speech recognition.'
    };

    const userMessage = speechError && userMessages[speechError]
      ? userMessages[speechError]
      : 'Speech recognition failed. Please try again or use text input.';

    return this.errorHandler.createError(
      ErrorType.SPEECH_RECOGNITION,
      message,
      userMessage,
      undefined,
      { ...context, speechError },
      speechError === 'not-allowed' ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM
    );
  }

  static textToSpeechError(
    message: string,
    speechError?: string,
    context?: ErrorContext
  ): AppError {
    const userMessages: Record<string, string> = {
      'network': 'Network error during text-to-speech. Please check your connection.',
      'synthesis-unavailable': 'Text-to-speech is not available on this device.',
      'synthesis-failed': 'Text-to-speech failed. Please try again.',
      'voice-unavailable': 'Selected voice is not available.',
      'not-allowed': 'Text-to-speech access denied.'
    };

    const userMessage = speechError && userMessages[speechError]
      ? userMessages[speechError]
      : 'Text-to-speech failed. Audio output may not be available.';

    return this.errorHandler.createError(
      ErrorType.TEXT_TO_SPEECH,
      message,
      userMessage,
      undefined,
      { ...context, speechError },
      ErrorSeverity.LOW
    );
  }

  static audioError(
    message: string,
    originalError?: Error,
    context?: ErrorContext
  ): AppError {
    return this.errorHandler.createError(
      ErrorType.AUDIO,
      message,
      'Audio playback failed. Sound effects may not be available.',
      originalError,
      context,
      ErrorSeverity.LOW
    );
  }

  static gameLogicError(
    message: string,
    originalError?: Error,
    context?: ErrorContext
  ): AppError {
    return this.errorHandler.createError(
      ErrorType.GAME_LOGIC,
      message,
      'Game error occurred. Please try restarting the game.',
      originalError,
      context,
      ErrorSeverity.HIGH
    );
  }

  static componentError(
    message: string,
    componentName: string,
    originalError?: Error,
    context?: ErrorContext
  ): AppError {
    return this.errorHandler.createError(
      ErrorType.COMPONENT,
      message,
      'A component error occurred. Please refresh the page.',
      originalError,
      { ...context, component: componentName },
      ErrorSeverity.MEDIUM
    );
  }
}

// Retry utility for retryable operations
export class RetryHandler {
  static async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000,
    backoffMultiplier: number = 2
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;

        if (attempt === maxRetries) {
          throw lastError;
        }

        // Wait before retrying with exponential backoff
        await new Promise(resolve =>
          setTimeout(resolve, delay * Math.pow(backoffMultiplier, attempt - 1))
        );
      }
    }

    throw lastError!;
  }
}

// Error boundary helper for functional components
// This would be implemented with a proper error boundary wrapper
// For now, we'll just export the type definition since we have the ErrorBoundary class component
export type WithErrorBoundaryProps<P = {}> = P & {
  fallbackComponent?: React.ComponentType<{ error: AppError; retry: () => void }>;
};