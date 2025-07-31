import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import { useSafeArea } from '../contexts/SafeAreaContext';

export type LoadingVariant = 'dots' | 'spinner' | 'pulse' | 'skeleton' | 'inline';
export type LoadingSize = 'sm' | 'md' | 'lg';

interface MobileLoadingStateProps {
  variant?: LoadingVariant;
  size?: LoadingSize;
  message?: string;
  subMessage?: string;
  fullScreen?: boolean;
  overlay?: boolean;
  color?: string;
  style?: any;
}

const MobileLoadingState: React.FC<MobileLoadingStateProps> = ({
  variant = 'dots',
  size = 'md',
  message,
  subMessage,
  fullScreen = false,
  overlay = false,
  color,
  style,
}) => {
  const { theme } = useTheme();
  const { deviceType } = useResponsive();
  const { insets } = useSafeArea();

  // Animation values
  const dot1Anim = useRef(new Animated.Value(0.3)).current;
  const dot2Anim = useRef(new Animated.Value(0.3)).current;
  const dot3Anim = useRef(new Animated.Value(0.3)).current;
  const spinnerAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const styles = createStyles(theme, size, deviceType, insets, fullScreen, overlay);
  const loadingColor = color || theme.colors.primary[500];

  // Dots animation
  useEffect(() => {
    if (variant === 'dots') {
      const createDotAnimation = (dotAnim: Animated.Value, delay: number) => {
        return Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(dotAnim, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(dotAnim, {
              toValue: 0.3,
              duration: 600,
              useNativeDriver: true,
            }),
          ])
        );
      };

      const animations = [
        createDotAnimation(dot1Anim, 0),
        createDotAnimation(dot2Anim, 200),
        createDotAnimation(dot3Anim, 400),
      ];

      animations.forEach(anim => anim.start());

      return () => {
        animations.forEach(anim => anim.stop());
      };
    }
  }, [variant, dot1Anim, dot2Anim, dot3Anim]);

  // Spinner animation
  useEffect(() => {
    if (variant === 'spinner') {
      const spinAnimation = Animated.loop(
        Animated.timing(spinnerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      spinAnimation.start();

      return () => {
        spinAnimation.stop();
      };
    }
  }, [variant, spinnerAnim]);

  // Pulse animation
  useEffect(() => {
    if (variant === 'pulse') {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      return () => {
        pulseAnimation.stop();
      };
    }
  }, [variant, pulseAnim]);

  const renderLoadingIndicator = () => {
    switch (variant) {
      case 'dots':
        return (
          <View style={styles.dotsContainer}>
            <Animated.View style={[styles.dot, { opacity: dot1Anim, backgroundColor: loadingColor }]} />
            <Animated.View style={[styles.dot, { opacity: dot2Anim, backgroundColor: loadingColor }]} />
            <Animated.View style={[styles.dot, { opacity: dot3Anim, backgroundColor: loadingColor }]} />
          </View>
        );

      case 'spinner':
        return (
          <Animated.View
            style={[
              styles.spinner,
              {
                borderTopColor: loadingColor,
                borderRightColor: 'transparent',
                borderBottomColor: 'transparent',
                borderLeftColor: 'transparent',
                transform: [
                  {
                    rotate: spinnerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          />
        );

      case 'pulse':
        return (
          <Animated.View
            style={[
              styles.pulseCircle,
              {
                backgroundColor: loadingColor,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
        );

      case 'skeleton':
        return <SkeletonLoader size={size} />;

      case 'inline':
        return (
          <View style={styles.inlineContainer}>
            <View style={styles.inlineDotsContainer}>
              <Animated.View style={[styles.inlineDot, { opacity: dot1Anim, backgroundColor: loadingColor }]} />
              <Animated.View style={[styles.inlineDot, { opacity: dot2Anim, backgroundColor: loadingColor }]} />
              <Animated.View style={[styles.inlineDot, { opacity: dot3Anim, backgroundColor: loadingColor }]} />
            </View>
            {message && <Text style={styles.inlineMessage}>{message}</Text>}
          </View>
        );

      default:
        return null;
    }
  };

  const content = (
    <View style={[styles.container, style]}>
      {renderLoadingIndicator()}
      {message && variant !== 'inline' && (
        <Text style={styles.message}>{message}</Text>
      )}
      {subMessage && (
        <Text style={styles.subMessage}>{subMessage}</Text>
      )}
    </View>
  );

  if (fullScreen || overlay) {
    return (
      <View style={styles.fullScreenContainer}>
        {content}
      </View>
    );
  }

  return content;
};

// Skeleton loader component for content placeholders
const SkeletonLoader: React.FC<{ size: LoadingSize }> = ({ size }) => {
  const { theme } = useTheme();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    shimmerAnimation.start();

    return () => {
      shimmerAnimation.stop();
    };
  }, [shimmerAnim]);

  const skeletonStyles = StyleSheet.create({
    container: {
      gap: theme.spacing[3],
    },
    line: {
      height: size === 'sm' ? 12 : size === 'md' ? 16 : 20,
      backgroundColor: theme.colors.neutral[200],
      borderRadius: theme.borderRadius.sm,
    },
    shortLine: {
      width: '60%',
    },
    mediumLine: {
      width: '80%',
    },
    longLine: {
      width: '100%',
    },
  });

  return (
    <View style={skeletonStyles.container}>
      <Animated.View
        style={[
          skeletonStyles.line,
          skeletonStyles.longLine,
          {
            opacity: shimmerAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 0.7],
            }),
          },
        ]}
      />
      <Animated.View
        style={[
          skeletonStyles.line,
          skeletonStyles.mediumLine,
          {
            opacity: shimmerAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 0.7],
            }),
          },
        ]}
      />
      <Animated.View
        style={[
          skeletonStyles.line,
          skeletonStyles.shortLine,
          {
            opacity: shimmerAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 0.7],
            }),
          },
        ]}
      />
    </View>
  );
};

const createStyles = (
  theme: any,
  size: LoadingSize,
  deviceType: any,
  insets: any,
  fullScreen: boolean,
  overlay: boolean
) => {
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  // Size configurations
  const sizeConfig = {
    sm: {
      dotSize: 6,
      spinnerSize: 20,
      pulseSize: 24,
      fontSize: theme.typography.fontSizes.sm,
      spacing: theme.spacing[2],
    },
    md: {
      dotSize: 8,
      spinnerSize: 32,
      pulseSize: 40,
      fontSize: theme.typography.fontSizes.base,
      spacing: theme.spacing[4],
    },
    lg: {
      dotSize: 12,
      spinnerSize: 48,
      pulseSize: 60,
      fontSize: theme.typography.fontSizes.lg,
      spacing: theme.spacing[6],
    },
  };

  const config = sizeConfig[size];

  return StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: config.spacing,
    },
    fullScreenContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: overlay ? 'rgba(255, 255, 255, 0.9)' : theme.colors.background.primary,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: Math.max(insets.top, theme.spacing[4]),
      paddingBottom: Math.max(insets.bottom, theme.spacing[4]),
      zIndex: 999998,
      elevation: 999998,
    },
    
    // Dots variant
    dotsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: config.spacing,
      marginBottom: config.spacing,
    },
    dot: {
      width: config.dotSize,
      height: config.dotSize,
      borderRadius: config.dotSize / 2,
    },
    
    // Spinner variant
    spinner: {
      width: config.spinnerSize,
      height: config.spinnerSize,
      borderRadius: config.spinnerSize / 2,
      borderWidth: 3,
      marginBottom: config.spacing,
    },
    
    // Pulse variant
    pulseCircle: {
      width: config.pulseSize,
      height: config.pulseSize,
      borderRadius: config.pulseSize / 2,
      marginBottom: config.spacing,
    },
    
    // Inline variant
    inlineContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: config.spacing,
    },
    inlineDotsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    inlineDot: {
      width: config.dotSize * 0.8,
      height: config.dotSize * 0.8,
      borderRadius: (config.dotSize * 0.8) / 2,
    },
    inlineMessage: {
      fontFamily: theme.typography.fontFamily,
      fontSize: config.fontSize,
      fontWeight: theme.typography.fontWeights.medium,
      color: theme.colors.text.secondary,
    },
    
    // Text styles
    message: {
      fontFamily: theme.typography.fontFamily,
      fontSize: config.fontSize,
      fontWeight: theme.typography.fontWeights.medium,
      color: theme.colors.text.primary,
      textAlign: 'center',
      marginBottom: theme.spacing[2],
    },
    subMessage: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
};

export default MobileLoadingState;