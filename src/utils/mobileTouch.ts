// Mobile-specific touch event handlers and utilities
import { GestureResponderEvent, PanResponderGestureState } from 'react-native';

export interface TouchPoint {
  x: number;
  y: number;
  timestamp: number;
}

export interface TouchGesture {
  startPoint: TouchPoint;
  currentPoint: TouchPoint;
  velocity: { x: number; y: number };
  distance: number;
  duration: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export interface MobileTouchOptions {
  preventScrolling?: boolean;
  enableHaptics?: boolean;
  debounceMs?: number;
  longPressDelay?: number;
  doubleTapDelay?: number;
  swipeThreshold?: number;
  velocityThreshold?: number;
}

export class MobileTouchHandler {
  private options: Required<MobileTouchOptions>;
  private touchStart: TouchPoint | null = null;
  private lastTap: number = 0;
  private longPressTimer: NodeJS.Timeout | null = null;
  private isLongPress: boolean = false;
  private touchHistory: TouchPoint[] = [];

  constructor(options: MobileTouchOptions = {}) {
    this.options = {
      preventScrolling: false,
      enableHaptics: true,
      debounceMs: 100,
      longPressDelay: 500,
      doubleTapDelay: 300,
      swipeThreshold: 50,
      velocityThreshold: 0.5,
      ...options,
    };
  }

  // Handle touch start event
  onTouchStart = (event: GestureResponderEvent, callback?: (point: TouchPoint) => void) => {
    const touch = event.nativeEvent;
    const point: TouchPoint = {
      x: touch.pageX,
      y: touch.pageY,
      timestamp: Date.now(),
    };

    this.touchStart = point;
    this.touchHistory = [point];
    this.isLongPress = false;

    // Start long press timer
    this.longPressTimer = setTimeout(() => {
      this.isLongPress = true;
      this.triggerHaptic('medium');
    }, this.options.longPressDelay);

    // Prevent scrolling if enabled
    if (this.options.preventScrolling) {
      event.preventDefault?.();
    }

    callback?.(point);
  };

  // Handle touch move event
  onTouchMove = (event: GestureResponderEvent, callback?: (gesture: TouchGesture) => void) => {
    if (!this.touchStart) return;

    const touch = event.nativeEvent;
    const currentPoint: TouchPoint = {
      x: touch.pageX,
      y: touch.pageY,
      timestamp: Date.now(),
    };

    // Add to touch history for velocity calculation
    this.touchHistory.push(currentPoint);
    if (this.touchHistory.length > 5) {
      this.touchHistory.shift();
    }

    const gesture = this.calculateGesture(this.touchStart, currentPoint);
    
    // Cancel long press if moved too far
    if (gesture.distance > 10 && this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }

    callback?.(gesture);
  };

  // Handle touch end event
  onTouchEnd = (
    event: GestureResponderEvent,
    callbacks: {
      onTap?: () => void;
      onDoubleTap?: () => void;
      onLongPress?: () => void;
      onSwipe?: (direction: string, gesture: TouchGesture) => void;
    } = {}
  ) => {
    if (!this.touchStart) return;

    const touch = event.nativeEvent;
    const endPoint: TouchPoint = {
      x: touch.pageX,
      y: touch.pageY,
      timestamp: Date.now(),
    };

    const gesture = this.calculateGesture(this.touchStart, endPoint);

    // Clear long press timer
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }

    // Handle long press
    if (this.isLongPress) {
      callbacks.onLongPress?.();
      this.reset();
      return;
    }

    // Handle swipe
    if (gesture.distance > this.options.swipeThreshold && gesture.direction) {
      callbacks.onSwipe?.(gesture.direction, gesture);
      this.triggerHaptic('light');
      this.reset();
      return;
    }

    // Handle tap/double tap
    const now = Date.now();
    const timeSinceLastTap = now - this.lastTap;

    if (timeSinceLastTap < this.options.doubleTapDelay && timeSinceLastTap > 0) {
      // Double tap
      callbacks.onDoubleTap?.();
      this.triggerHaptic('heavy');
      this.lastTap = 0;
    } else {
      // Single tap (with delay to check for double tap)
      this.lastTap = now;
      setTimeout(() => {
        if (this.lastTap === now) {
          callbacks.onTap?.();
          this.triggerHaptic('light');
        }
      }, this.options.doubleTapDelay);
    }

    this.reset();
  };

  // Calculate gesture properties
  private calculateGesture(start: TouchPoint, current: TouchPoint): TouchGesture {
    const deltaX = current.x - start.x;
    const deltaY = current.y - start.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const duration = current.timestamp - start.timestamp;

    // Calculate velocity from touch history
    const velocity = this.calculateVelocity();

    // Determine direction
    let direction: TouchGesture['direction'];
    if (distance > this.options.swipeThreshold) {
      const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
      
      if (angle >= -45 && angle <= 45) direction = 'right';
      else if (angle >= 45 && angle <= 135) direction = 'down';
      else if (angle >= 135 || angle <= -135) direction = 'left';
      else if (angle >= -135 && angle <= -45) direction = 'up';
    }

    return {
      startPoint: start,
      currentPoint: current,
      velocity,
      distance,
      duration,
      direction,
    };
  }

  // Calculate velocity from touch history
  private calculateVelocity(): { x: number; y: number } {
    if (this.touchHistory.length < 2) {
      return { x: 0, y: 0 };
    }

    const recent = this.touchHistory.slice(-3);
    const first = recent[0];
    const last = recent[recent.length - 1];

    const deltaX = last.x - first.x;
    const deltaY = last.y - first.y;
    const deltaTime = last.timestamp - first.timestamp;

    if (deltaTime === 0) return { x: 0, y: 0 };

    return {
      x: deltaX / deltaTime,
      y: deltaY / deltaTime,
    };
  }

  // Trigger haptic feedback
  private triggerHaptic(intensity: 'light' | 'medium' | 'heavy') {
    if (!this.options.enableHaptics || !('vibrate' in navigator)) return;

    const patterns = {
      light: 10,
      medium: 25,
      heavy: 50,
    };

    navigator.vibrate(patterns[intensity]);
  }

  // Reset touch state
  private reset() {
    this.touchStart = null;
    this.touchHistory = [];
    this.isLongPress = false;
    
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  // Update options
  updateOptions(newOptions: Partial<MobileTouchOptions>) {
    this.options = { ...this.options, ...newOptions };
  }

  // Get current options
  getOptions(): Required<MobileTouchOptions> {
    return { ...this.options };
  }
}

// Factory function for creating touch handlers
export const createMobileTouchHandler = (options?: MobileTouchOptions) => {
  return new MobileTouchHandler(options);
};

// Utility functions for common mobile touch patterns
export const mobileTouchUtils = {
  // Create a debounced touch handler
  createDebouncedHandler: (handler: () => void, delay: number = 300) => {
    let timeout: NodeJS.Timeout | null = null;
    
    return () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(handler, delay);
    };
  },

  // Create a throttled touch handler
  createThrottledHandler: (handler: () => void, limit: number = 100) => {
    let inThrottle = false;
    
    return () => {
      if (!inThrottle) {
        handler();
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Prevent touch event defaults
  preventDefaults: (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  },

  // Check if device supports touch
  isTouchDevice: () => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  },

  // Get touch point from event
  getTouchPoint: (event: TouchEvent | GestureResponderEvent): TouchPoint | null => {
    let touch;
    
    if ('nativeEvent' in event) {
      touch = event.nativeEvent;
    } else if (event.touches && event.touches.length > 0) {
      touch = event.touches[0];
    } else if (event.changedTouches && event.changedTouches.length > 0) {
      touch = event.changedTouches[0];
    }

    if (!touch) return null;

    return {
      x: touch.pageX || touch.clientX,
      y: touch.pageY || touch.clientY,
      timestamp: Date.now(),
    };
  },

  // Calculate distance between two points
  calculateDistance: (point1: TouchPoint, point2: TouchPoint): number => {
    const deltaX = point2.x - point1.x;
    const deltaY = point2.y - point1.y;
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  },

  // Calculate angle between two points
  calculateAngle: (point1: TouchPoint, point2: TouchPoint): number => {
    const deltaX = point2.x - point1.x;
    const deltaY = point2.y - point1.y;
    return Math.atan2(deltaY, deltaX) * 180 / Math.PI;
  },
};

export default {
  MobileTouchHandler,
  createMobileTouchHandler,
  mobileTouchUtils,
};