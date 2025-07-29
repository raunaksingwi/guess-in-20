import { useState, useCallback, useRef, useEffect } from 'react';
import { ErrorCreators, AppError } from '../utils/errorHandling';

export interface TextToSpeechState {
  isSpeaking: boolean;
  isSupported: boolean;
  isPaused: boolean;
  error: AppError | null;
  currentText: string;
}

export interface VoiceSettings {
  volume: number;
  autoSpeak: boolean;
}

export interface TextToSpeechHook {
  state: TextToSpeechState;
  settings: VoiceSettings;
  speak: (text: string) => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  updateSettings: (newSettings: Partial<VoiceSettings>) => void;
  speakAIResponse: (text: string) => void;
}

const DEFAULT_SETTINGS: VoiceSettings = {
  volume: 1.0,
  autoSpeak: true,
};

export const useTextToSpeech = (): TextToSpeechHook => {
  const [state, setState] = useState<TextToSpeechState>({
    isSpeaking: false,
    isSupported: false,
    isPaused: false,
    error: null,
    currentText: '',
  });

  const [settings, setSettings] = useState<VoiceSettings>(DEFAULT_SETTINGS);

  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize speech synthesis and check browser compatibility
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      setState(prev => ({ ...prev, isSupported: true }));
    } else {
      const appError = ErrorCreators.textToSpeechError(
        'Text-to-speech not supported in this browser',
        'not-supported',
        {
          component: 'useTextToSpeech',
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
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!synthRef.current || !state.isSupported) {
      const appError = ErrorCreators.textToSpeechError(
        'Text-to-speech not available',
        'not-available',
        {
          component: 'useTextToSpeech',
          action: 'speak'
        }
      );

      setState(prev => ({
        ...prev,
        error: appError
      }));
      return;
    }

    try {
      // Stop any current speech
      synthRef.current.cancel();

      // Clean up text for better speech
      const cleanText = text
        .replace(/[🎉❌]/g, '') // Remove emojis
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();

      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utteranceRef.current = utterance;

      // Apply voice settings - use sensible defaults
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = settings.volume;

      // Event handlers
      utterance.onstart = () => {
        setState(prev => ({
          ...prev,
          isSpeaking: true,
          isPaused: false,
          error: null,
          currentText: cleanText
        }));
      };

      utterance.onend = () => {
        setState(prev => ({
          ...prev,
          isSpeaking: false,
          isPaused: false,
          currentText: ''
        }));
      };

      utterance.onpause = () => {
        setState(prev => ({ ...prev, isPaused: true }));
      };

      utterance.onresume = () => {
        setState(prev => ({ ...prev, isPaused: false }));
      };

      utterance.onerror = (event) => {
        const appError = ErrorCreators.textToSpeechError(
          `Speech synthesis error: ${event.error}`,
          event.error,
          {
            component: 'useTextToSpeech',
            action: 'speak',
            text: cleanText
          }
        );

        setState(prev => ({
          ...prev,
          isSpeaking: false,
          isPaused: false,
          error: appError,
          currentText: ''
        }));
      };

      synthRef.current.speak(utterance);

    } catch (error) {
      const appError = ErrorCreators.textToSpeechError(
        'Failed to start speech synthesis',
        'synthesis-failed',
        {
          component: 'useTextToSpeech',
          action: 'speak',
          originalError: error as Error
        }
      );

      setState(prev => ({
        ...prev,
        error: appError
      }));
    }
  }, [state.isSupported, settings]);

  const stop = useCallback(() => {
    if (!synthRef.current) return;

    synthRef.current.cancel();
    setState(prev => ({
      ...prev,
      isSpeaking: false,
      isPaused: false,
      currentText: ''
    }));
  }, []);

  const pause = useCallback(() => {
    if (!synthRef.current || !state.isSpeaking) return;

    synthRef.current.pause();
  }, [state.isSpeaking]);

  const resume = useCallback(() => {
    if (!synthRef.current || !state.isPaused) return;

    synthRef.current.resume();
  }, [state.isPaused]);

  const updateSettings = useCallback((newSettings: Partial<VoiceSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const speakAIResponse = useCallback((text: string) => {
    if (settings.autoSpeak && state.isSupported) {
      // Add a small delay to ensure the UI has updated before speaking
      setTimeout(() => {
        speak(text);
      }, 500);
    }
  }, [settings.autoSpeak, state.isSupported, speak]);

  return {
    state,
    settings,
    speak,
    stop,
    pause,
    resume,
    updateSettings,
    speakAIResponse,
  };
};