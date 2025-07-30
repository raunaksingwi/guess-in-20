import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { theme } from './theme';
import { MobileLayoutUtils, mobileBreakpoints, touchTargets } from '../utils/mobileLayout';

// Mobile-first responsive design system
export const mobileFirst = {
  // Breakpoints
  breakpoints: mobileBreakpoints,
  
  // Touch targets
  touchTargets,
  
  // Utilities
  utils: MobileLayoutUtils,
};

// Mobile-first component styles
export const mobileStyles = StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },

  safeContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },

  contentContainer: {
    flex: 1,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('sm'),
  },

  // Layout components
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  column: {
    flexDirection: 'column',
  },

  spaceBetween: {
    justifyContent: 'space-between',
  },

  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Mobile-optimized buttons
  primaryButton: {
    ...MobileLayoutUtils.createTouchButton('medium'),
    backgroundColor: theme.colors.primary[600],
  },

  secondaryButton: {
    ...MobileLayoutUtils.createTouchButton('medium'),
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary[600],
  },

  smallButton: {
    ...MobileLayoutUtils.createTouchButton('small'),
    backgroundColor: theme.colors.primary[600],
  },

  largeButton: {
    ...MobileLayoutUtils.createTouchButton('large'),
    backgroundColor: theme.colors.primary[600],
  },

  // Mobile input styles
  textInput: {
    ...MobileLayoutUtils.createMobileInput(),
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    color: theme.colors.text.primary,
  },

  searchInput: {
    ...MobileLayoutUtils.createMobileInput(),
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    color: theme.colors.text.primary,
    borderRadius: theme.borderRadius.full,
  },

  // Card styles
  card: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: MobileLayoutUtils.getMobileSpacing('md'),
    marginVertical: MobileLayoutUtils.getMobileSpacing('xs'),
    ...theme.shadows.sm,
  },

  cardCompact: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.md,
    padding: MobileLayoutUtils.getMobileSpacing('sm'),
    marginVertical: MobileLayoutUtils.getMobileSpacing('xs'),
    ...theme.shadows.sm,
  },

  // List styles
  listItem: {
    minHeight: touchTargets.comfortable,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('sm'),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
  },

  listItemWithBorder: {
    minHeight: touchTargets.comfortable,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('sm'),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },

  // Header styles
  header: {
    height: 56,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },

  headerCompact: {
    height: 48,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('sm'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.primary,
  },

  // Footer styles
  footer: {
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('sm'),
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },

  // Modal styles
  modal: {
    flex: 1,
    backgroundColor: theme.colors.background.overlay,
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: theme.colors.background.primary,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md'),
    paddingVertical: MobileLayoutUtils.getMobileSpacing('lg'),
    maxHeight: '80%',
  },

  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.neutral[300],
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: MobileLayoutUtils.getMobileSpacing('md'),
  },

  // Spacing utilities
  marginXs: { margin: MobileLayoutUtils.getMobileSpacing('xs') },
  marginSm: { margin: MobileLayoutUtils.getMobileSpacing('sm') },
  marginMd: { margin: MobileLayoutUtils.getMobileSpacing('md') },
  marginLg: { margin: MobileLayoutUtils.getMobileSpacing('lg') },

  paddingXs: { padding: MobileLayoutUtils.getMobileSpacing('xs') },
  paddingSm: { padding: MobileLayoutUtils.getMobileSpacing('sm') },
  paddingMd: { padding: MobileLayoutUtils.getMobileSpacing('md') },
  paddingLg: { padding: MobileLayoutUtils.getMobileSpacing('lg') },

  // Margin vertical
  marginVerticalXs: { marginVertical: MobileLayoutUtils.getMobileSpacing('xs') },
  marginVerticalSm: { marginVertical: MobileLayoutUtils.getMobileSpacing('sm') },
  marginVerticalMd: { marginVertical: MobileLayoutUtils.getMobileSpacing('md') },

  // Margin horizontal
  marginHorizontalXs: { marginHorizontal: MobileLayoutUtils.getMobileSpacing('xs') },
  marginHorizontalSm: { marginHorizontal: MobileLayoutUtils.getMobileSpacing('sm') },
  marginHorizontalMd: { marginHorizontal: MobileLayoutUtils.getMobileSpacing('md') },

  // Padding vertical
  paddingVerticalXs: { paddingVertical: MobileLayoutUtils.getMobileSpacing('xs') },
  paddingVerticalSm: { paddingVertical: MobileLayoutUtils.getMobileSpacing('sm') },
  paddingVerticalMd: { paddingVertical: MobileLayoutUtils.getMobileSpacing('md') },

  // Padding horizontal
  paddingHorizontalXs: { paddingHorizontal: MobileLayoutUtils.getMobileSpacing('xs') },
  paddingHorizontalSm: { paddingHorizontal: MobileLayoutUtils.getMobileSpacing('sm') },
  paddingHorizontalMd: { paddingHorizontal: MobileLayoutUtils.getMobileSpacing('md') },
});

// Mobile-first typography styles
export const mobileTypography = StyleSheet.create({
  // Headings
  h1: {
    fontSize: MobileLayoutUtils.getMobileFontSize('xl'),
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    lineHeight: MobileLayoutUtils.getMobileFontSize('xl') * 1.2,
  },

  h2: {
    fontSize: MobileLayoutUtils.getMobileFontSize('lg'),
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    lineHeight: MobileLayoutUtils.getMobileFontSize('lg') * 1.3,
  },

  h3: {
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    lineHeight: MobileLayoutUtils.getMobileFontSize('base') * 1.4,
  },

  // Body text
  body: {
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.primary,
    lineHeight: MobileLayoutUtils.getMobileFontSize('base') * 1.5,
  },

  bodySmall: {
    fontSize: MobileLayoutUtils.getMobileFontSize('sm'),
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.primary,
    lineHeight: MobileLayoutUtils.getMobileFontSize('sm') * 1.5,
  },

  // Caption and labels
  caption: {
    fontSize: MobileLayoutUtils.getMobileFontSize('xs'),
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.text.secondary,
    lineHeight: MobileLayoutUtils.getMobileFontSize('xs') * 1.4,
  },

  label: {
    fontSize: MobileLayoutUtils.getMobileFontSize('sm'),
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
    lineHeight: MobileLayoutUtils.getMobileFontSize('sm') * 1.4,
  },

  // Button text
  buttonText: {
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
    color: theme.colors.text.inverse,
  },

  buttonTextSmall: {
    fontSize: MobileLayoutUtils.getMobileFontSize('sm'),
    fontWeight: theme.typography.fontWeights.medium,
    textAlign: 'center',
    color: theme.colors.text.inverse,
  },

  // Link text
  link: {
    fontSize: MobileLayoutUtils.getMobileFontSize('base'),
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.primary[600],
    textDecorationLine: 'underline',
  },

  // Error text
  error: {
    fontSize: MobileLayoutUtils.getMobileFontSize('sm'),
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.error[600],
    lineHeight: MobileLayoutUtils.getMobileFontSize('sm') * 1.4,
  },

  // Success text
  success: {
    fontSize: MobileLayoutUtils.getMobileFontSize('sm'),
    fontWeight: theme.typography.fontWeights.normal,
    color: theme.colors.success[600],
    lineHeight: MobileLayoutUtils.getMobileFontSize('sm') * 1.4,
  },
});

// Helper functions for responsive styles
export const createMobileResponsiveStyle = (
  styles: {
    xs?: ViewStyle | TextStyle;
    sm?: ViewStyle | TextStyle;
    md?: ViewStyle | TextStyle;
    lg?: ViewStyle | TextStyle;
    xl?: ViewStyle | TextStyle;
  }
): ViewStyle | TextStyle => {
  const currentBreakpoint = MobileLayoutUtils.getCurrentMobileBreakpoint();
  
  // Return the style for current breakpoint or fall back to smaller breakpoints
  return (
    styles[currentBreakpoint] ||
    (currentBreakpoint !== 'xs' && styles.lg) ||
    (currentBreakpoint !== 'xs' && currentBreakpoint !== 'sm' && styles.md) ||
    (currentBreakpoint !== 'xs' && styles.sm) ||
    styles.xs ||
    {}
  );
};

// Export everything
export default {
  mobileFirst,
  mobileStyles,
  mobileTypography,
  createMobileResponsiveStyle,
};