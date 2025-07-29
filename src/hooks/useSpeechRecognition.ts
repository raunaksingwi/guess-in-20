import { useState, useCallback, useRef, useEffect } from 'react';
import { ErrorCreators, AppError } from '../utils/errorHandling';

export interface SpeechRecognitionState {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  error: AppError | null;
  confidence: number;
}

export interface SpeechRecognitionHook {
  state: SpeechRecognitionState;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  isHolding: boolean;
  startHoldToTalk: () => void;
  stopHoldToTalk: () => void;
}

// Extend the Window interface to include webkitSpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export const useSpeechRecognition = (): SpeechRecognitionHook => {
  const [state, setState] = useState<SpeechRecognitionState>({
    isListening: false,
    isSupported: false,
    transcript: '',
    error: null,
    confidence: 0,
  });

  const [isHolding, setIsHolding] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Check browser compatibility and initialize
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      setState(prev => ({ ...prev, isSupported: true }));

      // Initialize speech recognition
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      // Event handlers
      recognition.onstart = () => {
        setState(prev => ({
          ...prev,
          isListening: true,
          error: null,
          transcript: '',
          confidence: 0
        }));
      };

      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        let maxConfidence = 0;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          const confidence = result[0].confidence;

          if (result.isFinal) {
            finalTranscript += transcript;
            maxConfidence = Math.max(maxConfidence, confidence);
          } else {
            interimTranscript += transcript;
          }
        }

        setState(prev => ({
          ...prev,
          transcript: finalTranscript || interimTranscript,
          confidence: maxConfidence || prev.confidence
        }));
      };

      recognition.onerror = (event) => {
        const appError = ErrorCreators.speechRecognitionError(
          `Speech recognition error: ${event.error}`,
          event.error,
          {
            component: 'useSpeechRecognition',
            action: 'speech_recognition'
          }
        );

        setState(prev => ({
          ...prev,
          isListening: false,
          error: appError
        }));
      };

      recognition.onend = () => {
        setState(prev => ({ ...prev, isListening: false }));

        // If we're in hold-to-talk mode and still holding, restart recognition
        if (isHolding) {
          try {
            recognition.start();
          } catch (error) {
            console.warn('Failed to restart recognition:', error);
          }
        }
      };

      recognitionRef.current = recognition;
    } else {
      const appError = ErrorCreators.speechRecognitionError(
        'Speech recognition not supported in this browser',
        'not-supported',
        {
          component: 'useSpeechRecognition',
          action: 'initialization'
        }
      );

      setState(prev => ({
        ...prev,
        isSupported: false,
        error: appError
      }));
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isHolding]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || !state.isSupported) {
      const appError = ErrorCreators.speechRecognitionError(
        'Speech recognition not available',
        'not-available',
        {
          component: 'useSpeechRecognition',
          action: 'start_listening'
        }
      );

      setState(prev => ({
        ...prev,
        error: appError
      }));
      return;
    }

    try {
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Stop any existing recognition
      if (state.isListening) {
        recognitionRef.current.stop();
      }

      // Start new recognition
      recognitionRef.current.start();

      // Set a timeout to automatically stop after 10 seconds
      timeoutRef.current = setTimeout(() => {
        if (recognitionRef.current && state.isListening) {
          recognitionRef.current.stop();
        }
      }, 10000);

    } catch (error) {
      const appError = ErrorCreators.speechRecognitionError(
        'Failed to start speech recognition',
        'start-failed',
        {
          component: 'useSpeechRecognition',
          action: 'start_listening',
          originalError: error as Error
        }
      );

      setState(prev => ({
        ...prev,
        error: appError
      }));
    }
  }, [state.isSupported, state.isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setState(prev => ({
      ...prev,
      transcript: '',
      error: null,
      confidence: 0
    }));
  }, []);

  const startHoldToTalk = useCallback(() => {
    setIsHolding(true);
    startListening();
  }, [startListening]);

  const stopHoldToTalk = useCallback(() => {
    setIsHolding(false);
    stopListening();
  }, [stopListening]);

  return {
    state,
    startListening,
    stopListening,
    resetTranscript,
    isHolding,
    startHoldToTalk,
    stopHoldToTalk,
  };
};