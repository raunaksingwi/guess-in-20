// High contrast theme extension for accessibility
import { lightTheme, darkTheme } from './theme';

// High contrast color palette that meets WCAG AAA standards
export const highContrastColors = {
  // High contrast backgrounds
  background: {
    primary: '#000000',
    secondary: '#1a1a1a',
    tertiary: '#2d2d2d',
    elevated: '#1a1a1a',
    overlay: 'rgba(0, 0, 0, 0.95)',
  },
  
  // High contrast text colors
  text: {
    primary: '#ffffff',
    secondary: '#e0e0e0',
    tertiary: '#b0b0b0',
    inverse: '#000000',
    muted: '#a0a0a0',
  },
  
  // High contrast border colors
  border: {
    light: '#404040',
    DEFAULT: '#606060',
    medium: '#808080',
    strong: '#ffffff',
  },
  
  // High contrast interactive colors
  primary: {
    50: '#000033',
    100: '#000066',
    200: '#0000cc',
    500: '#0066ff',
    600: '#0080ff',
    700: '#00aaff',
    900: '#ffffff',
  },
  
  // High contrast secondary colors
  secondary: {
    50: '#330066',
    100: '#660099',
    200: '#9900cc',
    500: '#cc00ff',
    600: '#dd33ff',
    700: '#ee66ff',
    900: '#ffffff',
  },
  
  // High contrast accent colors
  accent: {
    50: '#003333',
    100: '#006666',
    200: '#009999',
    300: '#00cccc',
    500: '#00ffff',
    600: '#33ffff',
    700: '#66ffff',
    900: '#ffffff',
  },
  
  // High contrast neutral colors
  neutral: {
    0: '#000000',
    50: '#0a0a0a',
    100: '#1a1a1a',
    200: '#2d2d2d',
    300: '#404040',
    400: '#606060',
    500: '#808080',
    600: '#a0a0a0',
    700: '#c0c0c0',
    800: '#e0e0e0',
    900: '#ffffff',
  },
  
  // High contrast semantic colors
  success: {
    50: '#003300',
    100: '#006600',
    200: '#00cc00',
    500: '#00ff00',
    600: '#33ff33',
    700: '#66ff66',
  },
  
  error: {
    25: '#330000',
    50: '#660000',
    100: '#cc0000',
    150: '#ff0000',
    200: '#ff3333',
    300: '#ff6666',
    500: '#ff9999',
    600: '#ffcccc',
    700: '#ffffff',
  },
  
  warning: '#ffff00',
  info: '#00ffff',
};

// Create high contrast theme
export const highContrastTheme = {
  ...lightTheme,
  colors: highContrastColors,
  
  // Enhanced shadows for high contrast
  shadows: {
    sm: {
      shadowColor: '#ffffff',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 2,
      elevation: 1,
    },
    base: {
      shadowColor: '#ffffff',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 3,
    },
    DEFAULT: {
      shadowColor: '#ffffff',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 3,
    },
    md: {
      shadowColor: '#ffffff',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.45,
      shadowRadius: 10,
      elevation: 4,
    },
    lg: {
      shadowColor: '#ffffff',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 12,
      elevation: 5,
    },
    xl: {
      shadowColor: '#ffffff',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.6,
      shadowRadius: 16,
      elevation: 6,
    },
  },
};

// Utility function to get theme based on accessibility settings
export const getAccessibilityTheme = (
  baseTheme: typeof lightTheme,
  accessibilitySettings: {
    highContrastMode: boolean;
    reducedMotion: boolean;
    largeText: boolean;
  }
) => {
  let theme = baseTheme;
  
  // Apply high contrast theme
  if (accessibilitySettings.highContrastMode) {
    theme = {
      ...theme,
      colors: highContrastColors,
      shadows: highContrastTheme.shadows,
    };
  }
  
  // Apply reduced motion
  if (accessibilitySettings.reducedMotion) {
    theme = {
      ...theme,
      animations: {
        fast: 1,
        normal: 1,
        slow: 1,
      },
    };
  }
  
  // Apply large text scaling
  if (accessibilitySettings.largeText) {
    theme = {
      ...theme,
      typography: {
        ...theme.typography,
        fontSizes: Object.fromEntries(
          Object.entries(theme.typography.fontSizes).map(([key, value]) => [
            key,
            typeof value === 'number' ? value * 1.25 : value,
          ])
        ),
      },
    };
  }
  
  return theme;
};

export default highContrastTheme;