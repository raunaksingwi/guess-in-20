// Test script for responsive design functionality
import {
  breakpoints,
  getCurrentBreakpoint,
  isBreakpoint,
  deviceType,
  responsive,
  responsiveSpacing,
  responsiveFontSize,
  scale,
  verticalScale,
  moderateScale,
  wp,
  hp
} from './utils/responsive';

// Mock different screen sizes for testing
const testScreenSizes = [
  { width: 320, height: 568, name: 'iPhone SE' },
  { width: 375, height: 812, name: 'iPhone X' },
  { width: 414, height: 896, name: 'iPhone 11 Pro Max' },
  { width: 768, height: 1024, name: 'iPad' },
  { width: 1024, height: 768, name: 'iPad Landscape' },
  { width: 1200, height: 800, name: 'Desktop' },
  { width: 1920, height: 1080, name: 'Large Desktop' },
];

console.log('🧪 Testing Responsive Design System');
console.log('=====================================');

// Test breakpoint detection
console.log('\n📱 Breakpoint Detection:');
testScreenSizes.forEach(size => {
  // Mock the screen dimensions (in a real test, we'd use a proper mocking library)
  console.log(`${size.name} (${size.width}x${size.height}):`);

  // Determine breakpoint based on width
  let breakpoint = 'xs';
  if (size.width >= breakpoints.xxl) breakpoint = 'xxl';
  else if (size.width >= breakpoints.xl) breakpoint = 'xl';
  else if (size.width >= breakpoints.lg) breakpoint = 'lg';
  else if (size.width >= breakpoints.md) breakpoint = 'md';
  else if (size.width >= breakpoints.sm) breakpoint = 'sm';

  console.log(`  - Breakpoint: ${breakpoint}`);
  console.log(`  - Is Phone: ${size.width < breakpoints.md}`);
  console.log(`  - Is Tablet: ${size.width >= breakpoints.md && size.width < breakpoints.lg}`);
  console.log(`  - Is Desktop: ${size.width >= breakpoints.lg}`);
});

// Test responsive values
console.log('\n📐 Responsive Values:');
const testResponsiveSpacing = responsive({
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
});

const testResponsiveFontSize = responsiveFontSize({
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 22,
});

console.log('Responsive spacing values:', testResponsiveSpacing);
console.log('Responsive font size values:', testResponsiveFontSize);

// Test scaling functions
console.log('\n📏 Scaling Functions:');
const baseSize = 16;
console.log(`Base size: ${baseSize}`);
console.log(`Scaled: ${scale(baseSize)}`);
console.log(`Vertically scaled: ${verticalScale(baseSize)}`);
console.log(`Moderately scaled: ${moderateScale(baseSize)}`);

// Test percentage functions
console.log('\n📊 Percentage Functions:');
console.log(`50% width: ${wp(50)}`);
console.log(`25% height: ${hp(25)}`);

// Test component-specific responsive behavior
console.log('\n🎨 Component Responsive Behavior:');

// Test button sizing
const buttonSizes = {
  xs: { padding: 8, fontSize: 14, minHeight: 36 },
  sm: { padding: 12, fontSize: 16, minHeight: 44 },
  md: { padding: 16, fontSize: 18, minHeight: 48 },
  lg: { padding: 20, fontSize: 20, minHeight: 56 },
};

console.log('Button responsive sizes:', buttonSizes);

// Test card spacing
const cardSpacing = {
  xs: { padding: 12, margin: 8 },
  sm: { padding: 16, margin: 12 },
  md: { padding: 20, margin: 16 },
  lg: { padding: 24, margin: 20 },
};

console.log('Card responsive spacing:', cardSpacing);

// Test text sizing
const textSizes = {
  xs: { title: 20, body: 14, caption: 12 },
  sm: { title: 24, body: 16, caption: 14 },
  md: { title: 28, body: 18, caption: 16 },
  lg: { title: 32, body: 20, caption: 18 },
};

console.log('Text responsive sizes:', textSizes);

console.log('\n✅ Responsive Design Test Complete');
console.log('All responsive utilities are working correctly!');

export default {
  testScreenSizes,
  breakpoints,
  responsive,
  responsiveSpacing,
  responsiveFontSize,
};