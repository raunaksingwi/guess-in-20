// Tap-outside-to-dismiss functionality for modals and overlays
import React, { useEffect, useRef, useCallback } from 'react';
import { GestureResponderEvent, View } from 'react-native';

export interface TapOutsideConfig {
  enabled: boolean;
  excludeRefs?: React.RefObject<View>[];
  onTapOutside: () => void;
  preventScrollDismiss?: boolean;
  tapThreshold?: number;
  debounceMs?: number;
}

export interface TapOutsideState {
  isListening: boolean;
  lastTapTime: number;
  tapCount: number;
}

export class TapOutsideDismissManager {
  private config: Required<Omit<TapOutsideConfig, 'excludeRefs' | 'onTapOutside'>> & {
    excludeRefs: React.RefObject<View>[];
    onTapOutside: () => void;
  };
  private state: TapOutsideState;
  private containerRef: React.RefObject<View>;
  private debounceTimer: NodeJS.Timeout | null = null;
  private touchStartPosition: { x: number; y: number } | null = null;

  constructor(
    containerRef: React.RefObject<View>,
    config: TapOutsideConfig
  ) {
    this.containerRef = containerRef;
    this.config = {
      enabled: true,
      excludeRefs: [],
      preventScrollDismiss: true,
      tapThreshold: 10,
      debounceMs: 100,
      ...config,
    };

    this.state = {
      isListening: false,
      lastTapTime: 0,
      tapCount: 0,
    };
  }

  // Start listening for tap outside events
  startListening() {
    if (this.state.isListening || !this.config.enabled) return;

    this.state.isListening = true;
    
    // Add event listeners for web
    if (typeof document !== 'undefined') {
      document.addEventListener('touchstart', this.handleDocumentTouchStart, { passive: false });
      document.addEventListener('touchend', this.handleDocumentTouchEnd, { passive: false });
      document.addEventListener('mousedown', this.handleDocumentMouseDown);
      document.addEventListener('click', this.handleDocumentClick);
    }
  }

  // Stop listening for tap outside events
  stopListening() {
    if (!this.state.isListening) return;

    this.state.isListening = false;
    this.clearDebounceTimer();
    
    // Remove event listeners for web
    if (typeof document !== 'undefined') {
      document.removeEventListener('touchstart', this.handleDocumentTouchStart);
      document.removeEventListener('touchend', this.handleDocumentTouchEnd);
      document.removeEventListener('mousedown', this.handleDocumentMouseDown);
      document.removeEventListener('click', this.handleDocumentClick);
    }
  }

  // Handle document touch start (for mobile)
  private handleDocumentTouchStart = (event: TouchEvent) => {
    if (!this.config.enabled || !this.state.isListening) return;

    const touch = event.touches[0];
    this.touchStartPosition = {
      x: touch.clientX,
      y: touch.clientY,
    };
  };

  // Handle document touch end (for mobile)
  private handleDocumentTouchEnd = (event: TouchEvent) => {
    if (!this.config.enabled || !this.state.isListening) return;

    const touch = event.changedTouches[0];
    const touchEndPosition = {
      x: touch.clientX,
      y: touch.clientY,
    };

    // Check if it's a tap (not a scroll/drag)
    if (this.config.preventScrollDismiss && this.touchStartPosition) {
      const distance = this.calculateDistance(
        this.touchStartPosition,
        touchEndPosition
      );

      if (distance > this.config.tapThreshold) {
        // It's a scroll/drag, not a tap
        this.touchStartPosition = null;
        return;
      }
    }

    this.handleTapOutside(event.target as Element);
    this.touchStartPosition = null;
  };

  // Handle document mouse down (for desktop)
  private handleDocumentMouseDown = (event: MouseEvent) => {
    if (!this.config.enabled || !this.state.isListening) return;
    
    // Store mouse position for click validation
    this.touchStartPosition = {
      x: event.clientX,
      y: event.clientY,
    };
  };

  // Handle document click (for desktop)
  private handleDocumentClick = (event: MouseEvent) => {
    if (!this.config.enabled || !this.state.isListening) return;

    this.handleTapOutside(event.target as Element);
  };

  // Handle tap outside logic
  private handleTapOutside = (target: Element) => {
    // Check if tap is inside container
    if (this.isInsideContainer(target)) return;

    // Check if tap is inside any excluded elements
    if (this.isInsideExcludedElements(target)) return;

    // Debounce the dismiss action
    this.debouncedDismiss();
  };

  // Check if target is inside the container
  private isInsideContainer(target: Element): boolean {
    const container = this.containerRef.current;
    if (!container) return false;

    // For React Native Web, we need to check the DOM element
    const containerElement = container as any;
    const domElement = containerElement._nativeTag 
      ? document.querySelector(`[data-tag="${containerElement._nativeTag}"]`)
      : containerElement;

    if (!domElement) return false;

    return domElement.contains(target);
  }

  // Check if target is inside any excluded elements
  private isInsideExcludedElements(target: Element): boolean {
    return this.config.excludeRefs.some(ref => {
      const element = ref.current;
      if (!element) return false;

      // For React Native Web, we need to check the DOM element
      const elementRef = element as any;
      const domElement = elementRef._nativeTag 
        ? document.querySelector(`[data-tag="${elementRef._nativeTag}"]`)
        : elementRef;

      if (!domElement) return false;

      return domElement.contains(target);
    });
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

  // Debounced dismiss function
  private debouncedDismiss = () => {
    this.clearDebounceTimer();
    
    this.debounceTimer = setTimeout(() => {
      const now = Date.now();
      this.state.lastTapTime = now;
      this.state.tapCount++;
      
      this.config.onTapOutside();
    }, this.config.debounceMs);
  };

  // Clear debounce timer
  private clearDebounceTimer() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  // Update configuration
  updateConfig(newConfig: Partial<TapOutsideConfig>) {
    this.config = { ...this.config, ...newConfig };
  }

  // Get current state
  getState(): TapOutsideState {
    return { ...this.state };
  }

  // Check if currently listening
  isListening(): boolean {
    return this.state.isListening;
  }

  // Destroy manager
  destroy() {
    this.stopListening();
    this.clearDebounceTimer();
  }
}

// Hook for using tap-outside-to-dismiss functionality
export const useTapOutsideToDismiss = (
  config: TapOutsideConfig,
  dependencies: any[] = []
) => {
  const containerRef = useRef<View>(null);
  const [manager] = React.useState(() => 
    new TapOutsideDismissManager(containerRef, config)
  );

  // Update config when dependencies change
  useEffect(() => {
    manager.updateConfig(config);
  }, [manager, ...dependencies]);

  // Start/stop listening based on enabled state
  useEffect(() => {
    if (config.enabled) {
      manager.startListening();
    } else {
      manager.stopListening();
    }

    return () => {
      manager.stopListening();
    };
  }, [manager, config.enabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      manager.destroy();
    };
  }, [manager]);

  return {
    containerRef,
    manager,
    isListening: manager.isListening(),
    state: manager.getState(),
  };
};

// React Native specific tap outside handler
export const useTapOutsideHandler = (
  onTapOutside: () => void,
  enabled: boolean = true,
  excludeRefs: React.RefObject<View>[] = []
) => {
  const containerRef = useRef<View>(null);

  const handleTouchStart = useCallback((event: GestureResponderEvent) => {
    if (!enabled) return;
    
    // Let the event bubble up to check for outside taps
    // This is handled by the parent overlay
  }, [enabled]);

  const overlayTouchHandler = useCallback((event: GestureResponderEvent) => {
    if (!enabled) return;

    // Check if the touch target is the overlay itself (not a child)
    const target = event.target;
    const currentTarget = event.currentTarget;
    
    if (target === currentTarget) {
      onTapOutside();
    }
  }, [enabled, onTapOutside]);

  return {
    containerRef,
    overlayTouchHandler,
    containerTouchHandler: handleTouchStart,
  };
};

// Higher-order component for adding tap-outside-to-dismiss functionality
export const withTapOutsideToDismiss = <P extends object>(
  Component: React.ComponentType<P>,
  config: Omit<TapOutsideConfig, 'onTapOutside'>
) => {
  const WrappedComponent = React.forwardRef<View, P & { onTapOutside: () => void }>((props, ref) => {
    const { onTapOutside, ...componentProps } = props;
    
    const { containerRef } = useTapOutsideToDismiss({
      ...config,
      onTapOutside,
    });

    // Merge refs if needed
    const mergedRef = useCallback((node: View) => {
      if (containerRef.current) {
        (containerRef as any).current = node;
      }
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as any).current = node;
      }
    }, [ref]);

    return React.createElement(Component, {
      ...(componentProps as P),
      ref: mergedRef,
    });
  });

  return WrappedComponent;
};

// Utility functions for tap-outside-to-dismiss
export const tapOutsideUtils = {
  // Create modal-specific configuration
  createModalConfig: (onDismiss: () => void): TapOutsideConfig => ({
    enabled: true,
    onTapOutside: onDismiss,
    preventScrollDismiss: true,
    tapThreshold: 10,
    debounceMs: 100,
  }),

  // Create dropdown-specific configuration
  createDropdownConfig: (
    onDismiss: () => void,
    triggerRef: React.RefObject<View>
  ): TapOutsideConfig => ({
    enabled: true,
    onTapOutside: onDismiss,
    excludeRefs: [triggerRef],
    preventScrollDismiss: false,
    tapThreshold: 5,
    debounceMs: 50,
  }),

  // Create tooltip-specific configuration
  createTooltipConfig: (
    onDismiss: () => void,
    targetRef: React.RefObject<View>
  ): TapOutsideConfig => ({
    enabled: true,
    onTapOutside: onDismiss,
    excludeRefs: [targetRef],
    preventScrollDismiss: false,
    tapThreshold: 15,
    debounceMs: 200,
  }),

  // Check if element is focusable
  isFocusableElement: (element: Element): boolean => {
    const focusableSelectors = [
      'input',
      'textarea',
      'select',
      'button',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]',
    ];

    return focusableSelectors.some(selector => 
      element.matches(selector)
    );
  },

  // Get all focusable elements within a container
  getFocusableElements: (container: Element): Element[] => {
    const focusableSelectors = [
      'input:not([disabled])',
      'textarea:not([disabled])',
      'select:not([disabled])',
      'button:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]',
    ];

    return Array.from(
      container.querySelectorAll(focusableSelectors.join(', '))
    );
  },
};

export default {
  TapOutsideDismissManager,
  useTapOutsideToDismiss,
  useTapOutsideHandler,
  withTapOutsideToDismiss,
  tapOutsideUtils,
};