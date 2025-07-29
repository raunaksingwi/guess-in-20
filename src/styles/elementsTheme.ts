// React Native Elements theme configuration
import { Theme } from 'react-native-elements';
import { theme } from './theme';

export const elementsTheme: Partial<Theme> = {
  colors: {
    primary: theme.colors.primary[600],
    secondary: theme.colors.secondary[600],
    success: theme.colors.success[600],
    warning: theme.colors.warning[600],
    error: theme.colors.error[600],

    grey0: theme.colors.neutral[50],
    grey1: theme.colors.neutral[100],
    grey2: theme.colors.neutral[200],
    grey3: theme.colors.neutral[300],
    grey4: theme.colors.neutral[400],
    grey5: theme.colors.neutral[500],
    searchBg: theme.colors.background.secondary,
    disabled: theme.colors.neutral[300],
    divider: theme.colors.border.light,
    platform: {
      ios: {
        primary: theme.colors.primary[600],
        secondary: theme.colors.secondary[600],
        success: theme.colors.success[600],
        warning: theme.colors.warning[600],
        error: theme.colors.error[600],
      },
      android: {
        primary: theme.colors.primary[600],
        secondary: theme.colors.secondary[600],
        success: theme.colors.success[600],
        warning: theme.colors.warning[600],
        error: theme.colors.error[600],
      },
      web: {
        primary: theme.colors.primary[600],
        secondary: theme.colors.secondary[600],
        success: theme.colors.success[600],
        warning: theme.colors.warning[600],
        error: theme.colors.error[600],
      },
    },
  },

  Button: {
    titleStyle: {
      fontSize: theme.typography.fontSizes.base,
      fontWeight: theme.typography.fontWeights.medium,
    },
    buttonStyle: {
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing[6],
      paddingVertical: theme.spacing[3],
    },
    containerStyle: {
      marginVertical: theme.spacing[2],
    },
  },

  Input: {
    inputStyle: {
      fontSize: theme.typography.fontSizes.base,
      color: theme.colors.text.primary,
    },
    inputContainerStyle: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.medium,
      paddingHorizontal: theme.spacing[3],
    },
    containerStyle: {
      paddingHorizontal: 0,
    },
  },

  Card: {
    containerStyle: {
      borderRadius: theme.borderRadius.lg,
      margin: theme.spacing[2],
      padding: theme.spacing[4],
      shadowColor: theme.shadows.base.shadowColor,
      shadowOffset: theme.shadows.base.shadowOffset,
      shadowOpacity: theme.shadows.base.shadowOpacity,
      shadowRadius: theme.shadows.base.shadowRadius,
      elevation: theme.shadows.base.elevation,
    },
  },

  Text: {
    style: {
      fontSize: theme.typography.fontSizes.base,
      color: theme.colors.text.primary,
      lineHeight: theme.typography.fontSizes.base * theme.typography.lineHeights.normal,
    },
    h1Style: {
      fontSize: theme.typography.fontSizes['4xl'],
      fontWeight: theme.typography.fontWeights.bold,
      color: theme.colors.text.primary,
    },
    h2Style: {
      fontSize: theme.typography.fontSizes['3xl'],
      fontWeight: theme.typography.fontWeights.bold,
      color: theme.colors.text.primary,
    },
    h3Style: {
      fontSize: theme.typography.fontSizes['2xl'],
      fontWeight: theme.typography.fontWeights.semibold,
      color: theme.colors.text.primary,
    },
    h4Style: {
      fontSize: theme.typography.fontSizes.xl,
      fontWeight: theme.typography.fontWeights.semibold,
      color: theme.colors.text.primary,
    },
  },

  Header: {
    backgroundColor: theme.colors.primary[600],
    centerComponent: {
      style: {
        color: theme.colors.text.inverse,
        fontSize: theme.typography.fontSizes.lg,
        fontWeight: theme.typography.fontWeights.semibold,
      },
    },
  },
};

export default elementsTheme;