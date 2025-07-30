import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { theme } from '../styles/theme';

export interface MobileContainerProps {
  children: ReactNode;
  style?: ViewStyle;
  enableSafeArea?: boolean;
  enableKeyboardAware?: boolean;
  paddingHorizontal?: number;
  paddingVertical?: number;
  backgroundColor?: string;
  fullHeight?: boolean;
}

export const MobileContainer: React.FC<MobileContainerProps> = ({
  children,
  style,
  enableSafeArea = true,
  enableKeyboardAware = true,
  paddingHorizontal = theme.spacing[4],
  paddingVertical = theme.spacing[2],
  backgroundColor = theme.colors.background.primary,
  fullHeight = true,
}) => {
  const { insets, viewport, isKeyboardVisible, isMobile } = useSafeArea();

  // Calculate safe area padding
  const safeAreaStyle: ViewStyle = enableSafeArea && isMobile ? {
    paddingTop: Math.max(insets.top, paddingVertical),
    paddingBottom: Math.max(insets.bottom, paddingVertical),
    paddingLeft: Math.max(insets.left, paddingHorizontal),
    paddingRight: Math.max(insets.right, paddingHorizontal),
  } : {
    paddingHorizontal,
    paddingVertical,
  };

  // Keyboard-aware adjustments
  const keyboardAwareStyle: ViewStyle = enableKeyboardAware && isMobile && isKeyboardVisible ? {
    // Reduce bottom padding when keyboard is visible to maximize content space
    paddingBottom: Math.min(
      typeof safeAreaStyle.paddingBottom === 'number' ? safeAreaStyle.paddingBottom : 0, 
      theme.spacing[2]
    ),
    // Use available height instead of full height when keyboard is visible
    height: viewport.availableHeight,
    maxHeight: viewport.availableHeight,
  } : {};

  const containerStyle: ViewStyle = {
    backgroundColor,
    ...(fullHeight && { flex: 1 }),
    ...safeAreaStyle,
    ...keyboardAwareStyle,
    ...style,
  };

  return (
    <View style={containerStyle}>
      {children}
    </View>
  );
};

export default MobileContainer;