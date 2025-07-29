import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export type CardVariant = 'default' | 'elevated' | 'outline' | 'filled';
export type CardSize = 'sm' | 'md' | 'lg';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  size?: CardSize;
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
  pressable?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  size = 'md',
  onPress,
  style,
  disabled = false,
  pressable = false,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme, variant, size, disabled);

  const isInteractive = onPress || pressable;

  if (isInteractive) {
    return (
      <TouchableOpacity
        style={[styles.card, style]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
};

const createStyles = (
  theme: any,
  variant: CardVariant,
  size: CardSize,
  disabled: boolean
) => {
  // Size configurations
  const sizeConfig = {
    sm: {
      padding: theme.spacing[3],
      borderRadius: theme.borderRadius.md,
    },
    md: {
      padding: theme.spacing[4],
      borderRadius: theme.borderRadius.lg,
    },
    lg: {
      padding: theme.spacing[6],
      borderRadius: theme.borderRadius.xl,
    },
  };

  // Variant configurations
  const variantConfig = {
    default: {
      backgroundColor: theme.colors.background.primary,
      borderColor: theme.colors.border.light,
      borderWidth: 1,
      shadow: theme.shadows.sm,
    },
    elevated: {
      backgroundColor: theme.colors.background.elevated,
      borderColor: 'transparent',
      borderWidth: 0,
      shadow: theme.shadows.lg,
    },
    outline: {
      backgroundColor: 'transparent',
      borderColor: theme.colors.border.medium,
      borderWidth: 1.5,
      shadow: {},
    },
    filled: {
      backgroundColor: theme.colors.background.secondary,
      borderColor: 'transparent',
      borderWidth: 0,
      shadow: {},
    },
  };

  const sizeStyle = sizeConfig[size];
  const variantStyle = variantConfig[variant];

  return StyleSheet.create({
    card: {
      backgroundColor: variantStyle.backgroundColor,
      borderColor: variantStyle.borderColor,
      borderWidth: variantStyle.borderWidth,
      borderRadius: sizeStyle.borderRadius,
      padding: sizeStyle.padding,
      opacity: disabled ? 0.6 : 1,
      ...variantStyle.shadow,
    },
  });
};

export default Card;