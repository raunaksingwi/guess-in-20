import { ViewStyle } from 'react-native';

// Modern component style patterns
export const createModernCard = (theme: any): ViewStyle => ({
  backgroundColor: theme.colors.background.elevated,
  borderRadius: theme.borderRadius.xl,
  borderWidth: 1,
  borderColor: theme.colors.border.light,
  ...theme.shadows.lg,
});

export const createModernButton = (theme: any, variant: 'primary' | 'secondary' = 'primary'): ViewStyle => {
  const baseStyle: ViewStyle = {
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[4],
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  };

  if (variant === 'primary') {
    return {
      ...baseStyle,
      backgroundColor: theme.colors.primary[500],
    };
  }

  return {
    ...baseStyle,
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
    ...theme.shadows.sm,
  };
};

export const createFloatingButton = (theme: any): ViewStyle => ({
  width: 56,
  height: 56,
  borderRadius: 28,
  backgroundColor: theme.colors.primary[500],
  alignItems: 'center',
  justifyContent: 'center',
  ...theme.shadows.xl,
  borderWidth: 0,
});

export const createChip = (theme: any, active: boolean = false): ViewStyle => ({
  paddingHorizontal: theme.spacing[4],
  paddingVertical: theme.spacing[2],
  borderRadius: theme.borderRadius.full,
  backgroundColor: active ? theme.colors.primary[100] : theme.colors.background.secondary,
  borderWidth: 1,
  borderColor: active ? theme.colors.primary[500] : theme.colors.border.light,
  alignItems: 'center',
  justifyContent: 'center',
});

export const createBadge = (theme: any, variant: 'default' | 'success' | 'warning' | 'error' = 'default'): ViewStyle => {
  const colorMap = {
    default: {
      backgroundColor: theme.colors.neutral[100],
      color: theme.colors.text.secondary,
    },
    success: {
      backgroundColor: theme.colors.success[100],
      color: theme.colors.success[700],
    },
    warning: {
      backgroundColor: theme.colors.warning + '20', // Add opacity
      color: theme.colors.warning,
    },
    error: {
      backgroundColor: theme.colors.error[100],
      color: theme.colors.error[700],
    },
  };

  return {
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    borderRadius: theme.borderRadius.sm,
    backgroundColor: colorMap[variant].backgroundColor,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 20,
  };
};