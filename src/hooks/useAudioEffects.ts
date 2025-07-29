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
        // Cheerful magic sparkle sound
        this.playMagicalSparkle(now);
        return;

      case 'no_response':
        // Gentle bounce sound
        this.playGentleBounce(now);
        return;

      case 'correct_guess':
        // Victory fanfare
        this.playVictoryFanfare(now);
        return;

      case 'incorrect_guess':
        // Playful "oops" sound
        this.playPlayfulOops(now);
        return;

      case 'game_won':
        // Celebration melody
        this.playCelebrationMelody(now);
        return;

      case 'game_lost':
        // Sad trombone
        this.playSadTrombone(now);
        return;

      case 'game_start':
        // Magical start jingle
        this.playMagicalStart(now);
        return;

      case 'give_up':
        // Gentle "aww" sound
        this.playGentleAww(now);
        return;

      case 'button_click':
        // Soft pop sound
        this.playSoftPop(now);
        return;

      case 'message_sent':
        // Cheerful chime
        this.playCheerfulChime(now);
        return;

      case 'notification':
        // Friendly bell
        this.playFriendlyBell(now);
        return;

      default:
        // Gentle chime
        this.playGentleChime(now);
        return;
    }

    oscillator.start(now);
    oscillator.stop(now + 1); // Maximum duration of 1 second
  }

  private playVictoryFanfare(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Playful victory sound - like a cartoon success
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    const duration = 0.25;

    notes.forEach((frequency, index) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();

      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);

      oscillator.frequency.setValueAtTime(frequency, startTime + index * duration);
      envelope.gain.setValueAtTime(0.2, startTime + index * duration); // Softer volume
      envelope.gain.exponentialRampToValueAtTime(0.01, startTime + (index + 1) * duration);
      oscillator.type = 'sine'; // Keep gentle sine wave

      oscillator.start(startTime + index * duration);
      oscillator.stop(startTime + (index + 1) * duration);
    });
  }

  private playCelebrationMelody(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Playful celebration melody - softer and more kid-friendly
    const melody = [
      { freq: 523, duration: 0.3 }, // C5
      { freq: 659, duration: 0.3 }, // E5
      { freq: 784, duration: 0.3 }, // G5
      { freq: 1047, duration: 0.4 }, // C6
      { freq: 784, duration: 0.3 }, // G5
      { freq: 1047, duration: 0.5 }, // C6
    ];

    let currentTime = startTime;
    melody.forEach(({ freq, duration }) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();

      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);

      oscillator.frequency.setValueAtTime(freq, currentTime);
      envelope.gain.setValueAtTime(0.18, currentTime); // Softer volume
      envelope.gain.exponentialRampToValueAtTime(0.01, currentTime + duration);
      oscillator.type = 'sine'; // Keep gentle sine wave

      oscillator.start(currentTime);
      oscillator.stop(currentTime + duration);

      currentTime += duration * 0.9; // Slight overlap for smoother melody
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

  // Kid-friendly playful sound methods
  private playMagicalSparkle(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Ascending magical sparkle with harmonics
    const notes = [523, 659, 784, 1047]; // C, E, G, C octave
    
    notes.forEach((freq, index) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();
      
      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);
      
      oscillator.frequency.setValueAtTime(freq, startTime + index * 0.1);
      envelope.gain.setValueAtTime(0.15, startTime + index * 0.1);
      envelope.gain.exponentialRampToValueAtTime(0.01, startTime + index * 0.1 + 0.3);
      oscillator.type = 'sine';
      
      oscillator.start(startTime + index * 0.1);
      oscillator.stop(startTime + index * 0.1 + 0.3);
    });
  }

  private playGentleBounce(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Bouncing ball sound - descending bounces
    const bounces = [440, 330, 275, 220];
    
    bounces.forEach((freq, index) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();
      
      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);
      
      oscillator.frequency.setValueAtTime(freq, startTime + index * 0.15);
      envelope.gain.setValueAtTime(0.12, startTime + index * 0.15);
      envelope.gain.exponentialRampToValueAtTime(0.01, startTime + index * 0.15 + 0.2);
      oscillator.type = 'triangle';
      
      oscillator.start(startTime + index * 0.15);
      oscillator.stop(startTime + index * 0.15 + 0.2);
    });
  }

  private playPlayfulOops(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Cartoon-style "oops" sound
    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    
    oscillator.connect(envelope);
    envelope.connect(this.gainNode);
    
    // Wobbling frequency like cartoon sound
    oscillator.frequency.setValueAtTime(200, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(160, startTime + 0.2);
    oscillator.frequency.exponentialRampToValueAtTime(180, startTime + 0.4);
    envelope.gain.setValueAtTime(0.12, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);
    oscillator.type = 'triangle';
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.5);
  }

  private playGentleAww(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Gentle disappointed sound - more like a sigh
    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    
    oscillator.connect(envelope);
    envelope.connect(this.gainNode);
    
    oscillator.frequency.setValueAtTime(300, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(250, startTime + 0.6);
    envelope.gain.setValueAtTime(0.1, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);
    oscillator.type = 'sine';
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.8);
  }

  private playSoftPop(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Soft bubble pop sound
    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    
    oscillator.connect(envelope);
    envelope.connect(this.gainNode);
    
    oscillator.frequency.setValueAtTime(600, startTime);
    envelope.gain.setValueAtTime(0.08, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + 0.1);
    oscillator.type = 'sine';
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.1);
  }

  private playCheerfulChime(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Two-note chime
    const notes = [659, 784]; // E, G
    
    notes.forEach((freq, index) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();
      
      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);
      
      oscillator.frequency.setValueAtTime(freq, startTime + index * 0.1);
      envelope.gain.setValueAtTime(0.1, startTime + index * 0.1);
      envelope.gain.exponentialRampToValueAtTime(0.01, startTime + index * 0.1 + 0.3);
      oscillator.type = 'sine';
      
      oscillator.start(startTime + index * 0.1);
      oscillator.stop(startTime + index * 0.1 + 0.3);
    });
  }

  private playFriendlyBell(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Gentle bell sound with harmonics
    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    
    oscillator.connect(envelope);
    envelope.connect(this.gainNode);
    
    oscillator.frequency.setValueAtTime(880, startTime);
    envelope.gain.setValueAtTime(0.12, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);
    oscillator.type = 'sine';
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.5);
  }

  private playMagicalStart(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Magical ascending jingle
    const melody = [
      { freq: 523, duration: 0.2 }, // C
      { freq: 659, duration: 0.2 }, // E
      { freq: 784, duration: 0.2 }, // G
      { freq: 1047, duration: 0.4 }, // C octave
    ];

    let currentTime = startTime;
    melody.forEach(({ freq, duration }) => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();
      
      oscillator.connect(envelope);
      envelope.connect(this.gainNode!);
      
      oscillator.frequency.setValueAtTime(freq, currentTime);
      envelope.gain.setValueAtTime(0.15, currentTime);
      envelope.gain.exponentialRampToValueAtTime(0.01, currentTime + duration);
      oscillator.type = 'sine';
      
      oscillator.start(currentTime);
      oscillator.stop(currentTime + duration);
      
      currentTime += duration * 0.8; // Slight overlap
    });
  }

  private playGentleChime(startTime: number) {
    if (!this.audioContext || !this.gainNode) return;

    // Simple gentle chime
    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    
    oscillator.connect(envelope);
    envelope.connect(this.gainNode);
    
    oscillator.frequency.setValueAtTime(523, startTime);
    envelope.gain.setValueAtTime(0.1, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
    oscillator.type = 'sine';
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.3);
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