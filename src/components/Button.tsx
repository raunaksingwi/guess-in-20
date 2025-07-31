import React, { useRef, useCallback, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Animated,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { accessibilityHelpers } from '../utils/touchUtils';
import { 
  useOptimizedAnimations,
  createOptimizedButtonPress,
  createOptimizedPulse,
  OptimizedAnimationPresets 
} from '../utils/performanceAnimations';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { startAnimation, cleanup } = useOptimizedAnimations();

  // Optimized press animations with better performance
  const handlePressIn = useCallback(() => {
    const animation = Animated.timing(scaleAnim, {
      toValue: 0.96, // Less aggressive for better performance
      duration: OptimizedAnimationPresets.timing.ultraFast,
      useNativeDriver: true,
    });
    startAnimation(animation);
  }, [scaleAnim, startAnimation]);

  const handlePressOut = useCallback(() => {
    const animation = Animated.timing(scaleAnim, {
      toValue: 1,
      duration: OptimizedAnimationPresets.timing.fast,
      easing: OptimizedAnimationPresets.easing.spring,
      useNativeDriver: true,
    });
    startAnimation(animation);
  }, [scaleAnim, startAnimation]);

  // Cleanup animations on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const styles = createStyles(theme, variant, size, disabled, fullWidth);

  // Optimized loading dots with performance-aware animation
  const LoadingDots = useCallback(() => {
    const dot1Anim = useRef(new Animated.Value(0.4)).current;
    const dot2Anim = useRef(new Animated.Value(0.4)).current;
    const dot3Anim = useRef(new Animated.Value(0.4)).current;

    useEffect(() => {
      const createDotAnimation = (dotAnim: Animated.Value, delay: number) => {
        return Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(dotAnim, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(dotAnim, {
              toValue: 0.4,
              duration: 400,
              useNativeDriver: true,
            }),
          ])
        );
      };

      const animations = [
        createDotAnimation(dot1Anim, 0),
        createDotAnimation(dot2Anim, 133),
        createDotAnimation(dot3Anim, 266),
      ];

      animations.forEach(anim => startAnimation(anim));

      return () => {
        animations.forEach(anim => anim.stop());
      };
    }, [dot1Anim, dot2Anim, dot3Anim, startAnimation]);

    return (
      <View style={styles.loadingDots}>
        <Animated.View style={[styles.loadingDot, { opacity: dot1Anim }]} />
        <Animated.View style={[styles.loadingDot, { opacity: dot2Anim }]} />
        <Animated.View style={[styles.loadingDot, { opacity: dot3Anim }]} />
      </View>
    );
  }, [startAnimation, styles.loadingDots, styles.loadingDot]);

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <LoadingDots />
          <Text style={[styles.text, textStyle]}>Loading...</Text>
        </View>
      );
    }

    if (icon && iconPosition === 'left') {
      return (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.text, textStyle]}>{title}</Text>
        </View>
      );
    }

    if (icon && iconPosition === 'right') {
      return (
        <View style={styles.content}>
          <Text style={[styles.text, textStyle]}>{title}</Text>
          {icon}
        </View>
      );
    }

    return <Text style={[styles.text, textStyle]}>{title}</Text>;
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.button, style]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.9}
        {...accessibilityHelpers.button(
          accessibilityLabel || title,
          accessibilityHint || `Tap to ${title.toLowerCase()}`
        )}
      >
        {renderContent()}
      </TouchableOpacity>
    </Animated.View>
  );
};

const createStyles = (
  theme: any,
  variant: ButtonVariant,
  size: ButtonSize,
  disabled: boolean,
  fullWidth: boolean
) => {
  // Size configurations
  const sizeConfig = {
    sm: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      fontSize: theme.typography.fontSizes.sm,
      borderRadius: theme.borderRadius.md,
      iconGap: theme.spacing[2],
      minHeight: 36,
    },
    md: {
      paddingHorizontal: theme.spacing[6],
      paddingVertical: theme.spacing[3],
      fontSize: theme.typography.fontSizes.base,
      borderRadius: theme.borderRadius.lg,
      iconGap: theme.spacing[3],
      minHeight: 44,
    },
    lg: {
      paddingHorizontal: theme.spacing[8],
      paddingVertical: theme.spacing[4],
      fontSize: theme.typography.fontSizes.lg,
      borderRadius: theme.borderRadius.xl,
      iconGap: theme.spacing[3],
      minHeight: 52,
    },
    xl: {
      paddingHorizontal: theme.spacing[10],
      paddingVertical: theme.spacing[5],
      fontSize: theme.typography.fontSizes.xl,
      borderRadius: theme.borderRadius.xl,
      iconGap: theme.spacing[4],
      minHeight: 60,
    },
  };

  // Variant configurations
  const variantConfig = {
    primary: {
      backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.primary[500],
      borderColor: 'transparent',
      borderWidth: 0,
      textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
      shadow: disabled ? {} : theme.shadows.md,
    },
    secondary: {
      backgroundColor: disabled ? theme.colors.neutral[100] : theme.colors.neutral[200],
      borderColor: disabled ? theme.colors.neutral[200] : theme.colors.neutral[300],
      borderWidth: 1,
      textColor: disabled ? theme.colors.text.muted : theme.colors.text.primary,
      shadow: disabled ? {} : theme.shadows.sm,
    },
    outline: {
      backgroundColor: 'transparent',
      borderColor: disabled ? theme.colors.neutral[200] : theme.colors.primary[500],
      borderWidth: 1.5,
      textColor: disabled ? theme.colors.text.muted : theme.colors.primary[600],
      shadow: {},
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 0,
      textColor: disabled ? theme.colors.text.muted : theme.colors.primary[600],
      shadow: {},
    },
    danger: {
      backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.error[500],
      borderColor: 'transparent',
      borderWidth: 0,
      textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
      shadow: disabled ? {} : theme.shadows.md,
    },
  };

  const sizeStyle = sizeConfig[size];
  const variantStyle = variantConfig[variant];

  return StyleSheet.create({
    button: {
      backgroundColor: variantStyle.backgroundColor,
      borderColor: variantStyle.borderColor,
      borderWidth: variantStyle.borderWidth,
      borderRadius: sizeStyle.borderRadius,
      paddingHorizontal: sizeStyle.paddingHorizontal,
      paddingVertical: sizeStyle.paddingVertical,
      minHeight: sizeStyle.minHeight,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: fullWidth ? 'stretch' : 'auto',
      opacity: disabled ? 0.6 : 1,
      ...variantStyle.shadow,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sizeStyle.iconGap,
    },
    text: {
      fontFamily: theme.typography.fontFamily,
      fontSize: sizeStyle.fontSize,
      fontWeight: theme.typography.fontWeights.semibold,
      color: variantStyle.textColor,
      textAlign: 'center',
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sizeStyle.iconGap,
    },
    loadingDots: {
      flexDirection: 'row',
      gap: 3,
    },
    loadingDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: variantStyle.textColor,
    },
    loadingDot1: {
      opacity: 0.4,
    },
    loadingDot2: {
      opacity: 0.6,
    },
    loadingDot3: {
      opacity: 0.8,
    },
  });
};

export default Button;