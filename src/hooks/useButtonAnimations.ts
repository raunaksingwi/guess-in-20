import { useRef } from 'react';
import { Animated } from 'react-native';
import { createButtonPressAnimation, AnimationPresets } from '../utils/animations';

export const useButtonAnimations = () => {
  const scaleValue = useRef(new Animated.Value(1)).current;
  const glowValue = useRef(new Animated.Value(0)).current;

  const animatePress = () => {
    createButtonPressAnimation(scaleValue).start();
  };

  const animateHover = (isHovering: boolean) => {
    Animated.timing(glowValue, {
      toValue: isHovering ? 1 : 0,
      duration: AnimationPresets.timing.fast,
      useNativeDriver: true,
    }).start();
  };

  const getButtonStyle = () => ({
    transform: [{ scale: scaleValue }],
  });

  const getGlowStyle = () => ({
    opacity: glowValue,
  });

  return {
    animatePress,
    animateHover,
    getButtonStyle,
    getGlowStyle,
    scaleValue,
    glowValue,
  };
};