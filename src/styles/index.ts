// Main styles export file
export { 
  default as theme, 
  lightTheme,
  darkTheme,
  colors, 
  darkColors,
  typography, 
  spacing as themeSpacing, 
  borderRadius, 
  shadows,
  animations,
  zIndex
} from './theme';

export {
  default as utilities,
  flex,
  spacing,
  text,
  background,
  border,
  shadow,
  position,
  dimensions,
  components,
  combineStyles
} from './utilities';

export { default as iconConfig, loadIconFonts, iconSizes } from '../utils/iconConfig';

export {
  default as mobileFirstStyles,
  mobileFirst,
  mobileStyles,
  mobileTypography,
  createMobileResponsiveStyle
} from './mobileFirst';

// Import performance CSS (only in browser environment)
if (typeof window !== 'undefined') {
  import('./performance.css');
}

// Initialize icon fonts for web
import { loadIconFonts } from '../utils/iconConfig';
loadIconFonts();