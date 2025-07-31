// Modern Haptic Feedback Utility for Native Mobile Feel
export enum HapticType {
  LIGHT = 'light',
  MEDIUM = 'medium', 
  HEAVY = 'heavy',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  SELECTION = 'selection',
  IMPACT_LIGHT = 'impactLight',
  IMPACT_MEDIUM = 'impactMedium',
  IMPACT_HEAVY = 'impactHeavy',
}

interface HapticFeedbackConfig {
  type: HapticType;
  duration?: number;
  intensity?: number;
}

class HapticFeedbackManager {
  private isSupported: boolean;
  private vibrationAPI: any;

  constructor() {
    this.checkSupport();
  }

  private checkSupport(): void {
    // Check for various haptic APIs
    this.isSupported = !!(
      (window as any).navigator?.vibrate ||
      (window as any).navigator?.webkitVibrate ||
      (window as any).navigator?.mozVibrate ||
      (window as any).navigator?.msVibrate ||
      // iOS haptic feedback (if available in PWA)
      (window as any).navigator?.vibrate
    );

    this.vibrationAPI = 
      (window as any).navigator?.vibrate ||
      (window as any).navigator?.webkitVibrate ||
      (window as any).navigator?.mozVibrate ||
      (window as any).navigator?.msVibrate;
  }

  // Native iOS-style haptic patterns
  private getVibrationPattern(type: HapticType): number | number[] {
    switch (type) {
      case HapticType.LIGHT:
      case HapticType.SELECTION:
        return 10; // Very brief
        
      case HapticType.MEDIUM:
      case HapticType.IMPACT_MEDIUM:
        return 20; // Medium tap
        
      case HapticType.HEAVY:
      case HapticType.IMPACT_HEAVY:
        return 40; // Strong tap
        
      case HapticType.SUCCESS:
        return [10, 50, 10]; // Success pattern
        
      case HapticType.WARNING:
        return [15, 100, 15, 100, 15]; // Warning pattern
        
      case HapticType.ERROR:
        return [50, 100, 50, 100, 50]; // Error pattern
        
      case HapticType.IMPACT_LIGHT:
        return 5; // Very light
        
      default:
        return 15;
    }
  }

  // Main haptic feedback method
  public trigger(config: HapticFeedbackConfig | HapticType): void {
    if (!this.isSupported || !this.vibrationAPI) return;

    const settings = typeof config === 'string' 
      ? { type: config } 
      : config;

    try {
      const pattern = this.getVibrationPattern(settings.type);
      
      // Respect user preferences (reduced motion, etc.)
      if (this.shouldRespectAccessibility()) return;
      
      this.vibrationAPI.call(navigator, pattern);
    } catch (error) {
      console.warn('Haptic feedback failed:', error);
    }
  }

  // Convenience methods for common interactions
  public buttonPress(): void {
    this.trigger(HapticType.LIGHT);
  }

  public buttonLongPress(): void {
    this.trigger(HapticType.MEDIUM);
  }

  public success(): void {
    this.trigger(HapticType.SUCCESS);
  }

  public error(): void {
    this.trigger(HapticType.ERROR);
  }

  public warning(): void {
    this.trigger(HapticType.WARNING);
  }

  public selection(): void {
    this.trigger(HapticType.SELECTION);
  }

  public impact(intensity: 'light' | 'medium' | 'heavy' = 'medium'): void {
    const type = intensity === 'light' 
      ? HapticType.IMPACT_LIGHT
      : intensity === 'heavy'
      ? HapticType.IMPACT_HEAVY
      : HapticType.IMPACT_MEDIUM;
    
    this.trigger(type);
  }

  // Check accessibility preferences
  private shouldRespectAccessibility(): boolean {
    // Check for reduced motion preference
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }

    // Check for user agent that might not support haptics well
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('firefox') && !userAgent.includes('mobile')) {
      return true; // Desktop Firefox doesn't handle vibration well
    }

    return false;
  }

  // Check if haptic feedback is supported
  public isHapticSupported(): boolean {
    return this.isSupported;
  }

  // Utility for gaming feedback
  public gameInteraction(action: 'send' | 'correct' | 'incorrect' | 'giveUp' | 'start'): void {
    switch (action) {
      case 'send':
        this.trigger(HapticType.LIGHT);
        break;
      case 'correct':
        this.trigger(HapticType.SUCCESS);
        break;
      case 'incorrect':
        this.trigger(HapticType.WARNING);
        break;
      case 'giveUp':
        this.trigger(HapticType.ERROR);
        break;
      case 'start':
        this.trigger(HapticType.MEDIUM);
        break;
    }
  }
}

// Export singleton instance
export const hapticFeedback = new HapticFeedbackManager();

// Export React hook for easy use in components
export const useHapticFeedback = () => {
  return {
    trigger: hapticFeedback.trigger.bind(hapticFeedback),
    buttonPress: hapticFeedback.buttonPress.bind(hapticFeedback),
    buttonLongPress: hapticFeedback.buttonLongPress.bind(hapticFeedback),
    success: hapticFeedback.success.bind(hapticFeedback),
    error: hapticFeedback.error.bind(hapticFeedback),
    warning: hapticFeedback.warning.bind(hapticFeedback),
    selection: hapticFeedback.selection.bind(hapticFeedback),
    impact: hapticFeedback.impact.bind(hapticFeedback),
    gameInteraction: hapticFeedback.gameInteraction.bind(hapticFeedback),
    isSupported: hapticFeedback.isHapticSupported(),
  };
};

export default hapticFeedback;