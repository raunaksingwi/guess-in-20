// Enhanced accessibility utilities for mobile-first design
import { AccessibilitySettings, ScreenReaderType } from '../contexts/AccessibilityContext';

export interface MobileAccessibilityOptions {
  // Touch target enhancements
  minTouchTarget?: number;
  touchTargetSpacing?: number;
  
  // Screen reader optimizations
  screenReaderOptimized?: boolean;
  announceChanges?: boolean;
  
  // Voice control support
  voiceControlEnabled?: boolean;
  voiceCommands?: string[];
  
  // High contrast support
  highContrastColors?: boolean;
  contrastRatio?: number;
}

export interface AccessibilityAnnouncement {
  message: string;
  priority: 'low' | 'medium' | 'high';
  delay?: number;
  interrupt?: boolean;
}

// Mobile screen reader detection and optimization
export const mobileScreenReader = {
  // Detect specific mobile screen readers
  detectType: (): ScreenReaderType => {
    if (typeof window === 'undefined') return 'none';
    
    const userAgent = window.navigator.userAgent.toLowerCase();
    
    // iOS VoiceOver detection
    if (/iphone|ipad|ipod/.test(userAgent)) {
      // Check for VoiceOver indicators
      const hasVoiceOver = 
        'speechSynthesis' in window ||
        document.documentElement.hasAttribute('data-voiceover') ||
        window.navigator.userAgent.includes('VoiceOver');
      
      return hasVoiceOver ? 'voiceover' : 'none';
    }
    
    // Android TalkBack detection
    if (/android/.test(userAgent)) {
      const hasTalkBack = 
        'speechSynthesis' in window ||
        document.documentElement.hasAttribute('data-talkback') ||
        window.navigator.userAgent.includes('TalkBack');
      
      return hasTalkBack ? 'talkback' : 'none';
    }
    
    return 'none';
  },

  // Check if mobile screen reader is active
  isActive: (): boolean => {
    const type = mobileScreenReader.detectType();
    return type === 'voiceover' || type === 'talkback';
  },

  // Get mobile-specific accessibility properties
  getMobileProps: (element: string, label: string, hint?: string) => {
    const baseProps = {
      accessible: true,
      accessibilityLabel: label,
      accessibilityHint: hint,
    };

    const type = mobileScreenReader.detectType();
    
    if (type === 'voiceover') {
      return {
        ...baseProps,
        // VoiceOver specific optimizations
        accessibilityTraits: element === 'button' ? ['button'] : undefined,
        accessibilityElementsHidden: false,
        accessibilityViewIsModal: false,
      };
    }
    
    if (type === 'talkback') {
      return {
        ...baseProps,
        // TalkBack specific optimizations
        importantForAccessibility: 'yes',
        accessibilityLiveRegion: 'polite',
      };
    }
    
    return baseProps;
  },

  // Optimize content for mobile screen readers
  optimizeContent: (content: string): string => {
    const type = mobileScreenReader.detectType();
    
    if (type === 'none') return content;
    
    // Remove unnecessary punctuation that screen readers might read
    let optimized = content
      .replace(/\.\.\./g, ' pause ')
      .replace(/!/g, ' exclamation ')
      .replace(/\?/g, ' question ')
      .replace(/:/g, ' colon ');
    
    // Add pauses for better comprehension
    if (type === 'voiceover') {
      optimized = optimized.replace(/\./g, '. ');
    }
    
    return optimized.trim();
  },
};

// Voice control utilities for mobile browsers
export const voiceControl = {
  // Check if voice control is supported
  isSupported: (): boolean => {
    if (typeof window === 'undefined') return false;
    
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  },

  // Get voice control capabilities
  getCapabilities: () => {
    if (!voiceControl.isSupported()) {
      return { supported: false, continuous: false, interimResults: false };
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    try {
      const recognition = new SpeechRecognition();
      return {
        supported: true,
        continuous: 'continuous' in recognition,
        interimResults: 'interimResults' in recognition,
        maxAlternatives: 'maxAlternatives' in recognition,
      };
    } catch (error) {
      return { supported: false, continuous: false, interimResults: false };
    }
  },

  // Create voice command patterns for mobile
  createMobileCommands: () => {
    return {
      // Navigation commands
      navigation: [
        'go back',
        'go home',
        'next page',
        'previous page',
        'scroll up',
        'scroll down',
      ],
      
      // Game-specific commands
      game: [
        'ask question',
        'make guess',
        'give up',
        'new game',
        'repeat question',
        'repeat answer',
      ],
      
      // Interface commands
      interface: [
        'toggle audio',
        'increase volume',
        'decrease volume',
        'show help',
        'hide help',
      ],
      
      // Accessibility commands
      accessibility: [
        'high contrast on',
        'high contrast off',
        'large text on',
        'large text off',
        'reduce motion',
        'enable motion',
      ],
    };
  },

  // Process voice commands for mobile context
  processCommand: (command: string, context: 'game' | 'navigation' | 'accessibility' = 'game') => {
    const normalizedCommand = command.toLowerCase().trim();
    const commands = voiceControl.createMobileCommands();
    
    // Check if command matches any pattern
    for (const [category, commandList] of Object.entries(commands)) {
      if (context === 'game' || category === context) {
        const matchedCommand = commandList.find(cmd => 
          normalizedCommand.includes(cmd) || cmd.includes(normalizedCommand)
        );
        
        if (matchedCommand) {
          return {
            category,
            command: matchedCommand,
            confidence: normalizedCommand === matchedCommand ? 1.0 : 0.8,
            action: voiceControl.getActionForCommand(matchedCommand),
          };
        }
      }
    }
    
    return null;
  },

  // Get action for voice command
  getActionForCommand: (command: string) => {
    const actionMap: Record<string, string> = {
      'ask question': 'focus_input',
      'make guess': 'focus_input',
      'give up': 'give_up',
      'new game': 'new_game',
      'go back': 'navigate_back',
      'toggle audio': 'toggle_audio',
      'high contrast on': 'enable_high_contrast',
      'high contrast off': 'disable_high_contrast',
      'large text on': 'enable_large_text',
      'large text off': 'disable_large_text',
    };
    
    return actionMap[command] || 'unknown';
  },
};

// High contrast color utilities
export const highContrast = {
  // Calculate contrast ratio between two colors
  calculateContrastRatio: (color1: string, color2: string): number => {
    const getLuminance = (color: string): number => {
      // Convert hex to RGB
      const hex = color.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16) / 255;
      const g = parseInt(hex.substr(2, 2), 16) / 255;
      const b = parseInt(hex.substr(4, 2), 16) / 255;
      
      // Calculate relative luminance
      const sRGB = [r, g, b].map(c => {
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      
      return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
    };
    
    const lum1 = getLuminance(color1);
    const lum2 = getLuminance(color2);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    
    return (brightest + 0.05) / (darkest + 0.05);
  },

  // Check if colors meet WCAG contrast requirements
  meetsWCAGRequirements: (color1: string, color2: string, level: 'AA' | 'AAA' = 'AA'): boolean => {
    const ratio = highContrast.calculateContrastRatio(color1, color2);
    return level === 'AA' ? ratio >= 4.5 : ratio >= 7;
  },

  // Generate high contrast color palette
  generateHighContrastPalette: (baseTheme: any) => {
    return {
      // High contrast backgrounds
      background: {
        primary: '#000000',
        secondary: '#1a1a1a',
        tertiary: '#2d2d2d',
        elevated: '#1a1a1a',
        overlay: 'rgba(0, 0, 0, 0.95)',
      },
      
      // High contrast text
      text: {
        primary: '#ffffff',
        secondary: '#e0e0e0',
        tertiary: '#b0b0b0',
        inverse: '#000000',
        muted: '#a0a0a0',
      },
      
      // High contrast borders
      border: {
        light: '#404040',
        DEFAULT: '#606060',
        medium: '#808080',
        strong: '#ffffff',
      },
      
      // High contrast interactive elements
      primary: {
        50: '#000033',
        100: '#000066',
        200: '#0000cc',
        500: '#0066ff',
        600: '#0080ff',
        700: '#00aaff',
        900: '#ffffff',
      },
      
      // High contrast semantic colors
      success: {
        50: '#003300',
        100: '#006600',
        200: '#00cc00',
        500: '#00ff00',
        600: '#33ff33',
        700: '#66ff66',
      },
      
      error: {
        25: '#330000',
        50: '#660000',
        100: '#cc0000',
        150: '#ff0000',
        200: '#ff3333',
        300: '#ff6666',
        500: '#ff9999',
        600: '#ffcccc',
        700: '#ffffff',
      },
      
      warning: '#ffff00',
      info: '#00ffff',
    };
  },

  // Apply high contrast mode to element
  applyHighContrastStyles: (element: HTMLElement, theme: any) => {
    if (!element) return;
    
    const highContrastTheme = highContrast.generateHighContrastPalette(theme);
    
    // Apply high contrast CSS custom properties
    element.style.setProperty('--hc-bg-primary', highContrastTheme.background.primary);
    element.style.setProperty('--hc-bg-secondary', highContrastTheme.background.secondary);
    element.style.setProperty('--hc-text-primary', highContrastTheme.text.primary);
    element.style.setProperty('--hc-text-secondary', highContrastTheme.text.secondary);
    element.style.setProperty('--hc-border-default', highContrastTheme.border.DEFAULT);
    element.style.setProperty('--hc-primary-500', highContrastTheme.primary[500]);
    element.style.setProperty('--hc-success-500', highContrastTheme.success[500]);
    element.style.setProperty('--hc-error-500', highContrastTheme.error[500]);
  },
};

// Touch accessibility utilities for mobile
export const touchAccessibility = {
  // Calculate optimal touch target size for mobile
  getOptimalTouchTargetSize: (baseSize: number, settings: AccessibilitySettings): number => {
    let size = baseSize;
    
    // Increase size for accessibility needs
    if (settings.largerTouchTargets) {
      size = Math.max(size * 1.25, 56); // 25% larger, minimum 56px
    }
    
    // Ensure minimum touch target size (44px iOS, 48px Android)
    const minSize = 44;
    return Math.max(size, minSize);
  },

  // Calculate touch target spacing
  getOptimalTouchTargetSpacing: (baseSpacing: number, settings: AccessibilitySettings): number => {
    let spacing = baseSpacing;
    
    if (settings.largerTouchTargets) {
      spacing = Math.max(spacing * 1.5, 12); // 50% more spacing, minimum 12px
    }
    
    return Math.max(spacing, 8); // Minimum 8px spacing
  },

  // Generate touch-optimized styles
  generateTouchOptimizedStyles: (baseStyles: any, settings: AccessibilitySettings) => {
    const touchTargetSize = touchAccessibility.getOptimalTouchTargetSize(44, settings);
    const touchTargetSpacing = touchAccessibility.getOptimalTouchTargetSpacing(8, settings);
    
    return {
      ...baseStyles,
      minHeight: touchTargetSize,
      minWidth: touchTargetSize,
      padding: touchTargetSpacing,
      margin: touchTargetSpacing / 2,
      
      // Enhanced focus indicators for accessibility
      ':focus': {
        ...baseStyles[':focus'],
        outlineWidth: settings.focusRingVisible ? 3 : 0,
        outlineColor: settings.highContrastMode ? '#ffffff' : '#0066ff',
        outlineStyle: 'solid',
        outlineOffset: 2,
      },
    };
  },
};

// Screen reader announcement utilities
export const screenReaderAnnouncements = {
  // Queue for managing announcements
  announcementQueue: [] as AccessibilityAnnouncement[],
  isProcessing: false,

  // Add announcement to queue
  announce: (message: string, priority: 'low' | 'medium' | 'high' = 'medium', options: { delay?: number; interrupt?: boolean } = {}) => {
    const announcement: AccessibilityAnnouncement = {
      message: mobileScreenReader.optimizeContent(message),
      priority,
      delay: options.delay || 0,
      interrupt: options.interrupt || false,
    };

    if (announcement.interrupt) {
      // Clear queue and announce immediately
      screenReaderAnnouncements.announcementQueue = [announcement];
    } else {
      // Add to queue based on priority
      if (priority === 'high') {
        screenReaderAnnouncements.announcementQueue.unshift(announcement);
      } else {
        screenReaderAnnouncements.announcementQueue.push(announcement);
      }
    }

    screenReaderAnnouncements.processQueue();
  },

  // Process announcement queue
  processQueue: async () => {
    if (screenReaderAnnouncements.isProcessing || screenReaderAnnouncements.announcementQueue.length === 0) {
      return;
    }

    screenReaderAnnouncements.isProcessing = true;

    while (screenReaderAnnouncements.announcementQueue.length > 0) {
      const announcement = screenReaderAnnouncements.announcementQueue.shift()!;
      
      if (announcement.delay && announcement.delay > 0) {
        await new Promise(resolve => setTimeout(resolve, announcement.delay));
      }

      screenReaderAnnouncements.speakAnnouncement(announcement);
      
      // Wait between announcements
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    screenReaderAnnouncements.isProcessing = false;
  },

  // Speak announcement using appropriate method
  speakAnnouncement: (announcement: AccessibilityAnnouncement) => {
    // Try live region first (most compatible)
    const liveRegion = document.getElementById('accessibility-live-region');
    if (liveRegion) {
      const priority = announcement.priority === 'high' ? 'assertive' : 'polite';
      liveRegion.setAttribute('aria-live', priority);
      liveRegion.textContent = announcement.message;
      
      // Clear after announcement
      setTimeout(() => {
        liveRegion.textContent = '';
      }, 1000);
      return;
    }

    // Fallback to speech synthesis
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(announcement.message);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      window.speechSynthesis.speak(utterance);
    }
  },

  // Clear all announcements
  clearQueue: () => {
    screenReaderAnnouncements.announcementQueue = [];
    screenReaderAnnouncements.isProcessing = false;
  },
};

// Focus management utilities
export const focusManagement = {
  // Enhanced focus management for mobile
  setFocus: (element: HTMLElement | null, options: { preventScroll?: boolean; announce?: string } = {}) => {
    if (!element) return;

    const { preventScroll = false, announce } = options;
    
    // Set focus
    element.focus({ preventScroll });
    
    // Announce focus change if needed
    if (announce && mobileScreenReader.isActive()) {
      screenReaderAnnouncements.announce(announce, 'medium');
    }
  },

  // Create focus trap for modals
  createFocusTrap: (container: HTMLElement) => {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);
    
    // Set initial focus
    if (firstElement) {
      firstElement.focus();
    }

    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  },

  // Skip to content functionality
  createSkipToContent: () => {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-to-content';
    
    // Style the skip link
    Object.assign(skipLink.style, {
      position: 'absolute',
      top: '-40px',
      left: '6px',
      background: '#000',
      color: '#fff',
      padding: '8px',
      textDecoration: 'none',
      borderRadius: '4px',
      zIndex: '1000',
      transition: 'top 0.3s',
    });

    // Show on focus
    skipLink.addEventListener('focus', () => {
      skipLink.style.top = '6px';
    });

    skipLink.addEventListener('blur', () => {
      skipLink.style.top = '-40px';
    });

    document.body.insertBefore(skipLink, document.body.firstChild);
    
    return skipLink;
  },
};

export default {
  mobileScreenReader,
  voiceControl,
  highContrast,
  touchAccessibility,
  screenReaderAnnouncements,
  focusManagement,
};