// Enhanced press-and-hold gesture utilities for voice input
import React from 'react';
import { GestureResponderEvent } from 'react-native';
import { touchFeedback } from './touchUtils';

export interface PressAndHoldConfig {
  delayMs: number;
  hapticFeedback: boolean;
  hapticPattern: 'light' | 'medium' | 'heavy';
  preventAccidentalTrigger: boolean;
  movementThreshold: number;
  visualFeedback: boolean;
  longPressThreshold: number;
  repeatInterval?: number;
  maxRepeatCount?: number;
}

export interface PressAndHoldState {
  isPressed: boolean;
  isHolding: boolean;
  startTime: number;
  startPosition: { x: number; y: number };
  currentPosition: { x: number; y: number };
  holdDuration: number;
  repeatCount: number;
}

export interface PressAndHoldCallbacks {
  onPressStart?: (state: PressAndHoldState) => void;
  onHoldStart?: (state: PressAndHoldState) => void;
  onHoldProgress?: (state: PressAndHoldState) => void;
  onHoldEnd?: (state: PressAndHoldState) => void;
  onPressCancel?: (state: PressAndHoldState) => void;
  onRepeat?: (state: PressAndHoldState) => void;
}

export class PressAndHoldGestureManager {
  private config: Required<PressAndHoldConfig>;
  private state: PressAndHoldState;
  private callbacks: PressAndHoldCallbacks;
  private holdTimer: NodeJS.Timeout | null = null;
  private progressTimer: NodeJS.Timeout | null = null;
  private repeatTimer: NodeJS.Timeout | null = null;
  private isActive: boolean = false;

  constructor(
    config: Partial<PressAndHoldConfig> = {},
    callbacks: PressAndHoldCallbacks = {}
  ) {
    this.config = {
      delayMs: 500,
      hapticFeedback: true,
      hapticPattern: 'medium',
      preventAccidentalTrigger: true,
      movementThreshold: 10,
      visualFeedback: true,
      longPressThreshold: 1000,
      repeatInterval: undefined,
      maxRepeatCount: undefined,
      ...config,
    };

    this.callbacks = callbacks;
    this.state = this.createInitialState();
  }

  private createInitialState(): PressAndHoldState {
    return {
      isPressed: false,
      isHolding: false,
      startTime: 0,
      startPosition: { x: 0, y: 0 },
      currentPosition: { x: 0, y: 0 },
      holdDuration: 0,
      repeatCount: 0,
    };
  }

  // Handle press start
  onPressIn = (event: GestureResponderEvent) => {
    if (this.isActive) return;

    const touch = event.nativeEvent;
    const now = Date.now();

    this.isActive = true;
    this.state = {
      ...this.createInitialState(),
      isPressed: true,
      startTime: now,
      startPosition: { x: touch.pageX, y: touch.pageY },
      currentPosition: { x: touch.pageX, y: touch.pageY },
    };

    // Trigger immediate haptic feedback for press start
    if (this.config.hapticFeedback) {
      touchFeedback.trigger('light');
    }

    // Start hold timer
    this.holdTimer = setTimeout(() => {
      this.startHolding();
    }, this.config.delayMs);

    // Start progress tracking
    this.startProgressTracking();

    // Notify press start
    this.callbacks.onPressStart?.(this.state);
  };

  // Handle press move (to detect accidental movement)
  onPressMove = (event: GestureResponderEvent) => {
    if (!this.isActive || !this.state.isPressed) return;

    const touch = event.nativeEvent;
    const currentPosition = { x: touch.pageX, y: touch.pageY };
    
    this.state.currentPosition = currentPosition;

    // Check if movement exceeds threshold
    if (this.config.preventAccidentalTrigger) {
      const distance = this.calculateDistance(
        this.state.startPosition,
        currentPosition
      );

      if (distance > this.config.movementThreshold) {
        this.cancelGesture();
        return;
      }
    }

    // Update hold progress if holding
    if (this.state.isHolding) {
      this.updateHoldProgress();
    }
  };

  // Handle press end
  onPressOut = () => {
    if (!this.isActive) return;

    const wasHolding = this.state.isHolding;
    
    this.stopHolding();
    this.cleanup();

    // Notify hold end if was holding
    if (wasHolding) {
      this.callbacks.onHoldEnd?.(this.state);
    }

    this.isActive = false;
  };

  // Start holding state
  private startHolding() {
    if (!this.isActive || this.state.isHolding) return;

    this.state.isHolding = true;
    this.state.holdDuration = 0;

    // Trigger haptic feedback for hold start
    if (this.config.hapticFeedback) {
      touchFeedback.trigger(this.config.hapticPattern);
    }

    // Start repeat timer if configured
    if (this.config.repeatInterval) {
      this.startRepeatTimer();
    }

    // Notify hold start
    this.callbacks.onHoldStart?.(this.state);
  }

  // Stop holding state
  private stopHolding() {
    if (!this.state.isHolding) return;

    this.state.isHolding = false;
    this.cleanup();
  }

  // Cancel gesture due to movement or other reasons
  private cancelGesture() {
    const wasCancelled = this.isActive;
    
    this.cleanup();
    this.isActive = false;

    if (wasCancelled) {
      this.callbacks.onPressCancel?.(this.state);
    }
  }

  // Start progress tracking
  private startProgressTracking() {
    this.progressTimer = setInterval(() => {
      if (!this.isActive) return;

      this.updateHoldProgress();
    }, 16); // ~60fps
  }

  // Update hold progress
  private updateHoldProgress() {
    if (!this.state.isHolding) return;

    const now = Date.now();
    this.state.holdDuration = now - this.state.startTime - this.config.delayMs;

    this.callbacks.onHoldProgress?.(this.state);
  }

  // Start repeat timer
  private startRepeatTimer() {
    if (!this.config.repeatInterval) return;

    this.repeatTimer = setInterval(() => {
      if (!this.state.isHolding) return;

      this.state.repeatCount++;

      // Check max repeat count
      if (
        this.config.maxRepeatCount &&
        this.state.repeatCount >= this.config.maxRepeatCount
      ) {
        this.stopRepeatTimer();
        return;
      }

      // Trigger haptic feedback for repeat
      if (this.config.hapticFeedback) {
        touchFeedback.trigger('light');
      }

      this.callbacks.onRepeat?.(this.state);
    }, this.config.repeatInterval);
  }

  // Stop repeat timer
  private stopRepeatTimer() {
    if (this.repeatTimer) {
      clearInterval(this.repeatTimer);
      this.repeatTimer = null;
    }
  }

  // Calculate distance between two points
  private calculateDistance(
    point1: { x: number; y: number },
    point2: { x: number; y: number }
  ): number {
    const deltaX = point2.x - point1.x;
    const deltaY = point2.y - point1.y;
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  }

  // Cleanup timers and state
  private cleanup() {
    if (this.holdTimer) {
      clearTimeout(this.holdTimer);
      this.holdTimer = null;
    }

    if (this.progressTimer) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }

    this.stopRepeatTimer();
  }

  // Get current state
  getState(): PressAndHoldState {
    return { ...this.state };
  }

  // Check if currently holding
  isHolding(): boolean {
    return this.state.isHolding;
  }

  // Check if currently pressed
  isPressed(): boolean {
    return this.state.isPressed;
  }

  // Get hold progress (0-1)
  getHoldProgress(): number {
    if (!this.state.isHolding) return 0;
    
    const maxDuration = this.config.longPressThreshold;
    return Math.min(this.state.holdDuration / maxDuration, 1);
  }

  // Update configuration
  updateConfig(newConfig: Partial<PressAndHoldConfig>) {
    this.config = { ...this.config, ...newConfig };
  }

  // Update callbacks
  updateCallbacks(newCallbacks: PressAndHoldCallbacks) {
    this.callbacks = { ...this.callbacks, ...newCallbacks };
  }

  // Force cancel (useful for cleanup)
  forceCancel() {
    this.cancelGesture();
  }

  // Destroy manager
  destroy() {
    this.cleanup();
    this.isActive = false;
  }
}

// Hook for using press-and-hold gesture
export const usePressAndHoldGesture = (
  config?: Partial<PressAndHoldConfig>,
  callbacks?: PressAndHoldCallbacks
) => {
  const [manager] = React.useState(() => 
    new PressAndHoldGestureManager(config, callbacks)
  );

  React.useEffect(() => {
    if (callbacks) {
      manager.updateCallbacks(callbacks);
    }
  }, [manager, callbacks]);

  React.useEffect(() => {
    return () => {
      manager.destroy();
    };
  }, [manager]);

  return {
    manager,
    gestureHandlers: {
      onPressIn: manager.onPressIn,
      onPressOut: manager.onPressOut,
      onTouchMove: manager.onPressMove,
    },
    state: manager.getState(),
    isHolding: manager.isHolding(),
    isPressed: manager.isPressed(),
    holdProgress: manager.getHoldProgress(),
  };
};

// Factory function for creating press-and-hold manager
export const createPressAndHoldManager = (
  config?: Partial<PressAndHoldConfig>,
  callbacks?: PressAndHoldCallbacks
) => {
  return new PressAndHoldGestureManager(config, callbacks);
};

// Utility functions for press-and-hold gestures
export const pressAndHoldUtils = {
  // Get optimal delay based on use case
  getOptimalDelay: (useCase: 'voice' | 'menu' | 'action' | 'delete'): number => {
    const delays = {
      voice: 300,     // Quick for voice input
      menu: 500,      // Standard for context menus
      action: 400,    // Medium for actions
      delete: 800,    // Longer for destructive actions
    };
    return delays[useCase];
  },

  // Get optimal haptic pattern based on use case
  getOptimalHapticPattern: (
    useCase: 'voice' | 'menu' | 'action' | 'delete'
  ): 'light' | 'medium' | 'heavy' => {
    const patterns = {
      voice: 'medium' as const,
      menu: 'light' as const,
      action: 'medium' as const,
      delete: 'heavy' as const,
    };
    return patterns[useCase];
  },

  // Create voice input specific configuration
  createVoiceInputConfig: (): Partial<PressAndHoldConfig> => ({
    delayMs: 300,
    hapticFeedback: true,
    hapticPattern: 'medium',
    preventAccidentalTrigger: true,
    movementThreshold: 15,
    visualFeedback: true,
    longPressThreshold: 5000, // 5 seconds max for voice
  }),

  // Create menu specific configuration
  createMenuConfig: (): Partial<PressAndHoldConfig> => ({
    delayMs: 500,
    hapticFeedback: true,
    hapticPattern: 'light',
    preventAccidentalTrigger: true,
    movementThreshold: 10,
    visualFeedback: true,
    longPressThreshold: 2000,
  }),

  // Create delete action specific configuration
  createDeleteConfig: (): Partial<PressAndHoldConfig> => ({
    delayMs: 800,
    hapticFeedback: true,
    hapticPattern: 'heavy',
    preventAccidentalTrigger: true,
    movementThreshold: 8,
    visualFeedback: true,
    longPressThreshold: 3000,
  }),
};

export default {
  PressAndHoldGestureManager,
  createPressAndHoldManager,
  usePressAndHoldGesture,
  pressAndHoldUtils,
};