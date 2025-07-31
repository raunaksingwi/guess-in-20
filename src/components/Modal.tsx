import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import { touchableStyles, accessibilityHelpers, touchFeedback } from '../utils/touchUtils';
import { useTapOutsideHandler } from '../utils/tapOutsideToDismiss';
import { text } from '../styles';

interface ModalProps {
  visible: boolean;
  title: string;
  message: string;
  subMessage?: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  fadeAnim: Animated.Value;
  scaleAnim: Animated.Value;
  enableTapOutsideToDismiss?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  visible,
  title,
  message,
  subMessage,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  fadeAnim,
  scaleAnim,
  enableTapOutsideToDismiss = true,
}) => {
  const { theme } = useTheme();
  const { deviceType, responsiveSpacing, wp } = useResponsive();

  const modalWidth = deviceType.isPhone ? wp(90) : deviceType.isTablet ? wp(70) : 400;
  const styles = createStyles(theme);

  // Tap outside to dismiss functionality
  const { containerRef, overlayTouchHandler } = useTapOutsideHandler(
    () => {
      if (enableTapOutsideToDismiss) {
        touchFeedback.smartTrigger('light');
        onCancel();
      }
    },
    enableTapOutsideToDismiss
  );

  if (!visible) return null;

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
            width: modalWidth,
            margin: responsiveSpacing({ xs: theme.spacing[4], sm: theme.spacing[6] }),
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <View style={styles.modalHeader}>
          <Text style={[
            deviceType.isPhone ? text.lg : text.xl,
            text.medium,
            styles.modalTitle
          ]}>
            {title}
          </Text>
        </View>

        <View style={styles.modalBody}>
          <Text style={[text.base, styles.modalMessage]}>
            {message}
          </Text>
          {subMessage && (
            <Text style={[text.sm, styles.modalSubMessage]}>
              {subMessage}
            </Text>
          )}
        </View>

        <View style={styles.modalActions}>
          <TouchableOpacity
            style={[styles.modalButton, styles.cancelButton, touchableStyles.button.style]}
            onPress={() => {
              touchFeedback.smartTrigger('buttonPress');
              onCancel();
            }}
            activeOpacity={touchableStyles.button.activeOpacity}
            {...accessibilityHelpers.button('Cancel', 'Cancel the action')}
          >
            <Text style={[text.base, text.medium, styles.cancelButtonText]}>
              {cancelText}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalButton, styles.confirmButton, touchableStyles.button.style]}
            onPress={() => {
              touchFeedback.smartTrigger('heavy');
              onConfirm();
            }}
            activeOpacity={touchableStyles.button.activeOpacity}
            {...accessibilityHelpers.button('Confirm', 'Confirm the action')}
          >
            <Text style={[text.base, text.medium, styles.confirmButtonText]}>
              {confirmText}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  // Modal Styles - absolute positioned to cover entire screen
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing[4],
    zIndex: 999999,
    elevation: 999999,
  },
  modalContainer: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    maxWidth: '100%',
    zIndex: 1000000,
    elevation: 1000000,
    ...theme.shadows.xl,
  },
  modalHeader: {
    padding: theme.spacing[4],
    paddingBottom: theme.spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  modalTitle: {
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  modalBody: {
    padding: theme.spacing[4],
    paddingTop: theme.spacing[3],
    paddingBottom: theme.spacing[3],
  },
  modalMessage: {
    color: theme.colors.text.primary,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.fontSizes.base,
    marginBottom: theme.spacing[2],
  },
  modalSubMessage: {
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.sm,
  },
  modalActions: {
    flexDirection: 'row',
    padding: theme.spacing[4],
    paddingTop: theme.spacing[2],
    gap: theme.spacing[3],
  },
  modalButton: {
    flex: 1,
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.spacing[5],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    minHeight: 48,
    ...theme.shadows.sm,
  },
  cancelButton: {
    backgroundColor: theme.colors.neutral[100],
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },
  cancelButtonText: {
    color: theme.colors.text.primary,
  },
  confirmButton: {
    backgroundColor: theme.colors.error[600],
  },
  confirmButtonText: {
    color: theme.colors.text.inverse,
  },
});

export default Modal;