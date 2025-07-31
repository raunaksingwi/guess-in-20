import React, { useRef, useCallback, useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Animated,
  StyleSheet,
  ViewStyle,
  TextStyle,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { debounce, throttle } from '../utils/touchUtils';
import { touchAccessibility } from '../utils/accessibilityUtils';

export type TouchFeedbackType = 'light' | 'medium' | 'heavy' | 'none';
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface TouchOptimizedButtonProps {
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
  
  // Touch optimization props
  touchFeedback?: TouchFeedbackType;
  debounceMs?: number;
  preventDoublePress?: boolean;
  hapticFeedback?: boolean;
  longPressEnabled?: boolean;
  onLongPress?: () => void;
  longPressDelay?: number;
  
  // Advanced touch handling
  onPressIn?: () => void;
  onPressOut?: () => void;
  onTouchStart?: (event: GestureResponderEvent) => void;
  onTouchEnd?: (event: GestureResponderEvent) => void;
}

const TouchOptimizedButton: React.FC<TouchOptimizedButtonProps> = ({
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
  
  // Touch optimization props
  touchFeedback = 'medium',
  debounceMs = 300,
  preventDoublePress = true,
  hapticFeedback = true,
  longPressEnabled = false,
  onLongPress,
  longPressDelay = 500,
  
  // Advanced touch handling
  onPressIn,
  onPressOut,
  onTouchStart,
  onTouchEnd,
}) => {
  const { theme } = useTheme();
  const { settings: accessibilitySettings, getAccessibilityProps, announceToScreenReader } = useAccessibility();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const [isPressed, setIsPressed] = useState(false);
  const [lastPressTime, setLastPressTime] = useState(0);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  // Create debounced press handler
  const debouncedPress = useCallback(
    debounce(() => {
      if (!disabled && !loading) {
        onPress();
      }
    }, debounceMs),
    [onPress, disabled, loading, debounceMs]
  );

  // Handle double press prevention
  const handlePress = useCallback(() => {
    const now = Date.now();
    
    if (preventDoublePress && now - lastPressTime < debounceMs) {
      return;
    }
    
    setLastPressTime(now);
    
    // Trigger haptic feedback if enabled and allowed by accessibility settings
    if (hapticFeedback && accessibilitySettings.hapticFeedback && 'vibrate' in navigator) {
      navigator.vibrate(getFeedbackIntensity(touchFeedback));
    }
    
    // Announce button press to screen reader if needed
    if (accessibilitySettings.announceChanges && !loading) {
      announceToScreenReader(`${accessibilityLabel || title} activated`, 'polite');
    }
    
    debouncedPress();
  }, [preventDoublePress, lastPressTime, debounceMs, hapticFeedback, accessibilitySettings.hapticFeedback, accessibilitySettings.announceChanges, touchFeedback, accessibilityLabel, title, loading, announceToScreenReader, debouncedPress]);

  // Get haptic feedback intensity
  const getFeedbackIntensity = (feedback: TouchFeedbackType): number => {
    switch (feedback) {
      case 'light': return 10;
      case 'medium': return 25;
      case 'heavy': return 50;
      default: return 0;
    }
  };

  // Handle press in with animation
  const handlePressIn = useCallback((event: GestureResponderEvent) => {
    if (disabled || loading) return;
    
    setIsPressed(true);
    
    // Start long press timer if enabled
    if (longPressEnabled && onLongPress) {
      longPressTimer.current = setTimeout(() => {
        if (hapticFeedback && 'vibrate' in navigator) {
          navigator.vibrate(50); // Long press feedback
        }
        onLongPress();
      }, longPressDelay);
    }
    
    // Animate press feedback
    const scaleValue = getScaleValue(touchFeedback);
    const opacityValue = getOpacityValue(touchFeedback);
    
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: scaleValue,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.timing(opacityAnim, {
        toValue: opacityValue,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    onPressIn?.();
    onTouchStart?.(event);
  }, [disabled, loading, longPressEnabled, onLongPress, longPressDelay, hapticFeedback, touchFeedback, onPressIn, onTouchStart]);

  // Handle press out with animation
  const handlePressOut = useCallback((event: GestureResponderEvent) => {
    setIsPressed(false);
    
    // Clear long press timer
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    
    // Animate release
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
    
    onPressOut?.();
    onTouchEnd?.(event);
  }, [onPressOut, onTouchEnd]);

  // Get scale value based on feedback type
  const getScaleValue = (feedback: TouchFeedbackType): number => {
    switch (feedback) {
      case 'light': return 0.98;
      case 'medium': return 0.95;
      case 'heavy': return 0.92;
      default: return 1;
    }
  };

  // Get opacity value based on feedback type
  const getOpacityValue = (feedback: TouchFeedbackType): number => {
    switch (feedback) {
      case 'light': return 0.9;
      case 'medium': return 0.8;
      case 'heavy': return 0.7;
      default: return 1;
    }
  };

  const styles = createStyles(theme, variant, size, disabled, fullWidth, isPressed, accessibilitySettings);

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingDots}>
            <Animated.View style={[styles.loadingDot, styles.loadingDot1]} />
            <Animated.View style={[styles.loadingDot, styles.loadingDot2]} />
            <Animated.View style={[styles.loadingDot, styles.loadingDot3]} />
          </View>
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
    <Animated.View 
      style={{ 
        transform: [{ scale: scaleAnim }],
        opacity: opacityAnim,
      }}
    >
      <TouchableOpacity
        style={[styles.button, style]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={1} // We handle opacity with animations
        {...getAccessibilityProps('button', {
          label: accessibilityLabel || title,
          hint: accessibilityHint || `Tap to ${title.toLowerCase()}`,
          state: {
            disabled: disabled || loading,
            busy: loading,
          },
        })}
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
  fullWidth: boolean,
  isPressed: boolean,
  accessibilitySettings: any
) => {
  // Size configurations with accessibility-aware touch targets
  const baseSizeConfig = {
    sm: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      fontSize: theme.typography.fontSizes.sm,
      borderRadius: theme.borderRadius.md,
      iconGap: theme.spacing[2],
      minHeight: 44, // Minimum touch target
      minWidth: 44,
    },
    md: {
      paddingHorizontal: theme.spacing[6],
      paddingVertical: theme.spacing[3],
      fontSize: theme.typography.fontSizes.base,
      borderRadius: theme.borderRadius.lg,
      iconGap: theme.spacing[3],
      minHeight: 44, // Minimum touch target
      minWidth: 44,
    },
    lg: {
      paddingHorizontal: theme.spacing[8],
      paddingVertical: theme.spacing[4],
      fontSize: theme.typography.fontSizes.lg,
      borderRadius: theme.borderRadius.xl,
      iconGap: theme.spacing[3],
      minHeight: 52,
      minWidth: 52,
    },
    xl: {
      paddingHorizontal: theme.spacing[10],
      paddingVertical: theme.spacing[5],
      fontSize: theme.typography.fontSizes.xl,
      borderRadius: theme.borderRadius.xl,
      iconGap: theme.spacing[4],
      minHeight: 60,
      minWidth: 60,
    },
  };

  // Apply accessibility enhancements to size config
  const sizeConfig = Object.fromEntries(
    Object.entries(baseSizeConfig).map(([key, config]) => [
      key,
      {
        ...config,
        minHeight: touchAccessibility.getOptimalTouchTargetSize(config.minHeight, accessibilitySettings),
        minWidth: touchAccessibility.getOptimalTouchTargetSize(config.minWidth, accessibilitySettings),
        paddingHorizontal: touchAccessibility.getOptimalTouchTargetSpacing(config.paddingHorizontal, accessibilitySettings),
        paddingVertical: touchAccessibility.getOptimalTouchTargetSpacing(config.paddingVertical, accessibilitySettings),
        fontSize: accessibilitySettings.largeText ? config.fontSize * 1.25 : config.fontSize,
      }
    ])
  );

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
      minWidth: sizeStyle.minWidth,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: fullWidth ? 'stretch' : 'auto',
      opacity: disabled ? 0.6 : 1,
      ...variantStyle.shadow,
      // Web-specific touch optimizations
      userSelect: 'none',
      WebkitTouchCallout: 'none',
      WebkitTapHighlightColor: 'transparent',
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

export default TouchOptimizedButton;