import { useState, useCallback, useRef, useEffect } from 'react';
import { ErrorCreators, AppError } from '../utils/errorHandling';

// Audio effect types for different game events
export type AudioEffectType =
  | 'yes_response'
  | 'no_response'
  | 'correct_guess'
  | 'incorrect_guess'
  | 'game_won'
  | 'game_lost'
  | 'game_start'
  | 'give_up'
  | 'button_click'
  | 'message_sent'
  | 'notification';

interface AudioSettings {
  enabled: boolean;
  volume: number; // 0 to 1
  enabledEffects: Set<AudioEffectType>;
}

interface AudioState {
  isSupported: boolean;
  isPlaying: boolean;
  currentEffect: AudioEffectType | null;
  error: AppError | null;
}

// Web Audio API based sound generation
class AudioEffectsEngine {
  private audioContext: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeAudioContext();
  }

  private initializeAudioContext() {
    try {
      // Create AudioContext with proper browser compatibility
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error('Web Audio API not supported');
      }

      this.audioContext = new AudioContextClass();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.isInitialized = true;
    } catch (error) {
      console.warn('Failed to initialize Web Audio API:', error);
      this.isInitialized = false;
      throw error; // Re-throw to be handled by the hook
    }
  }

  private async ensureAudioContextResumed() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch (error) {
        console.warn('Failed to resume audio context:', error);
      }
    }
  }

  setVolume(volume: number) {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  async playEffect(effectType: AudioEffectType): Promise<void> {
    if (!this.isInitialized || !this.audioContext || !this.gainNode) {
      throw new Error('Audio engine not initialized');
    }

    await this.ensureAudioContextResumed();

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();

    oscillator.connect(envelope);
    envelope.connect(this.gainNode);

    // Configure sound based on effect type
    switch (effectType) {
      case 'yes_response':
        // Positive, ascending tone
        oscillator.frequency.setValueAtTime(440, now);
        oscillator.frequency.exponentialRampToValueAtTime(660, now + 0.2);
        envelope.gain.setValueAtTime(0.3, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.type = 'sine';
        break;

      case 'no_response':
        // Negative, descending tone
        oscillator.frequency.setValueAtTime(330, now);
        oscillator.frequency.exponentialRampToValueAtTime(220, now + 0.3);
        envelope.gain.setValueAtTime(0.3, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        oscillator.type = 'triangle';
        break;

      case 'correct_guess':
        // Victory fanfare
        this.playVictoryFanfare(now);
        return;

      case 'incorrect_guess':
        // Buzzer sound
        oscillator.frequency.setValueAtTime(150, now);
        envelope.gain.setValueAtTime(0.4, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        oscillator.type = 'sawtooth';
        break;

      case 'game_won':
        // Celebration melody
        this.playCelebrationMelody(now);
        return;

      case 'game_lost':
        // Sad trombone
        this.playSadTrombone(now);
        return;

      case 'game_start':
        // Upbeat start sound
        oscillator.frequency.setValueAtTime(523, now);
        oscillator.frequency.setValueAtTime(659, now + 0.1);
        oscillator.frequency.setValueAtTime(784, now + 0.2);
        envelope.gain.setValueAtTime(0.2, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        oscillator.type = 'sine';
        break;

      case 'give_up':
        // Disappointed sound
        oscillator.frequency.setValueAtTime(220, now);
        oscillator.frequency.exponentialRampToValueAtTime(110, now + 0.8);
        envelope.gain.setValueAtTime(0.3, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 1.0);
        oscillator.type = 'triangle';
        break;

      case 'button_click':
        // Quick click sound
        oscillator.frequency.setValueAtTime(800, now);
        envelope.gain.setValueAtTime(0.1, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        oscillator.type = 'square';
        break;

      case 'message_sent':
        // Gentle notification
        oscillator.frequency.setValueAtTime(600, now);
        envelope.gain.setValueAtTime(0.15, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.type = 'sine';
        break;

      case 'notification':
        // Attention sound
        oscillator.frequency.setValueAtTime(880, now);
        oscillator.frequency.setValueAtTime(1100, now + 0.1);
        envelope.gain.setValueAtTime(0.2, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.type = 'sine';
        break;

      default:
        // Default beep
        oscillator.frequency.setValueAtTime(440, now);
        envelope.gain.setValueAtTime(0.2, now);
        envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.type = 'sine';
    }

    oscillator.start(now);
    oscillator.stop(now + 1); // Maximum duration of 1 second
  }

  private playVictoryFanfare(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    const duration = 0.2;

    notes.forEach((frequency, index) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();

      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);

      oscillator.frequency.setValueAtTime(frequency, startTime + index * duration);
      envelope.gain.setValueAtTime(0.3, startTime + index * duration);
      envelope.gain.exponentialRampToValueAtTime(0.01, startTime + (index + 1) * duration);
      oscillator.type = 'sine';

      oscillator.start(startTime + index * duration);
      oscillator.stop(startTime + (index + 1) * duration);
    });
  }

  private playCelebrationMelody(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Happy birthday-style melody
    const melody = [
      { freq: 523, duration: 0.3 }, // C5
      { freq: 523, duration: 0.2 }, // C5
      { freq: 587, duration: 0.4 }, // D5
      { freq: 523, duration: 0.4 }, // C5
      { freq: 698, duration: 0.4 }, // F5
      { freq: 659, duration: 0.8 }, // E5
    ];

    let currentTime = startTime;
    melody.forEach(({ freq, duration }) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();

      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);

      oscillator.frequency.setValueAtTime(freq, currentTime);
      envelope.gain.setValueAtTime(0.25, currentTime);
      envelope.gain.exponentialRampToValueAtTime(0.01, currentTime + duration);
      oscillator.type = 'sine';

      oscillator.start(currentTime);
      oscillator.stop(currentTime + duration);

      currentTime += duration;
    });
  }

  private playSadTrombone(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Descending sad melody
    const notes = [
      { freq: 220, duration: 0.5 },
      { freq: 196, duration: 0.5 },
      { freq: 175, duration: 0.5 },
      { freq: 147, duration: 1.0 },
    ];

    let currentTime = startTime;
    notes.forEach(({ freq, duration }) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();

      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);

      oscillator.frequency.setValueAtTime(freq, currentTime);
      envelope.gain.setValueAtTime(0.3, currentTime);
      envelope.gain.exponentialRampToValueAtTime(0.01, currentTime + duration);
      oscillator.type = 'triangle';

      oscillator.start(currentTime);
      oscillator.stop(currentTime + duration);

      currentTime += duration * 0.8; // Slight overlap
    });
  }

  destroy() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.gainNode = null;
      this.isInitialized = false;
    }
  }
}

export const useAudioEffects = () => {
  const [settings, setSettings] = useState<AudioSettings>({
    enabled: true,
    volume: 0.7,
    enabledEffects: new Set<AudioEffectType>([
      'yes_response',
      'no_response',
      'correct_guess',
      'incorrect_guess',
      'game_won',
      'game_lost',
      'game_start',
      'give_up',
      'button_click',
      'message_sent',
    ]),
  });

  const [state, setState] = useState<AudioState>({
    isSupported: false,
    isPlaying: false,
    currentEffect: null,
    error: null,
  });

  const audioEngineRef = useRef<AudioEffectsEngine | null>(null);
  const playingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize audio engine
  useEffect(() => {
    try {
      audioEngineRef.current = new AudioEffectsEngine();
      setState(prev => ({ ...prev, isSupported: true, error: null }));
    } catch (error) {
      const appError = ErrorCreators.audioError(
        'Failed to initialize Web Audio API',
        error as Error,
        {
          component: 'useAudioEffects',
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
      if (audioEngineRef.current) {
        audioEngineRef.current.destroy();
      }
      if (playingTimeoutRef.current) {
        clearTimeout(playingTimeoutRef.current);
      }
    };
  }, []);

  // Update volume when settings change
  useEffect(() => {
    if (audioEngineRef.current) {
      audioEngineRef.current.setVolume(settings.volume);
    }
  }, [settings.volume]);

  const playEffect = useCallback(async (effectType: AudioEffectType) => {
    if (!settings.enabled || !settings.enabledEffects.has(effectType)) {
      return;
    }

    if (!audioEngineRef.current || !state.isSupported) {
      console.warn('Audio effects not available');
      return;
    }

    try {
      setState(prev => ({ ...prev, isPlaying: true, currentEffect: effectType, error: null }));

      await audioEngineRef.current.playEffect(effectType);

      // Clear playing state after a reasonable duration
      if (playingTimeoutRef.current) {
        clearTimeout(playingTimeoutRef.current);
      }
      playingTimeoutRef.current = setTimeout(() => {
        setState(prev => ({ ...prev, isPlaying: false, currentEffect: null }));
      }, 2000);

    } catch (error) {
      const appError = ErrorCreators.audioError(
        `Failed to play audio effect: ${effectType}`,
        error as Error,
        {
          component: 'useAudioEffects',
          action: 'play_effect',
          effectType
        }
      );

      setState(prev => ({
        ...prev,
        isPlaying: false,
        currentEffect: null,
        error: appError
      }));
    }
  }, [settings.enabled, settings.enabledEffects, state.isSupported]);

  const updateSettings = useCallback((newSettings: Partial<AudioSettings>) => {
    setSettings(prev => ({
      ...prev,
      ...newSettings,
      enabledEffects: newSettings.enabledEffects || prev.enabledEffects,
    }));
  }, []);

  const toggleEffect = useCallback((effectType: AudioEffectType) => {
    setSettings(prev => {
      const newEnabledEffects = new Set(prev.enabledEffects);
      if (newEnabledEffects.has(effectType)) {
        newEnabledEffects.delete(effectType);
      } else {
        newEnabledEffects.add(effectType);
      }
      return { ...prev, enabledEffects: newEnabledEffects };
    });
  }, []);

  const setVolume = useCallback((volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    updateSettings({ volume: clampedVolume });
  }, [updateSettings]);

  const toggleEnabled = useCallback(() => {
    updateSettings({ enabled: !settings.enabled });
  }, [settings.enabled, updateSettings]);

  return {
    settings,
    state,
    playEffect,
    updateSettings,
    toggleEffect,
    setVolume,
    toggleEnabled,
  };
};