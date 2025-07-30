// Touch interaction utilities for React Native Web
import { ViewStyle } from 'react-native';

// Enhanced touch feedback styles
export const touchableStyles = {
  // Standard button touch feedback
  button: {
    activeOpacity: 0.7,
    style: {
      // Ensure minimum touch target size (44x44 points on iOS, 48x48 on Android)
      minHeight: 44,
      minWidth: 44,
    } as ViewStyle,
  },

  // Small button touch feedback (for icon buttons)
  smallButton: {
    activeOpacity: 0.8,
    style: {
      minHeight: 36,
      minWidth: 36,
    } as ViewStyle,
  },

  // Large button touch feedback
  largeButton: {
    activeOpacity: 0.6,
    style: {
      minHeight: 56,
      minWidth: 120,
    } as ViewStyle,
  },

  // Card/item touch feedback
  card: {
    activeOpacity: 0.9,
    style: {} as ViewStyle,
  },

  // List item touch feedback
  listItem: {
    activeOpacity: 0.8,
    style: {
      minHeight: 48,
    } as ViewStyle,
  },
};

// Touch target size helpers
export const touchTargets = {
  // Minimum recommended touch target sizes
  minimum: {
    width: 44,
    height: 44,
  },

  // Comfortable touch target sizes
  comfortable: {
    width: 48,
    height: 48,
  },

  // Large touch target sizes (for accessibility)
  large: {
    width: 56,
    height: 56,
  },
};

// Gesture detection utilities
export const gestureUtils = {
  // Check if a touch event is a tap (not a drag)
  isTap: (startX: number, startY: number, endX: number, endY: number, threshold: number = 10): boolean => {
    const deltaX = Math.abs(endX - startX);
    const deltaY = Math.abs(endY - startY);
    return deltaX < threshold && deltaY < threshold;
  },

  // Calculate distance between two points
  distance: (x1: number, y1: number, x2: number, y2: number): number => {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  },

  // Check if touch is within bounds
  isWithinBounds: (
    touchX: number,
    touchY: number,
    bounds: { x: number; y: number; width: number; height: number }
  ): boolean => {
    return (
      touchX >= bounds.x &&
      touchX <= bounds.x + bounds.width &&
      touchY >= bounds.y &&
      touchY <= bounds.y + bounds.height
    );
  },
};

// Accessibility helpers for touch interactions
export const accessibilityHelpers = {
  // Standard button accessibility props
  button: (label: string, hint?: string) => ({
    accessible: true,
    accessibilityRole: 'button' as const,
    accessibilityLabel: label,
    accessibilityHint: hint,
  }),

  // Link accessibility props
  link: (label: string, hint?: string) => ({
    accessible: true,
    accessibilityRole: 'link' as const,
    accessibilityLabel: label,
    accessibilityHint: hint,
  }),

  // Text input accessibility props
  textInput: (label: string, hint?: string, value?: string) => ({
    accessible: true,
    accessibilityRole: 'text' as const,
    accessibilityLabel: label,
    accessibilityHint: hint,
    accessibilityValue: value ? { text: value } : undefined,
  }),

  // Image accessibility props
  image: (label: string) => ({
    accessible: true,
    accessibilityRole: 'image' as const,
    accessibilityLabel: label,
  }),
};

// Platform-specific touch configurations
export const platformTouch = {
  // Web-specific touch configurations
  web: {
    // Prevent text selection on touch
    userSelect: 'none' as const,
    // Prevent callout on long press
    webkitTouchCallout: 'none' as const,
    // Prevent tap highlight
    webkitTapHighlightColor: 'transparent',
  },

  // Mobile-specific configurations
  mobile: {
    // Enable hardware acceleration
    shouldRasterizeIOS: true,
    renderToHardwareTextureAndroid: true,
  },
};

// Enhanced debounce utility for preventing multiple rapid taps
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate: boolean = false
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    const callNow = immediate && !timeout;
    
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      timeout = null;
      if (!immediate) func(...args);
    }, wait);
    
    if (callNow) func(...args);
  };
};

// Enhanced throttle utility for limiting touch event frequency
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number,
  options: { leading?: boolean; trailing?: boolean } = {}
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean = false;
  let lastFunc: NodeJS.Timeout | null = null;
  let lastRan: number = 0;
  const { leading = true, trailing = true } = options;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    
    if (!lastRan && !leading) {
      lastRan = now;
    }
    
    if (!inThrottle) {
      if (leading) {
        func(...args);
      }
      lastRan = now;
      inThrottle = true;
      
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    } else if (trailing) {
      if (lastFunc) {
        clearTimeout(lastFunc);
      }
      
      lastFunc = setTimeout(() => {
        if (now - lastRan >= limit) {
          func(...args);
          lastRan = now;
        }
      }, limit - (now - lastRan));
    }
  };
};

// Mobile-specific touch event handlers
export const mobileTouch = {
  // Prevent default touch behaviors
  preventDefaults: (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  },

  // Handle touch start with proper feedback
  handleTouchStart: (callback: () => void, options: { haptic?: boolean; debounce?: number } = {}) => {
    const { haptic = false, debounce: debounceMs = 0 } = options;
    
    const handler = () => {
      if (haptic && 'vibrate' in navigator) {
        navigator.vibrate(10);
      }
      callback();
    };
    
    return debounceMs > 0 ? debounce(handler, debounceMs) : handler;
  },

  // Handle long press with customizable delay
  handleLongPress: (
    callback: () => void, 
    delay: number = 500,
    options: { haptic?: boolean; preventDefault?: boolean } = {}
  ) => {
    const { haptic = true, preventDefault = true } = options;
    let timer: NodeJS.Timeout | null = null;
    let isLongPress = false;

    const start = (event?: Event) => {
      if (preventDefault && event) {
        event.preventDefault();
      }
      
      timer = setTimeout(() => {
        isLongPress = true;
        if (haptic && 'vibrate' in navigator) {
          navigator.vibrate(50);
        }
        callback();
      }, delay);
    };

    const cancel = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      isLongPress = false;
    };

    const isActive = () => isLongPress;

    return { start, cancel, isActive };
  },

  // Double tap detection
  handleDoubleTap: (
    callback: () => void,
    delay: number = 300,
    options: { singleTapCallback?: () => void; haptic?: boolean } = {}
  ) => {
    const { singleTapCallback, haptic = false } = options;
    let lastTap = 0;
    let timer: NodeJS.Timeout | null = null;

    return (event?: Event) => {
      const now = Date.now();
      const timeDiff = now - lastTap;

      if (timeDiff < delay && timeDiff > 0) {
        // Double tap detected
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        
        if (haptic && 'vibrate' in navigator) {
          navigator.vibrate([10, 50, 10]);
        }
        
        callback();
        lastTap = 0;
      } else {
        // Potential single tap
        lastTap = now;
        
        if (singleTapCallback) {
          timer = setTimeout(() => {
            singleTapCallback();
            timer = null;
          }, delay);
        }
      }
    };
  },
};

// Touch feedback intensity management
export const touchFeedback = {
  // Haptic feedback patterns
  patterns: {
    light: 10,
    medium: 25,
    heavy: 50,
    success: [10, 100, 10],
    error: [50, 100, 50, 100, 50],
    warning: [25, 50, 25],
  },

  // Trigger haptic feedback if available
  trigger: (pattern: keyof typeof touchFeedback.patterns | number | number[]) => {
    if (!('vibrate' in navigator)) return;

    const vibrationPattern = typeof pattern === 'string' 
      ? touchFeedback.patterns[pattern] 
      : pattern;

    navigator.vibrate(vibrationPattern);
  },

  // Check if haptic feedback is supported
  isSupported: () => 'vibrate' in navigator,
};

// Touch gesture recognition
export const gestureRecognition = {
  // Swipe detection
  detectSwipe: (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    minDistance: number = 50,
    maxTime: number = 300,
    startTime: number = Date.now()
  ) => {
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const time = Date.now() - startTime;

    if (distance < minDistance || time > maxTime) {
      return null;
    }

    const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
    
    if (angle >= -45 && angle <= 45) return 'right';
    if (angle >= 45 && angle <= 135) return 'down';
    if (angle >= 135 || angle <= -135) return 'left';
    if (angle >= -135 && angle <= -45) return 'up';
    
    return null;
  },

  // Pinch detection (for zoom gestures)
  detectPinch: (
    touch1Start: { x: number; y: number },
    touch2Start: { x: number; y: number },
    touch1End: { x: number; y: number },
    touch2End: { x: number; y: number }
  ) => {
    const startDistance = gestureUtils.distance(
      touch1Start.x, touch1Start.y,
      touch2Start.x, touch2Start.y
    );
    
    const endDistance = gestureUtils.distance(
      touch1End.x, touch1End.y,
      touch2End.x, touch2End.y
    );

    const scale = endDistance / startDistance;
    const isPinchIn = scale < 1;
    const isPinchOut = scale > 1;

    return {
      scale,
      isPinchIn,
      isPinchOut,
      distance: Math.abs(endDistance - startDistance),
    };
  },
};

export default {
  touchableStyles,
  touchTargets,
  gestureUtils,
  accessibilityHelpers,
  platformTouch,
  debounce,
  throttle,
};