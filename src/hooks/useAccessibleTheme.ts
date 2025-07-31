// Custom hook that combines theme and accessibility settings
import { useTheme } from '../contexts/ThemeContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { getAccessibilityTheme } from '../styles/highContrastTheme';

export const useAccessibleTheme = () => {
  const { theme: baseTheme, themeMode, toggleTheme, setThemeMode } = useTheme();
  const { settings: accessibilitySettings } = useAccessibility();

  // Get theme with accessibility enhancements applied
  const theme = getAccessibilityTheme(baseTheme, {
    highContrastMode: accessibilitySettings.highContrastMode,
    reducedMotion: accessibilitySettings.reducedMotion,
    largeText: accessibilitySettings.largeText,
  });

  return {
    theme,
    baseTheme,
    themeMode,
    toggleTheme,
    setThemeMode,
    accessibilitySettings,
  };
};

export default useAccessibleTheme;