// Responsive utilities for React Native Web
import { Dimensions, PixelRatio } from 'react-native';

// Get screen dimensions
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Breakpoint definitions (based on common responsive design patterns)
export const breakpoints = {
  xs: 0,     // Extra small devices (phones)
  sm: 576,   // Small devices (landscape phones)
  md: 768,   // Medium devices (tablets)
  lg: 992,   // Large devices (desktops)
  xl: 1200,  // Extra large devices (large desktops)
  xxl: 1400, // Extra extra large devices
} as const;

export type Breakpoint = keyof typeof breakpoints;

// Get current screen size category
export const getCurrentBreakpoint = (): Breakpoint => {
  const width = screenWidth;

  if (width >= breakpoints.xxl) return 'xxl';
  if (width >= breakpoints.xl) return 'xl';
  if (width >= breakpoints.lg) return 'lg';
  if (width >= breakpoints.md) return 'md';
  if (width >= breakpoints.sm) return 'sm';
  return 'xs';
};

// Check if screen matches breakpoint
export const isBreakpoint = (breakpoint: Breakpoint): boolean => {
  return screenWidth >= breakpoints[breakpoint];
};

// Check if screen is within breakpoint range
export const isBreakpointBetween = (min: Breakpoint, max: Breakpoint): boolean => {
  return screenWidth >= breakpoints[min] && screenWidth < breakpoints[max];
};

// Device type detection
export const deviceType = {
  isPhone: screenWidth < breakpoints.md,
  isTablet: screenWidth >= breakpoints.md && screenWidth < breakpoints.lg,
  isDesktop: screenWidth >= breakpoints.lg,
  isSmallPhone: screenWidth < breakpoints.sm,
  isLargePhone: screenWidth >= breakpoints.sm && screenWidth < breakpoints.md,
};

// Screen dimension utilities
export const screen = {
  width: screenWidth,
  height: screenHeight,
  isLandscape: screenWidth > screenHeight,
  isPortrait: screenWidth <= screenHeight,
  pixelRatio: PixelRatio.get(),
  fontScale: PixelRatio.getFontScale(),
};

// Responsive value function - returns different values based on screen size
export const responsive = <T>(values: {
  xs?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
  xxl?: T;
}): T | undefined => {
  const currentBreakpoint = getCurrentBreakpoint();

  // Return the value for current breakpoint or fall back to smaller breakpoints
  return (
    values[currentBreakpoint] ||
    (currentBreakpoint !== 'xs' && values.xl) ||
    (currentBreakpoint !== 'xs' && currentBreakpoint !== 'sm' && values.lg) ||
    (currentBreakpoint !== 'xs' && currentBreakpoint !== 'sm' && currentBreakpoint !== 'md' && values.md) ||
    (currentBreakpoint !== 'xs' && values.sm) ||
    values.xs
  );
};

// Responsive spacing function
export const responsiveSpacing = (values: {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  xxl?: number;
}): number => {
  return responsive(values) || 16; // Default to 16 if no value found
};

// Responsive font size function
export const responsiveFontSize = (values: {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  xxl?: number;
}): number => {
  return responsive(values) || 16; // Default to 16 if no value found
};

// Scale function for responsive sizing
export const scale = (size: number): number => {
  const baseWidth = 375; // iPhone X width as base
  return (screenWidth / baseWidth) * size;
};

// Vertical scale function
export const verticalScale = (size: number): number => {
  const baseHeight = 812; // iPhone X height as base
  return (screenHeight / baseHeight) * size;
};

// Moderate scale function (combines horizontal and vertical scaling)
export const moderateScale = (size: number, factor: number = 0.5): number => {
  return size + (scale(size) - size) * factor;
};

// Responsive width percentages
export const wp = (percentage: number): number => {
  return (screenWidth * percentage) / 100;
};

// Responsive height percentages
export const hp = (percentage: number): number => {
  return (screenHeight * percentage) / 100;
};

// Safe area calculations (for devices with notches)
export const safeArea = {
  top: 0, // Will be updated by SafeAreaProvider if available
  bottom: 0,
  left: 0,
  right: 0,
};

// Update dimensions when screen rotates or resizes
let dimensionListeners: Array<(dimensions: { window: any; screen: any }) => void> = [];

export const addDimensionListener = (listener: (dimensions: { window: any; screen: any }) => void) => {
  dimensionListeners.push(listener);
  return Dimensions.addEventListener('change', listener);
};

export const removeDimensionListener = (listener: (dimensions: { window: any; screen: any }) => void) => {
  dimensionListeners = dimensionListeners.filter(l => l !== listener);
};

// Hook for responsive values (to be used in components)
export const useResponsive = () => {
  return {
    breakpoints,
    getCurrentBreakpoint,
    isBreakpoint,
    isBreakpointBetween,
    deviceType,
    screen,
    responsive,
    responsiveSpacing,
    responsiveFontSize,
    scale,
    verticalScale,
    moderateScale,
    wp,
    hp,
  };
};

export default {
  breakpoints,
  getCurrentBreakpoint,
  isBreakpoint,
  isBreakpointBetween,
  deviceType,
  screen,
  responsive,
  responsiveSpacing,
  responsiveFontSize,
  scale,
  verticalScale,
  moderateScale,
  wp,
  hp,
  safeArea,
  addDimensionListener,
  removeDimensionListener,
  useResponsive,
};