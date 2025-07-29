import { Animated, Easing } from 'react-native';

// Animation presets and utilities
export const AnimationPresets = {
  // Timing presets
  timing: {
    fast: 200,
    normal: 300,
    slow: 500,
    verySlow: 800,
  },

  // Easing presets
  easing: {
    easeOut: Easing.out(Easing.cubic),
    easeIn: Easing.in(Easing.cubic),
    easeInOut: Easing.inOut(Easing.cubic),
    bounce: Easing.out(Easing.back(1.2)),
    elastic: Easing.out(Easing.elastic(1)),
    spring: Easing.out(Easing.back(1.5)),
  },

  // Common animation configurations
  fadeIn: {
    duration: 300,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  },

  fadeOut: {
    duration: 200,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: true,
  },

  scaleIn: {
    duration: 300,
    easing: Easing.out(Easing.back(1.2)),
    useNativeDriver: true,
  },

  slideUp: {
    duration: 400,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  },

  slideDown: {
    duration: 300,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: true,
  },

  bounce: {
    duration: 600,
    easing: Easing.out(Easing.back(1.5)),
    useNativeDriver: true,
  },
};

// Animation factory functions
export const createFadeAnimation = (
  animatedValue: Animated.Value,
  toValue: number,
  duration: number = AnimationPresets.timing.normal,
  easing: any = AnimationPresets.easing.easeOut
) => {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing,
    useNativeDriver: true,
  });
};

export const createScaleAnimation = (
  animatedValue: Animated.Value,
  toValue: number,
  duration: number = AnimationPresets.timing.normal,
  easing: any = AnimationPresets.easing.bounce
) => {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing,
    useNativeDriver: true,
  });
};

export const createSlideAnimation = (
  animatedValue: Animated.Value,
  toValue: number,
  duration: number = AnimationPresets.timing.normal,
  easing: any = AnimationPresets.easing.easeOut
) => {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing,
    useNativeDriver: true,
  });
};

// Complex animation sequences
export const createEntranceAnimation = (
  fadeValue: Animated.Value,
  scaleValue: Animated.Value,
  slideValue: Animated.Value
) => {
  return Animated.parallel([
    createFadeAnimation(fadeValue, 1, AnimationPresets.timing.slow),
    createScaleAnimation(scaleValue, 1, AnimationPresets.timing.slow),
    createSlideAnimation(slideValue, 0, AnimationPresets.timing.slow),
  ]);
};

export const createExitAnimation = (
  fadeValue: Animated.Value,
  scaleValue: Animated.Value,
  slideValue: Animated.Value
) => {
  return Animated.parallel([
    createFadeAnimation(fadeValue, 0, AnimationPresets.timing.fast, AnimationPresets.easing.easeIn),
    createScaleAnimation(scaleValue, 0.8, AnimationPresets.timing.fast, AnimationPresets.easing.easeIn),
    createSlideAnimation(slideValue, -50, AnimationPresets.timing.fast, AnimationPresets.easing.easeIn),
  ]);
};

// Button press animation
export const createButtonPressAnimation = (scaleValue: Animated.Value) => {
  return Animated.sequence([
    Animated.timing(scaleValue, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }),
    Animated.timing(scaleValue, {
      toValue: 1,
      duration: 100,
      easing: AnimationPresets.easing.bounce,
      useNativeDriver: true,
    }),
  ]);
};

// Pulse animation for loading states
export const createPulseAnimation = (scaleValue: Animated.Value, intensity: number = 1.2) => {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: intensity,
        duration: 600,
        easing: AnimationPresets.easing.easeInOut,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 600,
        easing: AnimationPresets.easing.easeInOut,
        useNativeDriver: true,
      }),
    ])
  );
};

// Progress bar animation
export const createProgressAnimation = (
  progressValue: Animated.Value,
  toValue: number,
  duration: number = AnimationPresets.timing.slow
) => {
  return Animated.timing(progressValue, {
    toValue,
    duration,
    easing: AnimationPresets.easing.easeOut,
    useNativeDriver: false, // Progress animations need layout animations
  });
};

// Stagger animation for lists
export const createStaggerAnimation = (
  animatedValues: Animated.Value[],
  staggerDelay: number = 100
) => {
  return Animated.stagger(
    staggerDelay,
    animatedValues.map(value =>
      createFadeAnimation(value, 1, AnimationPresets.timing.normal)
    )
  );
};

// Shake animation for errors
export const createShakeAnimation = (translateValue: Animated.Value) => {
  return Animated.sequence([
    Animated.timing(translateValue, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(translateValue, { toValue: -10, duration: 50, useNativeDriver: true }),
    Animated.timing(translateValue, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(translateValue, { toValue: -10, duration: 50, useNativeDriver: true }),
    Animated.timing(translateValue, { toValue: 0, duration: 50, useNativeDriver: true }),
  ]);
};

// Loading dots animation
export const createLoadingDotsAnimation = (
  dot1: Animated.Value,
  dot2: Animated.Value,
  dot3: Animated.Value
) => {
  const animateDot = (dot: Animated.Value, delay: number) => {
    return Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(dot, {
          toValue: 1,
          duration: 400,
          easing: AnimationPresets.easing.easeInOut,
          useNativeDriver: true,
        }),
        Animated.timing(dot, {
          toValue: 0.3,
          duration: 400,
          easing: AnimationPresets.easing.easeInOut,
          useNativeDriver: true,
        }),
      ])
    );
  };

  return Animated.parallel([
    animateDot(dot1, 0),
    animateDot(dot2, 200),
    animateDot(dot3, 400),
  ]);
};

// Screen transition animations
export const ScreenTransitions = {
  slideLeft: (translateValue: Animated.Value) => ({
    enter: createSlideAnimation(translateValue, 0, AnimationPresets.timing.normal),
    exit: createSlideAnimation(translateValue, -100, AnimationPresets.timing.fast),
  }),

  slideRight: (translateValue: Animated.Value) => ({
    enter: createSlideAnimation(translateValue, 0, AnimationPresets.timing.normal),
    exit: createSlideAnimation(translateValue, 100, AnimationPresets.timing.fast),
  }),

  fadeScale: (fadeValue: Animated.Value, scaleValue: Animated.Value) => ({
    enter: Animated.parallel([
      createFadeAnimation(fadeValue, 1),
      createScaleAnimation(scaleValue, 1),
    ]),
    exit: Animated.parallel([
      createFadeAnimation(fadeValue, 0, AnimationPresets.timing.fast),
      createScaleAnimation(scaleValue, 0.8, AnimationPresets.timing.fast),
    ]),
  }),
};

// Hook for managing multiple animation values
export const useAnimationValues = (initialValues: { [key: string]: number }) => {
  const values: { [key: string]: Animated.Value } = {};

  Object.keys(initialValues).forEach(key => {
    values[key] = new Animated.Value(initialValues[key]);
  });

  return values;
};