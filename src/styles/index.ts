// Main styles export file
export { default as theme, colors, typography, spacing as themeSpacing, borderRadius, shadows, components as themeComponents } from './theme';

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

export { default as iconConfig, loadIconFonts, iconSizes, gameIcons } from '../utils/iconConfig';

// Initialize icon fonts for web
import { loadIconFonts } from '../utils/iconConfig';
loadIconFonts();