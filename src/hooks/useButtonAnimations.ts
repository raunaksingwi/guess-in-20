import { useRef, useCallback, useEffect } from 'react';
import { Animated } from 'react-native';
import { createButtonPressAnimation, AnimationPresets } from '../utils/animations';
import { 
  useOptimizedAnimations,
  createOptimizedButtonPress,
  PerformanceMonitor 
} from '../utils/performanceAnimations';

export const useButtonAnimations = () => {
  const scaleValue = useRef(new Animated.Value(1)).current;
  const glowValue = useRef(new Animated.Value(0)).current;
  const { startAnimation, cleanup } = useOptimizedAnimations();

  // Memoized animation functions for better performance
  const animatePress = useCallback(() => {
    const animation = createOptimizedButtonPress(scaleValue);
    startAnimation(animation);
  }, [scaleValue, startAnimation]);

  const animateHover = useCallback((isHovering: boolean) => {
    const animation = Animated.timing(glowValue, {
      toValue: isHovering ? 0.8 : 0, // Reduced intensity for better performance
      duration: AnimationPresets.timing.fast,
      useNativeDriver: true,
    });
    startAnimation(animation);
  }, [glowValue, startAnimation]);

  // Optimized style getters with memoization
  const getButtonStyle = useCallback(() => ({
    transform: [{ scale: scaleValue }],
  }), [scaleValue]);

  const getGlowStyle = useCallback(() => ({
    opacity: glowValue,
  }), [glowValue]);

  // Cleanup animations on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // Performance monitoring
  useEffect(() => {
    PerformanceMonitor.startMonitoring();
    return () => {
      PerformanceMonitor.stopMonitoring();
    };
  }, []);

  return {
    animatePress,
    animateHover,
    getButtonStyle,
    getGlowStyle,
    scaleValue,
    glowValue,
  };
};