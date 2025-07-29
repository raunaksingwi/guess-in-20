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

// Debounce utility for preventing multiple rapid taps
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
};

// Throttle utility for limiting touch event frequency
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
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