// React Native Vector Icons configuration for web
import { Platform } from 'react-native';

// Icon font configuration for web
export const iconFonts = {
  AntDesign: 'AntDesign',
  Entypo: 'Entypo',
  EvilIcons: 'EvilIcons',
  Feather: 'Feather',
  FontAwesome: 'FontAwesome',
  FontAwesome5: 'FontAwesome5_Solid',
  FontAwesome5Brands: 'FontAwesome5_Brands',
  FontAwesome5Regular: 'FontAwesome5_Regular',
  FontAwesome6: 'FontAwesome6_Solid',
  FontAwesome6Brands: 'FontAwesome6_Brands',
  FontAwesome6Regular: 'FontAwesome6_Regular',
  Fontisto: 'Fontisto',
  Foundation: 'Foundation',
  Ionicons: 'Ionicons',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
  MaterialIcons: 'MaterialIcons',
  Octicons: 'Octicons',
  SimpleLineIcons: 'SimpleLineIcons',
  Zocial: 'Zocial',
};

// Web-specific icon loading function
export const loadIconFonts = () => {
  if (Platform.OS === 'web') {
    // For now, we'll skip loading the CSS to avoid font file issues
    // The icons will still work but may not display properly until fonts are properly configured
    console.log('Icon fonts loading skipped for initial setup');
  }
};

// Icon size presets
export const iconSizes = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  '2xl': 40,
  '3xl': 48,
};

// Simple icon reference - just use these basic Ionicons names directly in components:
// Basic icons that work reliably: 
// - play, pause, stop
// - mic, mic-off
// - volume-high, volume-mute  
// - settings, close, refresh
// - help-circle, bulb, trophy
// - chatbubble-ellipses, keypad
// - time, star
// - checkmark-circle, alert-circle, warning

export default {
  iconFonts,
  loadIconFonts,
  iconSizes,
};