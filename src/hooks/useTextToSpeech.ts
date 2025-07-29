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
  rate: number;
  pitch: number;
  volume: number;
  voiceURI: string;
  autoSpeak: boolean;
}

export interface TextToSpeechHook {
  state: TextToSpeechState;
  settings: VoiceSettings;
  availableVoices: SpeechSynthesisVoice[];
  speak: (text: string) => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  updateSettings: (newSettings: Partial<VoiceSettings>) => void;
  speakAIResponse: (text: string) => void;
}

const DEFAULT_SETTINGS: VoiceSettings = {
  rate: 0.9,
  pitch: 1.0,
  volume: 1.0,
  voiceURI: '',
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
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize speech synthesis and check browser compatibility
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      setState(prev => ({ ...prev, isSupported: true }));

      // Load available voices
      const loadVoices = () => {
        const voices = synthRef.current?.getVoices() || [];
        setAvailableVoices(voices);

        // Set default voice to first English voice if none selected
        if (!settings.voiceURI && voices.length > 0) {
          const englishVoice = voices.find(voice =>
            voice.lang.startsWith('en') &&
            (voice.name.includes('Natural') || voice.name.includes('Neural') || voice.name.includes('Enhanced'))
          ) || voices.find(voice => voice.lang.startsWith('en')) || voices[0];

          if (englishVoice) {
            setSettings(prev => ({ ...prev, voiceURI: englishVoice.voiceURI }));
          }
        }
      };

      // Load voices immediately
      loadVoices();

      // Also load voices when they become available (some browsers load them asynchronously)
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices;
      }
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
  }, [settings.voiceURI]);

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

      // Apply voice settings
      utterance.rate = settings.rate;
      utterance.pitch = settings.pitch;
      utterance.volume = settings.volume;

      // Set voice if specified
      if (settings.voiceURI) {
        const selectedVoice = availableVoices.find(voice => voice.voiceURI === settings.voiceURI);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }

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
  }, [state.isSupported, settings, availableVoices]);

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
    availableVoices,
    speak,
    stop,
    pause,
    resume,
    updateSettings,
    speakAIResponse,
  };
};