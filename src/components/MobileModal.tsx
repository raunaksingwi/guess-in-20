import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { touchableStyles, accessibilityHelpers, touchFeedback } from '../utils/touchUtils';
import { useTapOutsideHandler } from '../utils/tapOutsideToDismiss';
import { text } from '../styles';

export type MobileModalVariant = 'bottom-sheet' | 'center' | 'fullscreen';
export type MobileModalSize = 'sm' | 'md' | 'lg' | 'auto';

interface MobileModalProps {
  visible: boolean;
  title: string;
  message?: string;
  subMessage?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  onDismiss?: () => void;
  variant?: MobileModalVariant;
  size?: MobileModalSize;
  enableTapOutsideToDismiss?: boolean;
  showCloseButton?: boolean;
  children?: React.ReactNode;
  
  // Mobile-specific props
  enableSwipeToClose?: boolean;
  preventBackgroundScroll?: boolean;
  animationDuration?: number;
}

const MobileModal: React.FC<MobileModalProps> = ({
  visible,
  title,
  message,
  subMessage,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  onDismiss,
  variant = 'center',
  size = 'md',
  enableTapOutsideToDismiss = true,
  showCloseButton = true,
  children,
  enableSwipeToClose = true,
  preventBackgroundScroll = true,
  animationDuration = 300,
}) => {
  const { theme } = useTheme();
  const { deviceType, wp, hp } = useResponsive();
  const { insets } = useSafeArea();
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const styles = createStyles(theme, variant, size, deviceType, insets);

  // Handle modal visibility animations
  useEffect(() => {
    if (visible) {
      // Show animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: animationDuration,
          useNativeDriver: true,
        }),
        variant === 'bottom-sheet'
          ? Animated.spring(slideAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 8,
            })
          : Animated.spring(scaleAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 8,
            }),
      ]).start();
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: animationDuration * 0.8,
          useNativeDriver: true,
        }),
        variant === 'bottom-sheet'
          ? Animated.timing(slideAnim, {
              toValue: 0,
              duration: animationDuration * 0.8,
              useNativeDriver: true,
            })
          : Animated.timing(scaleAnim, {
              toValue: 0.8,
              duration: animationDuration * 0.8,
              useNativeDriver: true,
            }),
      ]).start();
    }
  }, [visible, fadeAnim, slideAnim, scaleAnim, variant, animationDuration]);

  // Tap outside to dismiss functionality
  const { containerRef, overlayTouchHandler } = useTapOutsideHandler(
    () => {
      if (enableTapOutsideToDismiss) {
        touchFeedback.smartTrigger('light');
        onDismiss?.() || onCancel?.();
      }
    },
    enableTapOutsideToDismiss
  );

  // Handle dismiss
  const handleDismiss = () => {
    touchFeedback.smartTrigger('light');
    onDismiss?.() || onCancel?.();
  };

  // Handle confirm
  const handleConfirm = () => {
    touchFeedback.smartTrigger('heavy');
    onConfirm?.();
  };

  // Handle cancel
  const handleCancel = () => {
    touchFeedback.smartTrigger('medium');
    onCancel?.();
  };

  if (!visible) return null;

  const getModalTransform = () => {
    switch (variant) {
      case 'bottom-sheet':
        return [
          {
            translateY: slideAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [300, 0],
            }),
          },
        ];
      case 'fullscreen':
        return [{ scale: scaleAnim }];
      default:
        return [{ scale: scaleAnim }];
    }
  };

  const renderHeader = () => (
    <View style={styles.modalHeader}>
      <Text style={styles.modalTitle}>{title}</Text>
      {showCloseButton && (
        <TouchableOpacity
          style={styles.closeButton}
          onPress={handleDismiss}
          {...accessibilityHelpers.button('Close', 'Close modal')}
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderContent = () => (
    <View style={styles.modalBody}>
      {message && (
        <Text style={styles.modalMessage}>{message}</Text>
      )}
      {subMessage && (
        <Text style={styles.modalSubMessage}>{subMessage}</Text>
      )}
      {children}
    </View>
  );

  const renderActions = () => {
    if (!onConfirm && !onCancel) return null;

    return (
      <View style={styles.modalActions}>
        {onCancel && (
          <TouchableOpacity
            style={[styles.modalButton, styles.cancelButton]}
            onPress={handleCancel}
            {...accessibilityHelpers.button('Cancel', 'Cancel the action')}
          >
            <Text style={styles.cancelButtonText}>{cancelText}</Text>
          </TouchableOpacity>
        )}
        {onConfirm && (
          <TouchableOpacity
            style={[styles.modalButton, styles.confirmButton]}
            onPress={handleConfirm}
            {...accessibilityHelpers.button('Confirm', 'Confirm the action')}
          >
            <Text style={styles.confirmButtonText}>{confirmText}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <Animated.View
      style={[
        styles.modalOverlay,
        { opacity: fadeAnim }
      ]}
      onTouchEnd={overlayTouchHandler}
    >
      <Animated.View
        ref={containerRef}
        style={[
          styles.modalContainer,
          {
            transform: getModalTransform(),
          }
        ]}
      >
        {renderHeader()}
        {renderContent()}
        {renderActions()}
      </Animated.View>
    </Animated.View>
  );
};

const createStyles = (
  theme: any,
  variant: MobileModalVariant,
  size: MobileModalSize,
  deviceType: any,
  insets: any
) => {
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  
  // Size configurations for mobile-first design
  const sizeConfig = {
    sm: {
      maxWidth: Math.min(screenWidth * 0.85, 320),
      maxHeight: screenHeight * 0.6,
    },
    md: {
      maxWidth: Math.min(screenWidth * 0.9, 400),
      maxHeight: screenHeight * 0.7,
    },
    lg: {
      maxWidth: Math.min(screenWidth * 0.95, 500),
      maxHeight: screenHeight * 0.8,
    },
    auto: {
      maxWidth: screenWidth * 0.9,
      maxHeight: screenHeight * 0.9,
    },
  };

  const currentSize = sizeConfig[size];

  // Variant-specific styles
  const getContainerStyle = () => {
    switch (variant) {
      case 'bottom-sheet':
        return {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          maxHeight: screenHeight * 0.8,
          borderTopLeftRadius: theme.borderRadius['2xl'],
          borderTopRightRadius: theme.borderRadius['2xl'],
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          paddingBottom: Math.max(insets.bottom, theme.spacing[4]),
        };
      case 'fullscreen':
        return {
          width: screenWidth,
          height: screenHeight,
          borderRadius: 0,
          paddingTop: Math.max(insets.top, theme.spacing[4]),
          paddingBottom: Math.max(insets.bottom, theme.spacing[4]),
        };
      default:
        return {
          width: currentSize.maxWidth,
          maxHeight: currentSize.maxHeight,
          borderRadius: theme.borderRadius['2xl'],
          margin: theme.spacing[4],
        };
    }
  };

  return StyleSheet.create({
    modalOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: variant === 'bottom-sheet' ? 'flex-end' : 'center',
      alignItems: 'center',
      zIndex: 999999,
      elevation: 999999,
    },
    modalContainer: {
      backgroundColor: theme.colors.background.primary,
      ...theme.shadows.xl,
      ...getContainerStyle(),
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: theme.spacing[6],
      paddingBottom: theme.spacing[4],
      borderBottomWidth: variant === 'fullscreen' ? 1 : 0,
      borderBottomColor: theme.colors.border.light,
    },
    modalTitle: {
      fontFamily: theme.typography.fontFamily,
      fontSize: deviceType.isPhone ? theme.typography.fontSizes.xl : theme.typography.fontSizes['2xl'],
      fontWeight: theme.typography.fontWeights.bold,
      color: theme.colors.text.primary,
      flex: 1,
    },
    closeButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.colors.neutral[100],
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: theme.spacing[4],
    },
    closeButtonText: {
      fontSize: theme.typography.fontSizes.lg,
      color: theme.colors.text.secondary,
      fontWeight: theme.typography.fontWeights.medium,
    },
    modalBody: {
      padding: theme.spacing[6],
      paddingTop: theme.spacing[2],
      paddingBottom: theme.spacing[4],
      flex: variant === 'fullscreen' ? 1 : undefined,
    },
    modalMessage: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.base,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.primary,
      lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
      marginBottom: theme.spacing[3],
      textAlign: 'left',
    },
    modalSubMessage: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.secondary,
      lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.sm,
      textAlign: 'left',
    },
    modalActions: {
      flexDirection: deviceType.isPhone ? 'column' : 'row',
      padding: theme.spacing[6],
      paddingTop: theme.spacing[2],
      gap: theme.spacing[3],
    },
    modalButton: {
      paddingVertical: theme.spacing[4],
      paddingHorizontal: theme.spacing[6],
      borderRadius: theme.borderRadius.xl,
      alignItems: 'center',
      minHeight: 52, // Mobile-optimized touch target
      flex: deviceType.isPhone ? undefined : 1,
      ...theme.shadows.sm,
    },
    cancelButton: {
      backgroundColor: theme.colors.neutral[100],
      borderWidth: 1,
      borderColor: theme.colors.border.medium,
    },
    cancelButtonText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.base,
      fontWeight: theme.typography.fontWeights.semibold,
      color: theme.colors.text.primary,
    },
    confirmButton: {
      backgroundColor: theme.colors.primary[500],
    },
    confirmButtonText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.base,
      fontWeight: theme.typography.fontWeights.semibold,
      color: theme.colors.text.inverse,
    },
  });
};

export default MobileModal;