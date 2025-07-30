import { ViewStyle, TextStyle, Dimensions } from 'react-native';
import { theme } from '../styles/theme';
import { responsive, breakpoints, deviceType } from './responsive';

// Mobile-first breakpoints optimized for touch devices
export const mobileBreakpoints = {
  xs: 0,     // Small phones (iPhone SE)
  sm: 375,   // Standard phones (iPhone 12)
  md: 414,   // Large phones (iPhone Pro Max)
  lg: 768,   // Tablets
  xl: 1024,  // Desktop
} as const;

export type MobileBreakpoint = keyof typeof mobileBreakpoints;

// Touch target standards for mobile accessibility
export const touchTargets = {
  minimum: 44, // Apple/Google minimum touch target size
  comfortable: 48, // More comfortable touch target
  large: 56, // Large touch targets for primary actions
  spacing: 8, // Minimum spacing between touch targets
} as const;

// Mobile-first responsive utilities
export class MobileLayoutUtils {
  // Get current mobile breakpoint
  static getCurrentMobileBreakpoint(): MobileBreakpoint {
    const { width } = Dimensions.get('window');
    
    if (width >= mobileBreakpoints.xl) return 'xl';
    if (width >= mobileBreakpoints.lg) return 'lg';
    if (width >= mobileBreakpoints.md) return 'md';
    if (width >= mobileBreakpoints.sm) return 'sm';
    return 'xs';
  }

  // Check if current screen is mobile-sized
  static isMobileSize(): boolean {
    const { width } = Dimensions.get('window');
    return width < mobileBreakpoints.lg;
  }

  // Get mobile-optimized spacing based on screen size
  static getMobileSpacing(size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'): number {
    const currentBreakpoint = this.getCurrentMobileBreakpoint();
    
    const spacingMap = {
      xs: {
        xs: theme.spacing[1], // 4px
        sm: theme.spacing[2], // 8px
        md: theme.spacing[3], // 12px
        lg: theme.spacing[4], // 16px
        xl: theme.spacing[6], // 24px
      },
      sm: {
        xs: theme.spacing[1], // 4px
        sm: theme.spacing[2], // 8px
        md: theme.spacing[4], // 16px
        lg: theme.spacing[5], // 20px
        xl: theme.spacing[6], // 24px
      },
      md: {
        xs: theme.spacing[2], // 8px
        sm: theme.spacing[3], // 12px
        md: theme.spacing[4], // 16px
        lg: theme.spacing[6], // 24px
        xl: theme.spacing[8], // 32px
      },
      lg: {
        xs: theme.spacing[2], // 8px
        sm: theme.spacing[4], // 16px
        md: theme.spacing[6], // 24px
        lg: theme.spacing[8], // 32px
        xl: theme.spacing[10], // 40px
      },
      xl: {
        xs: theme.spacing[3], // 12px
        sm: theme.spacing[4], // 16px
        md: theme.spacing[6], // 24px
        lg: theme.spacing[8], // 32px
        xl: theme.spacing[12], // 48px
      },
    };

    return spacingMap[currentBreakpoint][size];
  }

  // Get mobile-optimized font size
  static getMobileFontSize(size: 'xs' | 'sm' | 'base' | 'lg' | 'xl'): number {
    const currentBreakpoint = this.getCurrentMobileBreakpoint();
    
    const fontSizeMap = {
      xs: {
        xs: 11,
        sm: 13,
        base: 15,
        lg: 18,
        xl: 22,
      },
      sm: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 20,
        xl: 24,
      },
      md: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 20,
        xl: 26,
      },
      lg: {
        xs: 13,
        sm: 15,
        base: 17,
        lg: 22,
        xl: 28,
      },
      xl: {
        xs: 14,
        sm: 16,
        base: 18,
        lg: 24,
        xl: 32,
      },
    };

    return fontSizeMap[currentBreakpoint][size];
  }

  // Create touch-optimized button style
  static createTouchButton(size: 'small' | 'medium' | 'large' = 'medium'): ViewStyle {
    const sizeMap = {
      small: {
        minHeight: touchTargets.minimum,
        minWidth: touchTargets.minimum,
        paddingHorizontal: this.getMobileSpacing('sm'),
        paddingVertical: this.getMobileSpacing('xs'),
      },
      medium: {
        minHeight: touchTargets.comfortable,
        minWidth: touchTargets.comfortable,
        paddingHorizontal: this.getMobileSpacing('md'),
        paddingVertical: this.getMobileSpacing('sm'),
      },
      large: {
        minHeight: touchTargets.large,
        minWidth: touchTargets.large,
        paddingHorizontal: this.getMobileSpacing('lg'),
        paddingVertical: this.getMobileSpacing('md'),
      },
    };

    return {
      ...sizeMap[size],
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.borderRadius.md,
    };
  }

  // Create mobile-optimized input style
  static createMobileInput(): ViewStyle {
    return {
      minHeight: touchTargets.comfortable,
      paddingHorizontal: this.getMobileSpacing('md'),
      paddingVertical: this.getMobileSpacing('sm'),
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: theme.colors.border.DEFAULT,
      backgroundColor: theme.colors.background.primary,
    };
  }

  // Create responsive grid layout
  static createMobileGrid(columns: number, gap?: number): ViewStyle {
    const spacing = gap || this.getMobileSpacing('sm');
    const { width } = Dimensions.get('window');
    const availableWidth = width - (theme.spacing[4] * 2); // Account for container padding
    const itemWidth = (availableWidth - (spacing * (columns - 1))) / columns;

    return {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing,
      width: itemWidth,
    };
  }

  // Create keyboard-aware layout adjustments
  static createKeyboardAwareLayout(keyboardHeight: number, isVisible: boolean): ViewStyle {
    if (!isVisible || keyboardHeight === 0) {
      return {};
    }

    return {
      paddingBottom: Math.max(keyboardHeight - this.getMobileSpacing('md'), 0),
      transform: [{ translateY: -keyboardHeight * 0.1 }], // Slight upward adjustment
    };
  }
}

// Mobile-first layout components styles
export const mobileLayoutStyles = {
  // Container styles
  mobileContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  } as ViewStyle,

  mobileContent: {
    flex: 1,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('sm'),
  } as ViewStyle,

  // Touch-optimized components
  touchButton: MobileLayoutUtils.createTouchButton('medium'),
  touchButtonSmall: MobileLayoutUtils.createTouchButton('small'),
  touchButtonLarge: MobileLayoutUtils.createTouchButton('large'),

  // Mobile input
  mobileInput: MobileLayoutUtils.createMobileInput(),

  // Mobile-specific layouts
  mobileHeader: {
    height: 56, // Standard mobile header height
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  } as ViewStyle,

  mobileFooter: {
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('sm'),
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  } as ViewStyle,

  // Mobile card
  mobileCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: MobileLayoutUtils.getMobileSpacing('md'),
    marginVertical: MobileLayoutUtils.getMobileSpacing('xs'),
    ...theme.shadows.sm,
  } as ViewStyle,

  // Mobile list item
  mobileListItem: {
    minHeight: touchTargets.comfortable,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('sm'),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
  } as ViewStyle,

  // Mobile modal
  mobileModal: {
    flex: 1,
    backgroundColor: theme.colors.background.overlay,
    justifyContent: 'flex-end', // Bottom sheet style for mobile
  } as ViewStyle,

  mobileModalContent: {
    backgroundColor: theme.colors.background.primary,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('lg'),
    maxHeight: '80%',
  } as ViewStyle,
};

// Mobile typography styles
export const mobileTypography = {
  // Mobile-optimized text sizes
  caption: {
    fontSize: MobileLayoutUtils.getMobileFontSize('xs'),
    lineHeight: MobileLayoutUtils.getMobileFontSize('xs') * 1.4,
    color: theme.colors.text.secondary,
  } as TextStyle,

  body: {
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    lineHeight: MobileLayoutUtils.getMobileFontSize('base') * 1.5,
    color: theme.colors.text.primary,
  } as TextStyle,

  subtitle: {
    fontSize: MobileLayoutUtils.getMobileFontSize('lg'),
    lineHeight: MobileLayoutUtils.getMobileFontSize('lg') * 1.4,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
  } as TextStyle,

  title: {
    fontSize: MobileLayoutUtils.getMobileFontSize('xl'),
    lineHeight: MobileLayoutUtils.getMobileFontSize('xl') * 1.3,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  } as TextStyle,

  // Button text styles
  buttonText: {
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
  } as TextStyle,

  buttonTextSmall: {
    fontSize: MobileLayoutUtils.getMobileFontSize('sm'),
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
  } as TextStyle,
};

// Export utilities
export default MobileLayoutUtils;