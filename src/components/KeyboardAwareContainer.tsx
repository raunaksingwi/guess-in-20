import React, { ReactNode, useEffect, useRef } from 'react';
import { View, ScrollView, StyleSheet, ViewStyle, Animated, Keyboard } from 'react-native';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { theme } from '../styles/theme';
import { MobileLayoutUtils } from '../utils/mobileLayout';

export interface KeyboardAwareContainerProps {
  children: ReactNode;
  style?: ViewStyle;
  scrollEnabled?: boolean;
  automaticScroll?: boolean;
  keyboardOffset?: number;
  enableAnimation?: boolean;
  resetScrollOnKeyboardHide?: boolean;
}

export const KeyboardAwareContainer: React.FC<KeyboardAwareContainerProps> = ({
  children,
  style,
  scrollEnabled = true,
  automaticScroll = true,
  keyboardOffset = 20,
  enableAnimation = true,
  resetScrollOnKeyboardHide = true,
}) => {
  const { viewport, keyboardHeight, isKeyboardVisible, isMobile } = useSafeArea();
  const scrollViewRef = useRef<ScrollView>(null);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const currentInputRef = useRef<View | null>(null);

  // Animate container when keyboard appears/disappears
  useEffect(() => {
    if (!isMobile || !enableAnimation) return;

    const targetValue = isKeyboardVisible ? -keyboardHeight * 0.1 : 0;
    
    Animated.timing(animatedValue, {
      toValue: targetValue,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [isKeyboardVisible, keyboardHeight, isMobile, enableAnimation, animatedValue]);

  // Handle automatic scrolling to focused input
  useEffect(() => {
    if (!isMobile || !automaticScroll || !isKeyboardVisible) return;

    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      if (currentInputRef.current && scrollViewRef.current) {
        // Scroll to the focused input with offset
        currentInputRef.current.measureInWindow((x, y, width, height) => {
          const scrollToY = Math.max(0, y - keyboardOffset);
          scrollViewRef.current?.scrollTo({
            y: scrollToY,
            animated: true,
          });
        });
      }
    });

    return () => {
      keyboardDidShowListener?.remove();
    };
  }, [isMobile, automaticScroll, isKeyboardVisible, keyboardOffset]);

  // Reset scroll position when keyboard hides
  useEffect(() => {
    if (!isMobile || !resetScrollOnKeyboardHide || isKeyboardVisible) return;

    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({
          y: 0,
          animated: true,
        });
      }
    });

    return () => {
      keyboardDidHideListener?.remove();
    };
  }, [isMobile, resetScrollOnKeyboardHide, isKeyboardVisible]);

  // Calculate container style with keyboard adjustments
  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
    ...style,
  };

  // Keyboard-aware content style
  const contentStyle: ViewStyle = {
    flexGrow: 1,
    paddingBottom: isKeyboardVisible && isMobile ? keyboardHeight + keyboardOffset : 0,
  };

  // Handle input focus to track current input
  const handleInputFocus = (inputRef: View) => {
    currentInputRef.current = inputRef;
  };

  const handleInputBlur = () => {
    currentInputRef.current = null;
  };

  if (!scrollEnabled) {
    // Non-scrollable container with keyboard animation
    return (
      <Animated.View
        style={[
          containerStyle,
          enableAnimation && isMobile && {
            transform: [{ translateY: animatedValue }],
          },
        ]}
      >
        <View style={contentStyle}>
          {children}
        </View>
      </Animated.View>
    );
  }

  // Scrollable container with keyboard awareness
  return (
    <Animated.View
      style={[
        containerStyle,
        enableAnimation && isMobile && {
          transform: [{ translateY: animatedValue }],
        },
      ]}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={contentStyle}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={true}
        scrollEventThrottle={16}
      >
        {children}
      </ScrollView>
    </Animated.View>
  );
};

// Enhanced input wrapper that integrates with keyboard awareness
export interface KeyboardAwareInputProps {
  children: ReactNode;
  style?: ViewStyle;
  onFocus?: () => void;
  onBlur?: () => void;
}

export const KeyboardAwareInput: React.FC<KeyboardAwareInputProps> = ({
  children,
  style,
  onFocus,
  onBlur,
}) => {
  const inputRef = useRef<View>(null);

  const handleFocus = () => {
    if (inputRef.current) {
      // This would be used by the parent KeyboardAwareContainer
      // to track the focused input
    }
    onFocus?.();
  };

  const handleBlur = () => {
    onBlur?.();
  };

  return (
    <View
      ref={inputRef}
      style={[MobileLayoutUtils.createMobileInput(), style]}
      onTouchStart={handleFocus}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
});

export default KeyboardAwareContainer;