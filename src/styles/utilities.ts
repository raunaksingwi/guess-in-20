// Base styling utilities for React Native Web
import { StyleSheet, ViewStyle, TextStyle, ImageStyle } from 'react-native';
import { theme } from './theme';

// Type definitions for style utilities
type Style = ViewStyle | TextStyle | ImageStyle;

// Flexbox utilities
export const flex = StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  column: {
    flexDirection: 'column',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerHorizontal: {
    alignItems: 'center',
  },
  centerVertical: {
    justifyContent: 'center',
  },
  spaceBetween: {
    justifyContent: 'space-between',
  },
  spaceAround: {
    justifyContent: 'space-around',
  },
  spaceEvenly: {
    justifyContent: 'space-evenly',
  },
  alignStart: {
    alignItems: 'flex-start',
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  justifyStart: {
    justifyContent: 'flex-start',
  },
  justifyEnd: {
    justifyContent: 'flex-end',
  },
  wrap: {
    flexWrap: 'wrap',
  },
  nowrap: {
    flexWrap: 'nowrap',
  },
});

// Spacing utilities
export const spacing = StyleSheet.create({
  // Margin utilities
  m0: { margin: theme.spacing[0] },
  m1: { margin: theme.spacing[1] },
  m2: { margin: theme.spacing[2] },
  m3: { margin: theme.spacing[3] },
  m4: { margin: theme.spacing[4] },
  m5: { margin: theme.spacing[5] },
  m6: { margin: theme.spacing[6] },
  m8: { margin: theme.spacing[8] },
  m10: { margin: theme.spacing[10] },
  m12: { margin: theme.spacing[12] },

  // Margin bottom
  mb1: { marginBottom: theme.spacing[1] },
  mb2: { marginBottom: theme.spacing[2] },
  mb3: { marginBottom: theme.spacing[3] },
  mb4: { marginBottom: theme.spacing[4] },
  mb6: { marginBottom: theme.spacing[6] },
  mb8: { marginBottom: theme.spacing[8] },

  // Margin top
  mt1: { marginTop: theme.spacing[1] },
  mt2: { marginTop: theme.spacing[2] },
  mt3: { marginTop: theme.spacing[3] },
  mt4: { marginTop: theme.spacing[4] },
  mt6: { marginTop: theme.spacing[6] },
  mt8: { marginTop: theme.spacing[8] },

  // Margin right
  mr1: { marginRight: theme.spacing[1] },
  mr2: { marginRight: theme.spacing[2] },
  mr3: { marginRight: theme.spacing[3] },
  mr4: { marginRight: theme.spacing[4] },

  // Margin left
  ml1: { marginLeft: theme.spacing[1] },
  ml2: { marginLeft: theme.spacing[2] },
  ml3: { marginLeft: theme.spacing[3] },
  ml4: { marginLeft: theme.spacing[4] },

  // Padding utilities
  p0: { padding: theme.spacing[0] },
  p1: { padding: theme.spacing[1] },
  p2: { padding: theme.spacing[2] },
  p3: { padding: theme.spacing[3] },
  p4: { padding: theme.spacing[4] },
  p5: { padding: theme.spacing[5] },
  p6: { padding: theme.spacing[6] },
  p8: { padding: theme.spacing[8] },
  p10: { padding: theme.spacing[10] },
  p12: { padding: theme.spacing[12] },

  // Horizontal margin
  mx1: { marginHorizontal: theme.spacing[1] },
  mx2: { marginHorizontal: theme.spacing[2] },
  mx3: { marginHorizontal: theme.spacing[3] },
  mx4: { marginHorizontal: theme.spacing[4] },
  mx6: { marginHorizontal: theme.spacing[6] },
  mx8: { marginHorizontal: theme.spacing[8] },

  // Vertical margin
  my1: { marginVertical: theme.spacing[1] },
  my2: { marginVertical: theme.spacing[2] },
  my3: { marginVertical: theme.spacing[3] },
  my4: { marginVertical: theme.spacing[4] },
  my6: { marginVertical: theme.spacing[6] },
  my8: { marginVertical: theme.spacing[8] },

  // Horizontal padding
  px1: { paddingHorizontal: theme.spacing[1] },
  px2: { paddingHorizontal: theme.spacing[2] },
  px3: { paddingHorizontal: theme.spacing[3] },
  px4: { paddingHorizontal: theme.spacing[4] },
  px6: { paddingHorizontal: theme.spacing[6] },
  px8: { paddingHorizontal: theme.spacing[8] },

  // Vertical padding
  py1: { paddingVertical: theme.spacing[1] },
  py2: { paddingVertical: theme.spacing[2] },
  py3: { paddingVertical: theme.spacing[3] },
  py4: { paddingVertical: theme.spacing[4] },
  py6: { paddingVertical: theme.spacing[6] },
  py8: { paddingVertical: theme.spacing[8] },
});

// Typography utilities
export const text = StyleSheet.create({
  // Font sizes
  xs: { fontSize: theme.typography.fontSizes.xs },
  sm: { fontSize: theme.typography.fontSizes.sm },
  base: { fontSize: theme.typography.fontSizes.base },
  lg: { fontSize: theme.typography.fontSizes.lg },
  xl: { fontSize: theme.typography.fontSizes.xl },
  '2xl': { fontSize: theme.typography.fontSizes['2xl'] },
  '3xl': { fontSize: theme.typography.fontSizes['3xl'] },
  '4xl': { fontSize: theme.typography.fontSizes['4xl'] },

  // Font weights
  light: { fontWeight: theme.typography.fontWeights.light },
  normal: { fontWeight: theme.typography.fontWeights.normal },
  medium: { fontWeight: theme.typography.fontWeights.medium },
  semibold: { fontWeight: theme.typography.fontWeights.semibold },
  bold: { fontWeight: theme.typography.fontWeights.bold },

  // Text colors
  primary: { color: theme.colors.text.primary },
  secondary: { color: theme.colors.text.secondary },
  tertiary: { color: theme.colors.text.tertiary },
  inverse: { color: theme.colors.text.inverse },
  success: { color: theme.colors.success[600] },
  error: { color: theme.colors.error[600] },
  warning: { color: theme.colors.warning[600] },

  // Text alignment
  left: { textAlign: 'left' },
  center: { textAlign: 'center' },
  right: { textAlign: 'right' },
  justify: { textAlign: 'justify' },
});

// Background utilities
export const background = StyleSheet.create({
  primary: { backgroundColor: theme.colors.background.primary },
  secondary: { backgroundColor: theme.colors.background.secondary },
  tertiary: { backgroundColor: theme.colors.background.tertiary },

  // Color backgrounds
  blue50: { backgroundColor: theme.colors.primary[50] },
  blue100: { backgroundColor: theme.colors.primary[100] },
  blue500: { backgroundColor: theme.colors.primary[500] },
  blue600: { backgroundColor: theme.colors.primary[600] },

  success: { backgroundColor: theme.colors.success[500] },
  error: { backgroundColor: theme.colors.error[500] },
  warning: { backgroundColor: theme.colors.warning[500] },

  transparent: { backgroundColor: 'transparent' },
});

// Border utilities
export const border = StyleSheet.create({
  // Border widths
  border: { borderWidth: 1 },
  border2: { borderWidth: 2 },
  border0: { borderWidth: 0 },

  // Border colors
  light: { borderColor: theme.colors.border.light },
  medium: { borderColor: theme.colors.border.medium },
  dark: { borderColor: theme.colors.border.strong },
  primary: { borderColor: theme.colors.primary[500] },
  success: { borderColor: theme.colors.success[500] },
  error: { borderColor: theme.colors.error[500] },

  // Border radius
  none: { borderRadius: theme.borderRadius.none },
  sm: { borderRadius: theme.borderRadius.sm },
  base: { borderRadius: theme.borderRadius.base },
  md: { borderRadius: theme.borderRadius.md },
  lg: { borderRadius: theme.borderRadius.lg },
  xl: { borderRadius: theme.borderRadius.xl },
  full: { borderRadius: theme.borderRadius.full },
});

// Shadow utilities
export const shadow = StyleSheet.create({
  sm: theme.shadows.sm,
  base: theme.shadows.base,
  md: theme.shadows.md,
  lg: theme.shadows.lg,
  xl: theme.shadows.xl,
});

// Position utilities
export const position = StyleSheet.create({
  absolute: { position: 'absolute' },
  relative: { position: 'relative' },

  // Positioning
  top0: { top: 0 },
  right0: { right: 0 },
  bottom0: { bottom: 0 },
  left0: { left: 0 },

  inset0: { top: 0, right: 0, bottom: 0, left: 0 },
});

// Dimension utilities
export const dimensions = StyleSheet.create({
  // Width
  w0: { width: 0 },
  wFull: { width: '100%' },
  wHalf: { width: '50%' },
  wThird: { width: '33.333333%' },
  wQuarter: { width: '25%' },

  // Height
  h0: { height: 0 },
  hFull: { height: '100%' },
  hHalf: { height: '50%' },
  hThird: { height: '33.333333%' },
  hQuarter: { height: '25%' },

  // Min/Max dimensions
  minH0: { minHeight: 0 },
  minHFull: { minHeight: '100%' },
  maxHFull: { maxHeight: '100%' },

  minW0: { minWidth: 0 },
  minWFull: { minWidth: '100%' },
  maxWFull: { maxWidth: '100%' },
});

// Common component styles
export const components = StyleSheet.create({
  // Card component
  card: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[4],
    ...theme.shadows.base,
  },

  // Button components
  buttonPrimary: {
    backgroundColor: theme.colors.primary[600],
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary[600],
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Input component
  input: {
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[3],
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.text.primary,
  },

  // Container styles
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },

  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },

  // Screen padding
  screenPadding: {
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[6],
  },
});

// Utility function to combine styles
export const combineStyles = (...styles: (Style | Style[] | undefined)[]): Style => {
  return StyleSheet.flatten(styles.filter(Boolean));
};

// Export all utilities
export default {
  flex,
  spacing,
  text,
  background,
  border,
  shadow,
  position,
  dimensions,
  components,
  combineStyles,
};