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

// Common icon mappings for the game
export const gameIcons = {
  play: { family: 'Ionicons', name: 'play-circle' },
  pause: { family: 'Ionicons', name: 'pause-circle' },
  stop: { family: 'Ionicons', name: 'stop-circle' },
  microphone: { family: 'Ionicons', name: 'mic' },
  microphoneOff: { family: 'Ionicons', name: 'mic-off' },
  volume: { family: 'Ionicons', name: 'volume-high' },
  volumeOff: { family: 'Ionicons', name: 'volume-mute' },
  send: { family: 'Ionicons', name: 'send' },
  refresh: { family: 'Ionicons', name: 'refresh' },
  close: { family: 'Ionicons', name: 'close' },
  checkmark: { family: 'Ionicons', name: 'checkmark-circle' },
  warning: { family: 'Ionicons', name: 'warning' },
  trophy: { family: 'Ionicons', name: 'trophy' },
  sad: { family: 'Ionicons', name: 'sad' },
  happy: { family: 'Ionicons', name: 'happy' },
  question: { family: 'Ionicons', name: 'help-circle' },
  lightbulb: { family: 'Ionicons', name: 'bulb' },
  settings: { family: 'Ionicons', name: 'settings' },
  home: { family: 'Ionicons', name: 'home' },
  back: { family: 'Ionicons', name: 'arrow-back' },
  forward: { family: 'Ionicons', name: 'arrow-forward' },
};

export default {
  iconFonts,
  loadIconFonts,
  iconSizes,
  gameIcons,
};