// Modern, simplified theme configuration
import { StyleSheet } from 'react-native';

// Simplified color palette - 5 levels per color
export const colors = {
  // Primary - iOS blue
  primary: {
    50: '#e6f2ff',
    100: '#cce5ff',
    200: '#99ccff',
    500: '#007AFF', // iOS standard blue
    600: '#0051D5',
    700: '#0040A8',
    900: '#002D75',
  },

  // Secondary - Modern purple
  secondary: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    500: '#a855f7',
    600: '#9333ea',
    700: '#7c3aed',
    900: '#581c87',
  },

  // Accent - Modern teal
  accent: {
    50: '#f0fdfa',
    100: '#ccfbf1',
    200: '#99f6e4',
    300: '#5eead4',
    500: '#14b8a6',
    600: '#0d9488',
    700: '#0f766e',
    900: '#134e4a',
  },

  // Neutral - Clean grays
  neutral: {
    0: '#ffffff',
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  },

  // Semantic colors with levels
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
  },
  error: {
    25: '#fef7f7',
    50: '#fef2f2',
    100: '#fee2e2',
    150: '#fecaca',
    200: '#fca5a5',
    300: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
  },
  warning: '#f59e0b',
  info: '#3b82f6',

  // Background colors
  background: {
    primary: '#ffffff',
    secondary: '#fafbfc',
    tertiary: '#f4f6f8',
    elevated: '#ffffff',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },

  // Text colors
  text: {
    primary: '#171717',
    secondary: '#737373',
    tertiary: '#a3a3a3',
    inverse: '#ffffff',
    muted: '#a3a3a3',
  },

  // Border colors
  border: {
    light: '#f1f5f9',
    DEFAULT: '#e5e5e5',
    medium: '#cbd5e1',
    strong: '#cbd5e1',
  },
};

// Dark theme colors
export const darkColors = {
  // Primary - Modern blue
  primary: {
    50: '#172554',
    100: '#1e3a8a',
    200: '#1e40af',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#60a5fa',
    900: '#dbeafe',
  },

  // Secondary - Modern purple
  secondary: {
    50: '#3b0764',
    100: '#581c87',
    200: '#6b21a8',
    500: '#a855f7',
    600: '#9333ea',
    700: '#c084fc',
    900: '#f3e8ff',
  },

  // Accent - Modern teal
  accent: {
    50: '#042f2e',
    100: '#134e4a',
    200: '#115e59',
    300: '#0f766e',
    500: '#14b8a6',
    600: '#0d9488',
    700: '#2dd4bf',
    900: '#ccfbf1',
  },

  // Neutral - Dark mode grays
  neutral: {
    0: '#000000',
    50: '#0a0a0a',
    100: '#171717',
    200: '#262626',
    300: '#404040',
    400: '#525252',
    500: '#a3a3a3',
    600: '#d4d4d4',
    700: '#d4d4d4',
    800: '#e5e5e5',
    900: '#fafafa',
  },

  // Semantic colors with levels
  success: {
    50: '#0a3a0f',
    100: '#15803d',
    200: '#166534',
    300: '#22c55e',
    500: '#4ade80',
    600: '#16a34a',
    700: '#65a30d',
  },
  error: {
    25: '#3f1212',
    50: '#450a0a',
    100: '#7f1d1d',
    150: '#991b1b',
    200: '#b91c1c',
    300: '#dc2626',
    500: '#f87171',
    600: '#ef4444',
    700: '#fca5a5',
  },
  warning: '#fbbf24',
  info: '#60a5fa',

  // Background colors
  background: {
    primary: '#0a0a0a',
    secondary: '#171717',
    tertiary: '#1a1a1a',
    elevated: '#262626',
    overlay: 'rgba(0, 0, 0, 0.8)',
  },

  // Text colors
  text: {
    primary: '#fafafa',
    secondary: '#a3a3a3',
    tertiary: '#737373',
    inverse: '#171717',
    muted: '#737373',
  },

  // Border colors
  border: {
    light: '#262626',
    DEFAULT: '#404040',
    medium: '#525252',
    strong: '#525252',
  },
};

// Apple-quality typography
export const typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    base: 17, // iOS standard base size
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 36,
    '4xl': 48,
    // Display sizes for headings
    display: {
      sm: 36,
      md: 48,
      lg: 60,
    },
  },

  fontWeights: {
    light: '300' as const,
    regular: '400' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },

  lineHeights: {
    tight: 1.25,
    normal: 1.4, // Better for readability
    relaxed: 1.5,
  },

  // System font stack with SF Pro fallbacks
  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif',
};

// Simplified spacing - 8pt grid
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
};

// Clean border radius
export const borderRadius = {
  none: 0,
  sm: 4,
  base: 8,
  DEFAULT: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  full: 9999,
};

// Apple-quality shadows
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  DEFAULT: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 6,
  },
};

// Apple-style animation durations
export const animations = {
  fast: 250,
  normal: 350,
  slow: 550,
  spring: {
    tension: 40,
    friction: 7,
  },
};

// Z-index levels
export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
};

// Create theme objects
export const lightTheme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animations,
  zIndex,
};

export const darkTheme = {
  colors: darkColors,
  typography,
  spacing,
  borderRadius,
  shadows: {
    sm: {
      ...shadows.sm,
      shadowOpacity: 0.3,
    },
    base: {
      ...shadows.base,
      shadowOpacity: 0.4,
    },
    DEFAULT: {
      ...shadows.DEFAULT,
      shadowOpacity: 0.4,
    },
    md: {
      ...shadows.md,
      shadowOpacity: 0.45,
    },
    lg: {
      ...shadows.lg,
      shadowOpacity: 0.5,
    },
    xl: {
      ...shadows.xl,
      shadowOpacity: 0.6,
    },
  },
  animations,
  zIndex,
};

// Default to light theme
export const theme = lightTheme;

export default theme;