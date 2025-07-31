import React, { useRef, useEffect, useCallback } from 'react';
import { Animated, ViewStyle } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { 
  useOptimizedAnimations,
  createOptimizedFade,
  OptimizedAnimationPresets 
} from '../utils/performanceAnimations';

interface ThemeTransitionProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

const ThemeTransition: React.FC<ThemeTransitionProps> = ({ children, style }) => {
  const { themeMode } = useTheme();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const { startAnimation, cleanup } = useOptimizedAnimations();

  // Optimized theme transition animation
  const animateThemeChange = useCallback(() => {
    const animation = Animated.sequence([
      createOptimizedFade(fadeAnim, 0.9, OptimizedAnimationPresets.timing.ultraFast),
      createOptimizedFade(fadeAnim, 1, OptimizedAnimationPresets.timing.ultraFast),
    ]);
    
    startAnimation(animation);
  }, [fadeAnim, startAnimation]);

  useEffect(() => {
    animateThemeChange();
  }, [themeMode, animateThemeChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return (
    <Animated.View style={[style, { opacity: fadeAnim }]}>
      {children}
    </Animated.View>
  );
};

export default ThemeTransition;