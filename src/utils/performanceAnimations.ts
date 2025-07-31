import { Animated, Easing } from 'react-native';

// Performance monitoring utilities
export class PerformanceMonitor {
  private static frameCount = 0;
  private static lastTime = 0;
  private static fps = 60;
  private static isMonitoring = false;

  static startMonitoring() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;
    this.lastTime = performance.now();
    this.frameCount = 0;
    this.measureFPS();
  }

  static stopMonitoring() {
    this.isMonitoring = false;
  }

  static getCurrentFPS(): number {
    return this.fps;
  }

  private static measureFPS() {
    if (!this.isMonitoring) return;

    const now = performance.now();
    this.frameCount++;

    if (now - this.lastTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (now - this.lastTime));
      this.frameCount = 0;
      this.lastTime = now;

      // Log performance warnings
      if (this.fps < 50) {
        console.warn(`Low FPS detected: ${this.fps}fps`);
      }
    }

    requestAnimationFrame(() => this.measureFPS());
  }
}

// Optimized animation presets using only transform and opacity
export const OptimizedAnimationPresets = {
  timing: {
    ultraFast: 100,
    fast: 200,
    normal: 300,
    slow: 500,
  },

  easing: {
    easeOut: Easing.out(Easing.cubic),
    easeIn: Easing.in(Easing.cubic),
    easeInOut: Easing.inOut(Easing.cubic),
    spring: Easing.out(Easing.back(1.2)),
  },
};

// High-performance animation factory using only transform and opacity
export const createOptimizedAnimation = (
  animatedValue: Animated.Value,
  toValue: number,
  duration: number = OptimizedAnimationPresets.timing.normal,
  easing: any = OptimizedAnimationPresets.easing.easeOut
) => {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing,
    useNativeDriver: true, // Always use native driver for performance
  });
};

// Optimized fade animation
export const createOptimizedFade = (
  opacityValue: Animated.Value,
  toValue: number,
  duration: number = OptimizedAnimationPresets.timing.normal
) => {
  return createOptimizedAnimation(opacityValue, toValue, duration);
};

// Optimized scale animation using transform
export const createOptimizedScale = (
  scaleValue: Animated.Value,
  toValue: number,
  duration: number = OptimizedAnimationPresets.timing.normal
) => {
  return createOptimizedAnimation(scaleValue, toValue, duration, OptimizedAnimationPresets.easing.spring);
};

// Optimized translate animation using transform
export const createOptimizedTranslate = (
  translateValue: Animated.Value,
  toValue: number,
  duration: number = OptimizedAnimationPresets.timing.normal
) => {
  return createOptimizedAnimation(translateValue, toValue, duration);
};

// High-performance button press animation
export const createOptimizedButtonPress = (scaleValue: Animated.Value) => {
  return Animated.sequence([
    Animated.timing(scaleValue, {
      toValue: 0.95,
      duration: OptimizedAnimationPresets.timing.ultraFast,
      useNativeDriver: true,
    }),
    Animated.timing(scaleValue, {
      toValue: 1,
      duration: OptimizedAnimationPresets.timing.ultraFast,
      easing: OptimizedAnimationPresets.easing.spring,
      useNativeDriver: true,
    }),
  ]);
};

// Memory-efficient pulse animation with automatic cleanup
export const createOptimizedPulse = (
  scaleValue: Animated.Value,
  intensity: number = 1.1,
  duration: number = OptimizedAnimationPresets.timing.slow
) => {
  const animation = Animated.loop(
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: intensity,
        duration,
        easing: OptimizedAnimationPresets.easing.easeInOut,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration,
        easing: OptimizedAnimationPresets.easing.easeInOut,
        useNativeDriver: true,
      }),
    ])
  );

  return {
    start: () => animation.start(),
    stop: () => animation.stop(),
    reset: () => animation.reset(),
  };
};

// Optimized entrance animation using only transform and opacity
export const createOptimizedEntrance = (
  opacityValue: Animated.Value,
  scaleValue: Animated.Value,
  translateYValue: Animated.Value
) => {
  return Animated.parallel([
    createOptimizedFade(opacityValue, 1, OptimizedAnimationPresets.timing.normal),
    createOptimizedScale(scaleValue, 1, OptimizedAnimationPresets.timing.normal),
    createOptimizedTranslate(translateYValue, 0, OptimizedAnimationPresets.timing.normal),
  ]);
};

// Optimized exit animation
export const createOptimizedExit = (
  opacityValue: Animated.Value,
  scaleValue: Animated.Value,
  translateYValue: Animated.Value
) => {
  return Animated.parallel([
    createOptimizedFade(opacityValue, 0, OptimizedAnimationPresets.timing.fast),
    createOptimizedScale(scaleValue, 0.8, OptimizedAnimationPresets.timing.fast),
    createOptimizedTranslate(translateYValue, -20, OptimizedAnimationPresets.timing.fast),
  ]);
};

// Performance-optimized stagger animation
export const createOptimizedStagger = (
  animatedValues: Animated.Value[],
  staggerDelay: number = 50 // Reduced for better performance
) => {
  return Animated.stagger(
    staggerDelay,
    animatedValues.map(value =>
      createOptimizedFade(value, 1, OptimizedAnimationPresets.timing.fast)
    )
  );
};

// Memory-efficient animation value manager
export class AnimationValueManager {
  private values: Map<string, Animated.Value> = new Map();
  private activeAnimations: Set<Animated.CompositeAnimation> = new Set();

  getValue(key: string, initialValue: number = 0): Animated.Value {
    if (!this.values.has(key)) {
      this.values.set(key, new Animated.Value(initialValue));
    }
    return this.values.get(key)!;
  }

  startAnimation(animation: Animated.CompositeAnimation): void {
    this.activeAnimations.add(animation);
    animation.start(() => {
      this.activeAnimations.delete(animation);
    });
  }

  stopAllAnimations(): void {
    this.activeAnimations.forEach(animation => animation.stop());
    this.activeAnimations.clear();
  }

  resetValue(key: string, value: number = 0): void {
    const animatedValue = this.values.get(key);
    if (animatedValue) {
      animatedValue.setValue(value);
    }
  }

  cleanup(): void {
    this.stopAllAnimations();
    this.values.clear();
  }
}

// Hook for optimized animations with automatic cleanup
export const useOptimizedAnimations = (initialValues: Record<string, number> = {}) => {
  const manager = new AnimationValueManager();

  // Initialize values
  Object.entries(initialValues).forEach(([key, value]) => {
    manager.getValue(key, value);
  });

  const getValue = (key: string, initialValue: number = 0) => 
    manager.getValue(key, initialValue);

  const startAnimation = (animation: Animated.CompositeAnimation) => 
    manager.startAnimation(animation);

  const stopAllAnimations = () => manager.stopAllAnimations();

  const resetValue = (key: string, value: number = 0) => 
    manager.resetValue(key, value);

  const cleanup = () => manager.cleanup();

  return {
    getValue,
    startAnimation,
    stopAllAnimations,
    resetValue,
    cleanup,
  };
};

// Performance utilities
export const PerformanceUtils = {
  // Throttle function for performance-critical operations
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle: boolean;
    return function (this: any, ...args: Parameters<T>) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  // Debounce function for user interactions
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: NodeJS.Timeout;
    return function (this: any, ...args: Parameters<T>) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  },

  // Check if device supports high performance animations
  isHighPerformanceDevice: (): boolean => {
    return window.devicePixelRatio <= 2 && 
           navigator.hardwareConcurrency >= 4;
  },

  // Get optimal animation duration based on device performance
  getOptimalDuration: (baseDuration: number): number => {
    const isHighPerf = PerformanceUtils.isHighPerformanceDevice();
    return isHighPerf ? baseDuration : baseDuration * 1.2;
  },
};