// React hook for responsive design
import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';
import {
  breakpoints,
  getCurrentBreakpoint,
  isBreakpoint,
  isBreakpointBetween,
  deviceType as staticDeviceType,
  responsive,
  responsiveSpacing,
  responsiveFontSize,
  scale,
  verticalScale,
  moderateScale,
  wp,
  hp,
  type Breakpoint,
} from '../utils/responsive';

interface ResponsiveHookReturn {
  // Current screen dimensions
  screenWidth: number;
  screenHeight: number;

  // Current breakpoint
  currentBreakpoint: Breakpoint;

  // Device type detection
  deviceType: {
    isPhone: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    isSmallPhone: boolean;
    isLargePhone: boolean;
  };

  // Screen orientation
  isLandscape: boolean;
  isPortrait: boolean;

  // Utility functions
  isBreakpoint: (breakpoint: Breakpoint) => boolean;
  isBreakpointBetween: (min: Breakpoint, max: Breakpoint) => boolean;
  responsive: <T>(values: {
    xs?: T;
    sm?: T;
    md?: T;
    lg?: T;
    xl?: T;
    xxl?: T;
  }) => T | undefined;
  responsiveSpacing: (values: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    xxl?: number;
  }) => number;
  responsiveFontSize: (values: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    xxl?: number;
  }) => number;
  scale: (size: number) => number;
  verticalScale: (size: number) => number;
  moderateScale: (size: number, factor?: number) => number;
  wp: (percentage: number) => number;
  hp: (percentage: number) => number;
}

export const useResponsive = (): ResponsiveHookReturn => {
  const [dimensions, setDimensions] = useState(() => {
    const { width, height } = Dimensions.get('window');
    return { width, height };
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions({ width: window.width, height: window.height });
    });

    return () => subscription?.remove();
  }, []);

  // Calculate derived values based on current dimensions
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;
  const currentBreakpoint = getCurrentBreakpoint();

  const deviceType = {
    isPhone: screenWidth < breakpoints.md,
    isTablet: screenWidth >= breakpoints.md && screenWidth < breakpoints.lg,
    isDesktop: screenWidth >= breakpoints.lg,
    isSmallPhone: screenWidth < breakpoints.sm,
    isLargePhone: screenWidth >= breakpoints.sm && screenWidth < breakpoints.md,
  };

  const isLandscape = screenWidth > screenHeight;
  const isPortrait = screenWidth <= screenHeight;

  return {
    screenWidth,
    screenHeight,
    currentBreakpoint,
    deviceType,
    isLandscape,
    isPortrait,
    isBreakpoint,
    isBreakpointBetween,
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

export default useResponsive;