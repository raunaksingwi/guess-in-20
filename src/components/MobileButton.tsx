import React, { useRef, useCallback, useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Animated,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Dimensions,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { touchableStyles, accessibilityHelpers, touchFeedback } from '../utils/touchUtils';

export type MobileButtonVariant = 
  | 'primary' 
  | 'secondary' 
  | 'outline' 
  | 'ghost' 
  | 'danger' 
  | 'success' 
  | 'warning' 
  | 'info'
  | 'floating'
  | 'chip'
  | 'link';

export type MobileButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type MobileButtonShape = 'rounded' | 'pill' | 'square' | 'circle';
export type TouchFeedbackType = 'light' | 'medium' | 'heavy' | 'none';

interface MobileButtonProps {
  title?: string;
  onPress: () => void;
  variant?: MobileButtonVariant;
  size?: MobileButtonSize;
  shape?: MobileButtonShape;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right' | 'top' | 'bottom';
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  
  // Mobile-specific props
  touchFeedback?: TouchFeedbackType;
  hapticFeedback?: boolean;
  debounceMs?: number;
  preventDoublePress?: boolean;
  longPressEnabled?: boolean;
  onLongPress?: () => void;
  longPressDelay?: number;
  
  // Advanced styling
  gradient?: boolean;
  shadow?: boolean;
  borderWidth?: number;
  
  // Children for custom content
  children?: React.ReactNode;
}

const MobileButton: React.FC<MobileButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  shape = 'rounded',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
  touchFeedback = 'medium',
  hapticFeedback = true,
  debounceMs = 300,
  preventDoublePress = true,
  longPressEnabled = false,
  onLongPress,
  longPressDelay = 500,
  gradient = false,
  shadow = true,
  borderWidth,
  children,
}) => {
  const { theme } = useTheme();
  const { deviceType } = useResponsive();
  const { settings: accessibilitySettings, getAccessibilityProps } = useAccessibility();
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const [isPressed, setIsPressed] = useState(false);
  const [lastPressTime, setLastPressTime] = useState(0);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const styles = createStyles(
    theme, 
    variant, 
    size, 
    shape, 
    deviceType, 
    disabled, 
    fullWidth, 
    gradient, 
    shadow, 
    borderWidth,
    accessibilitySettings
  );

  // Debounced press handler
  const debouncedPress = useCallback(() => {
    if (!disabled && !loading) {
      onPress();
    }
  }, [onPress, disabled, loading]);

  // Handle press with double press prevention
  const handlePress = useCallback(() => {
    const now = Date.now();
    
    if (preventDoublePress && now - lastPressTime < debounceMs) {
      return;
    }
    
    setLastPressTime(now);
    
    // Trigger haptic feedback
    if (hapticFeedback && accessibilitySettings.hapticFeedback && 'vibrate' in navigator) {
      const intensity = getFeedbackIntensity(touchFeedback);
      if (intensity > 0) {
        navigator.vibrate(intensity);
      }
    }
    
    // Trigger touch feedback
    touchFeedback !== 'none' && touchFeedback && touchFeedback.smartTrigger?.(touchFeedback);
    
    setTimeout(debouncedPress, 0);
  }, [
    preventDoublePress, 
    lastPressTime, 
    debounceMs, 
    hapticFeedback, 
    accessibilitySettings.hapticFeedback, 
    touchFeedback, 
    debouncedPress
  ]);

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
  const handlePressIn = useCallback(() => {
    if (disabled || loading) return;
    
    setIsPressed(true);
    
    // Start long press timer if enabled
    if (longPressEnabled && onLongPress) {
      longPressTimer.current = setTimeout(() => {
        if (hapticFeedback && 'vibrate' in navigator) {
          navigator.vibrate(50);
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
  }, [disabled, loading, longPressEnabled, onLongPress, longPressDelay, hapticFeedback, touchFeedback]);

  // Handle press out with animation
  const handlePressOut = useCallback(() => {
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
  }, []);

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

  const renderLoadingIndicator = () => {
    const LoadingDots = () => {
      const dot1Anim = useRef(new Animated.Value(0.3)).current;
      const dot2Anim = useRef(new Animated.Value(0.3)).current;
      const dot3Anim = useRef(new Animated.Value(0.3)).current;

      React.useEffect(() => {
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
                toValue: 0.3,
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

        animations.forEach(anim => anim.start());

        return () => {
          animations.forEach(anim => anim.stop());
        };
      }, []);

      return (
        <View style={styles.loadingDots}>
          <Animated.View style={[styles.loadingDot, { opacity: dot1Anim }]} />
          <Animated.View style={[styles.loadingDot, { opacity: dot2Anim }]} />
          <Animated.View style={[styles.loadingDot, { opacity: dot3Anim }]} />
        </View>
      );
    };

    return <LoadingDots />;
  };

  const renderContent = () => {
    if (children) {
      return children;
    }

    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          {renderLoadingIndicator()}
          {title && variant !== 'floating' && variant !== 'chip' && (
            <Text style={[styles.text, textStyle, styles.loadingText]}>
              Loading...
            </Text>
          )}
        </View>
      );
    }

    // Icon-only button (floating, chip, or no title)
    if (!title && icon) {
      return icon;
    }

    // Text-only button
    if (title && !icon) {
      return <Text style={[styles.text, textStyle]}>{title}</Text>;
    }

    // Button with icon and text
    if (title && icon) {
      const isVertical = iconPosition === 'top' || iconPosition === 'bottom';
      const isReverse = iconPosition === 'right' || iconPosition === 'bottom';
      
      const content = [
        <View key="icon" style={styles.iconContainer}>
          {icon}
        </View>,
        <Text key="text" style={[styles.text, textStyle]}>
          {title}
        </Text>,
      ];

      if (isReverse) {
        content.reverse();
      }

      return (
        <View style={[
          styles.content,
          isVertical && styles.contentVertical,
        ]}>
          {content}
        </View>
      );
    }

    return null;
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
        activeOpacity={1}
        {...getAccessibilityProps('button', {
          label: accessibilityLabel || title || 'Button',
          hint: accessibilityHint || (title ? `Tap to ${title.toLowerCase()}` : 'Tap to activate'),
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
  variant: MobileButtonVariant,
  size: MobileButtonSize,
  shape: MobileButtonShape,
  deviceType: any,
  disabled: boolean,
  fullWidth: boolean,
  gradient: boolean,
  shadow: boolean,
  borderWidth?: number,
  accessibilitySettings?: any
) => {
  const { width: screenWidth } = Dimensions.get('window');

  // Size configurations with mobile-optimized touch targets
  const sizeConfig = {
    xs: {
      paddingHorizontal: theme.spacing[2],
      paddingVertical: theme.spacing[1],
      fontSize: theme.typography.fontSizes.xs,
      iconSize: 12,
      minHeight: 32,
      minWidth: 32,
      gap: theme.spacing[1],
    },
    sm: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      fontSize: theme.typography.fontSizes.sm,
      iconSize: 16,
      minHeight: 40,
      minWidth: 40,
      gap: theme.spacing[2],
    },
    md: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[3],
      fontSize: theme.typography.fontSizes.base,
      iconSize: 20,
      minHeight: 48,
      minWidth: 48,
      gap: theme.spacing[2],
    },
    lg: {
      paddingHorizontal: theme.spacing[6],
      paddingVertical: theme.spacing[4],
      fontSize: theme.typography.fontSizes.lg,
      iconSize: 24,
      minHeight: 56,
      minWidth: 56,
      gap: theme.spacing[3],
    },
    xl: {
      paddingHorizontal: theme.spacing[8],
      paddingVertical: theme.spacing[5],
      fontSize: theme.typography.fontSizes.xl,
      iconSize: 28,
      minHeight: 64,
      minWidth: 64,
      gap: theme.spacing[3],
    },
  };

  // Apply accessibility enhancements
  const config = sizeConfig[size];
  if (accessibilitySettings?.largeText) {
    config.fontSize *= 1.25;
    config.minHeight = Math.max(config.minHeight, 44);
    config.minWidth = Math.max(config.minWidth, 44);
  }

  // Shape configurations
  const getShapeStyles = () => {
    switch (shape) {
      case 'pill':
        return {
          borderRadius: config.minHeight / 2,
        };
      case 'square':
        return {
          borderRadius: theme.borderRadius.sm,
        };
      case 'circle':
        return {
          borderRadius: config.minHeight / 2,
          width: config.minHeight,
          height: config.minHeight,
          paddingHorizontal: 0,
          paddingVertical: 0,
        };
      default: // rounded
        return {
          borderRadius: theme.borderRadius.lg,
        };
    }
  };

  // Variant configurations
  const getVariantStyles = () => {
    const baseVariants = {
      primary: {
        backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.primary[500],
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
      },
      secondary: {
        backgroundColor: disabled ? theme.colors.neutral[100] : theme.colors.neutral[200],
        borderColor: disabled ? theme.colors.neutral[200] : theme.colors.neutral[300],
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.primary,
      },
      outline: {
        backgroundColor: 'transparent',
        borderColor: disabled ? theme.colors.neutral[200] : theme.colors.primary[500],
        textColor: disabled ? theme.colors.text.muted : theme.colors.primary[600],
      },
      ghost: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.primary[600],
      },
      danger: {
        backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.error[500],
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
      },
      success: {
        backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.success[500],
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
      },
      warning: {
        backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.warning[500],
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
      },
      info: {
        backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.info[500],
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
      },
      floating: {
        backgroundColor: disabled ? theme.colors.neutral[300] : theme.colors.primary[500],
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.inverse,
        elevation: disabled ? 0 : 8,
        shadowColor: theme.colors.primary[500],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      chip: {
        backgroundColor: disabled ? theme.colors.neutral[100] : theme.colors.neutral[100],
        borderColor: disabled ? theme.colors.neutral[200] : theme.colors.neutral[300],
        textColor: disabled ? theme.colors.text.muted : theme.colors.text.primary,
      },
      link: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        textColor: disabled ? theme.colors.text.muted : theme.colors.primary[600],
      },
    };

    return baseVariants[variant];
  };

  const variantStyle = getVariantStyles();
  const shapeStyle = getShapeStyles();

  return StyleSheet.create({
    button: {
      backgroundColor: variantStyle.backgroundColor,
      borderColor: variantStyle.borderColor,
      borderWidth: borderWidth ?? (variant === 'outline' || variant === 'secondary' || variant === 'chip' ? 1 : 0),
      paddingHorizontal: shapeStyle.width ? 0 : config.paddingHorizontal,
      paddingVertical: shapeStyle.height ? 0 : config.paddingVertical,
      minHeight: config.minHeight,
      minWidth: config.minWidth,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: fullWidth ? 'stretch' : 'auto',
      opacity: disabled ? 0.6 : 1,
      ...shapeStyle,
      ...(shadow && !disabled && variant !== 'ghost' && variant !== 'link' ? theme.shadows.md : {}),
      // Web-specific optimizations
      userSelect: 'none',
      WebkitTouchCallout: 'none',
      WebkitTapHighlightColor: 'transparent',
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: config.gap,
    },
    contentVertical: {
      flexDirection: 'column',
    },
    iconContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      fontFamily: theme.typography.fontFamily,
      fontSize: config.fontSize,
      fontWeight: variant === 'link' 
        ? theme.typography.fontWeights.normal 
        : theme.typography.fontWeights.semibold,
      color: variantStyle.textColor,
      textAlign: 'center',
      textDecorationLine: variant === 'link' ? 'underline' : 'none',
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: config.gap,
    },
    loadingText: {
      opacity: 0.8,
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
  });
};

export default MobileButton;