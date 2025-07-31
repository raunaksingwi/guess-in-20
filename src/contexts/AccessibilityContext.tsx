import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type AccessibilityPreference = 'default' | 'high-contrast' | 'reduced-motion';
export type ScreenReaderType = 'none' | 'voiceover' | 'talkback' | 'nvda' | 'jaws' | 'other';

export interface AccessibilitySettings {
  // Visual accessibility
  highContrastMode: boolean;
  reducedMotion: boolean;
  largeText: boolean;
  
  // Screen reader support
  screenReaderEnabled: boolean;
  screenReaderType: ScreenReaderType;
  announceChanges: boolean;
  
  // Voice control
  voiceControlEnabled: boolean;
  voiceCommandsEnabled: boolean;
  
  // Touch accessibility
  largerTouchTargets: boolean;
  hapticFeedback: boolean;
  
  // Focus management
  focusRingVisible: boolean;
  skipToContentEnabled: boolean;
}

export interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
  toggleScreenReader: () => void;
  announceToScreenReader: (message: string, priority?: 'polite' | 'assertive') => void;
  isScreenReaderActive: () => boolean;
  isMobileScreenReader: () => boolean;
  getAccessibilityProps: (element: string, options?: AccessibilityPropsOptions) => any;
}

interface AccessibilityPropsOptions {
  label?: string;
  hint?: string;
  role?: string;
  state?: Record<string, any>;
  value?: string | number;
  expanded?: boolean;
  selected?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  labelledBy?: string;
  live?: 'off' | 'polite' | 'assertive';
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

interface AccessibilityProviderProps {
  children: ReactNode;
}

// Detect system accessibility preferences
const detectSystemPreferences = (): Partial<AccessibilitySettings> => {
  if (typeof window === 'undefined') return {};

  const preferences: Partial<AccessibilitySettings> = {};

  // Detect high contrast preference
  if (window.matchMedia) {
    try {
      preferences.highContrastMode = window.matchMedia('(prefers-contrast: high)').matches;
    } catch (e) {
      // Fallback for browsers that don't support prefers-contrast
      preferences.highContrastMode = false;
    }

    // Detect reduced motion preference
    try {
      preferences.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      preferences.reducedMotion = false;
    }
  }

  return preferences;
};

// Detect screen reader presence
const detectScreenReader = (): { enabled: boolean; type: ScreenReaderType } => {
  if (typeof window === 'undefined') return { enabled: false, type: 'none' };

  const userAgent = window.navigator.userAgent.toLowerCase();
  
  // Check for mobile screen readers
  if (/iphone|ipad|ipod/.test(userAgent)) {
    // VoiceOver detection (iOS)
    const hasVoiceOver = 'speechSynthesis' in window && window.speechSynthesis.getVoices().length > 0;
    return { enabled: hasVoiceOver, type: hasVoiceOver ? 'voiceover' : 'none' };
  }
  
  if (/android/.test(userAgent)) {
    // TalkBack detection (Android)
    const hasTalkBack = 'speechSynthesis' in window;
    return { enabled: hasTalkBack, type: hasTalkBack ? 'talkback' : 'none' };
  }

  // Desktop screen reader detection
  if (typeof document !== 'undefined') {
    // Check for NVDA, JAWS, or other screen readers
    const hasScreenReader = document.documentElement.hasAttribute('data-whatinput') ||
                           document.documentElement.hasAttribute('data-whatintent') ||
                           window.navigator.userAgent.includes('NVDA') ||
                           window.navigator.userAgent.includes('JAWS');
    
    return { enabled: hasScreenReader, type: hasScreenReader ? 'other' : 'none' };
  }

  return { enabled: false, type: 'none' };
};

// Detect voice control capabilities
const detectVoiceControl = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  // Check for Web Speech API support
  const hasSpeechRecognition = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  
  // Check for mobile voice control features
  const userAgent = window.navigator.userAgent.toLowerCase();
  const isMobile = /iphone|ipad|ipod|android/.test(userAgent);
  
  return hasSpeechRecognition && isMobile;
};

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const systemPrefs = detectSystemPreferences();
    const screenReader = detectScreenReader();
    const voiceControl = detectVoiceControl();

    return {
      // Visual accessibility
      highContrastMode: systemPrefs.highContrastMode || false,
      reducedMotion: systemPrefs.reducedMotion || false,
      largeText: false,
      
      // Screen reader support
      screenReaderEnabled: screenReader.enabled,
      screenReaderType: screenReader.type,
      announceChanges: screenReader.enabled,
      
      // Voice control
      voiceControlEnabled: voiceControl,
      voiceCommandsEnabled: voiceControl,
      
      // Touch accessibility
      largerTouchTargets: false,
      hapticFeedback: true,
      
      // Focus management
      focusRingVisible: true,
      skipToContentEnabled: true,
    };
  });

  // Live region for screen reader announcements
  const [liveRegion, setLiveRegion] = useState<HTMLElement | null>(null);

  // Initialize live region for screen reader announcements
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const region = document.createElement('div');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    region.setAttribute('id', 'accessibility-live-region');
    region.style.position = 'absolute';
    region.style.left = '-10000px';
    region.style.width = '1px';
    region.style.height = '1px';
    region.style.overflow = 'hidden';
    
    document.body.appendChild(region);
    setLiveRegion(region);

    return () => {
      if (region.parentNode) {
        region.parentNode.removeChild(region);
      }
    };
  }, []);

  // Listen for system preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const handleContrastChange = (e: MediaQueryListEvent) => {
      setSettings(prev => ({ ...prev, highContrastMode: e.matches }));
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setSettings(prev => ({ ...prev, reducedMotion: e.matches }));
    };

    let contrastQuery: MediaQueryList | null = null;
    let motionQuery: MediaQueryList | null = null;

    try {
      contrastQuery = window.matchMedia('(prefers-contrast: high)');
      contrastQuery.addEventListener('change', handleContrastChange);
    } catch (e) {
      // Browser doesn't support prefers-contrast
    }

    try {
      motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      motionQuery.addEventListener('change', handleMotionChange);
    } catch (e) {
      // Browser doesn't support prefers-reduced-motion
    }

    return () => {
      if (contrastQuery) {
        contrastQuery.removeEventListener('change', handleContrastChange);
      }
      if (motionQuery) {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
    };
  }, []);

  // Apply accessibility settings to document
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    
    // Apply high contrast mode
    if (settings.highContrastMode) {
      root.setAttribute('data-high-contrast', 'true');
      root.style.setProperty('--accessibility-high-contrast', '1');
    } else {
      root.removeAttribute('data-high-contrast');
      root.style.removeProperty('--accessibility-high-contrast');
    }

    // Apply reduced motion
    if (settings.reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true');
      root.style.setProperty('--accessibility-reduced-motion', '1');
    } else {
      root.removeAttribute('data-reduced-motion');
      root.style.removeProperty('--accessibility-reduced-motion');
    }

    // Apply large text
    if (settings.largeText) {
      root.setAttribute('data-large-text', 'true');
      root.style.setProperty('--accessibility-large-text', '1');
    } else {
      root.removeAttribute('data-large-text');
      root.style.removeProperty('--accessibility-large-text');
    }

    // Apply larger touch targets
    if (settings.largerTouchTargets) {
      root.setAttribute('data-large-touch-targets', 'true');
      root.style.setProperty('--accessibility-large-touch-targets', '1');
    } else {
      root.removeAttribute('data-large-touch-targets');
      root.style.removeProperty('--accessibility-large-touch-targets');
    }

    // Apply focus ring visibility
    if (settings.focusRingVisible) {
      root.setAttribute('data-focus-visible', 'true');
    } else {
      root.removeAttribute('data-focus-visible');
    }
  }, [settings]);

  const updateSettings = (newSettings: Partial<AccessibilitySettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const toggleHighContrast = () => {
    setSettings(prev => ({ ...prev, highContrastMode: !prev.highContrastMode }));
  };

  const toggleReducedMotion = () => {
    setSettings(prev => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  };

  const toggleScreenReader = () => {
    setSettings(prev => ({ ...prev, screenReaderEnabled: !prev.screenReaderEnabled }));
  };

  const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (!settings.screenReaderEnabled || !settings.announceChanges || !liveRegion) return;

    liveRegion.setAttribute('aria-live', priority);
    liveRegion.textContent = message;

    // Clear the message after a short delay to allow for repeated announcements
    setTimeout(() => {
      if (liveRegion) {
        liveRegion.textContent = '';
      }
    }, 1000);
  };

  const isScreenReaderActive = (): boolean => {
    return settings.screenReaderEnabled && settings.screenReaderType !== 'none';
  };

  const isMobileScreenReader = (): boolean => {
    return isScreenReaderActive() && 
           (settings.screenReaderType === 'voiceover' || settings.screenReaderType === 'talkback');
  };

  const getAccessibilityProps = (element: string, options: AccessibilityPropsOptions = {}) => {
    const {
      label,
      hint,
      role,
      state = {},
      value,
      expanded,
      selected,
      disabled,
      required,
      invalid,
      describedBy,
      labelledBy,
      live,
    } = options;

    const props: any = {
      accessible: true,
    };

    // Set accessibility role
    if (role) {
      props.accessibilityRole = role;
    } else {
      // Default roles based on element type
      switch (element) {
        case 'button':
          props.accessibilityRole = 'button';
          break;
        case 'link':
          props.accessibilityRole = 'link';
          break;
        case 'text':
        case 'input':
          props.accessibilityRole = 'text';
          break;
        case 'image':
          props.accessibilityRole = 'image';
          break;
        case 'heading':
          props.accessibilityRole = 'header';
          break;
        default:
          props.accessibilityRole = 'text';
      }
    }

    // Set accessibility label
    if (label) {
      props.accessibilityLabel = label;
    }

    // Set accessibility hint
    if (hint) {
      props.accessibilityHint = hint;
    }

    // Set accessibility state
    const accessibilityState: any = { ...state };
    
    if (expanded !== undefined) accessibilityState.expanded = expanded;
    if (selected !== undefined) accessibilityState.selected = selected;
    if (disabled !== undefined) accessibilityState.disabled = disabled;
    if (required !== undefined) accessibilityState.required = required;
    if (invalid !== undefined) accessibilityState.invalid = invalid;

    if (Object.keys(accessibilityState).length > 0) {
      props.accessibilityState = accessibilityState;
    }

    // Set accessibility value
    if (value !== undefined) {
      props.accessibilityValue = typeof value === 'string' ? { text: value } : { now: value };
    }

    // Set ARIA relationships (for web)
    if (describedBy) {
      props['aria-describedby'] = describedBy;
    }
    if (labelledBy) {
      props['aria-labelledby'] = labelledBy;
    }
    if (live) {
      props['aria-live'] = live;
    }

    // Enhanced mobile screen reader support
    if (isMobileScreenReader()) {
      // Add additional traits for mobile screen readers
      props.accessibilityTraits = [];
      
      if (element === 'button') {
        props.accessibilityTraits.push('button');
      }
      if (disabled) {
        props.accessibilityTraits.push('disabled');
      }
      if (selected) {
        props.accessibilityTraits.push('selected');
      }
    }

    return props;
  };

  const contextValue: AccessibilityContextValue = {
    settings,
    updateSettings,
    toggleHighContrast,
    toggleReducedMotion,
    toggleScreenReader,
    announceToScreenReader,
    isScreenReaderActive,
    isMobileScreenReader,
    getAccessibilityProps,
  };

  return (
    <AccessibilityContext.Provider value={contextValue}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextValue => {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

export default AccessibilityContext;