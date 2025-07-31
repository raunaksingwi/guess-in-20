import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsive } from '../hooks/useResponsive';
import { useSafeArea } from '../contexts/SafeAreaContext';
import { useKeyboardHandler } from '../hooks/useKeyboardHandler';
import { touchableStyles, accessibilityHelpers, touchFeedback } from '../utils/touchUtils';

export type InputVariant = 'default' | 'outlined' | 'filled' | 'underlined';
export type InputSize = 'sm' | 'md' | 'lg';
export type KeyboardType = 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'url' | 'search';

interface MobileTextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  helperText?: string;
  errorText?: string;
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  keyboardType?: KeyboardType;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  autoFocus?: boolean;
  secureTextEntry?: boolean;
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  style?: any;
  inputStyle?: any;
  
  // Mobile-specific props
  enableKeyboardAvoidance?: boolean;
  showCharacterCount?: boolean;
  clearButtonMode?: 'never' | 'while-editing' | 'unless-editing' | 'always';
  selectTextOnFocus?: boolean;
  spellCheck?: boolean;
}

const MobileTextInput: React.FC<MobileTextInputProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  helperText,
  errorText,
  variant = 'outlined',
  size = 'md',
  disabled = false,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoCorrect = true,
  autoFocus = false,
  secureTextEntry = false,
  returnKeyType = 'done',
  onSubmitEditing,
  onFocus,
  onBlur,
  leftIcon,
  rightIcon,
  onRightIconPress,
  style,
  inputStyle,
  enableKeyboardAvoidance = true,
  showCharacterCount = false,
  clearButtonMode = 'while-editing',
  selectTextOnFocus = false,
  spellCheck = true,
}) => {
  const { theme } = useTheme();
  const { deviceType } = useResponsive();
  const { insets } = useSafeArea();
  const { keyboardVisible, keyboardHeight } = useKeyboardHandler();

  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Animation values
  const labelAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;
  const errorAnim = useRef(new Animated.Value(0)).current;

  const styles = createStyles(theme, variant, size, deviceType, isFocused, !!errorText, disabled);

  // Animate label position
  useEffect(() => {
    Animated.timing(labelAnim, {
      toValue: isFocused || value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, value, labelAnim]);

  // Animate border color
  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, borderAnim]);

  // Animate error state
  useEffect(() => {
    Animated.timing(errorAnim, {
      toValue: errorText ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [errorText, errorAnim]);

  const handleFocus = () => {
    setIsFocused(true);
    touchFeedback.smartTrigger('light');
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const handleClear = () => {
    onChangeText('');
    touchFeedback.smartTrigger('light');
    inputRef.current?.focus();
  };

  const handleRightIconPress = () => {
    touchFeedback.smartTrigger('medium');
    onRightIconPress?.();
  };

  const shouldShowClearButton = () => {
    if (clearButtonMode === 'never' || disabled) return false;
    if (clearButtonMode === 'always') return !!value;
    if (clearButtonMode === 'while-editing') return isFocused && !!value;
    if (clearButtonMode === 'unless-editing') return !isFocused && !!value;
    return false;
  };

  const getKeyboardTypeForPlatform = (): any => {
    // Map our simplified keyboard types to platform-specific ones
    const keyboardMap: Record<KeyboardType, any> = {
      'default': 'default',
      'email-address': 'email-address',
      'numeric': Platform.OS === 'ios' ? 'number-pad' : 'numeric',
      'phone-pad': 'phone-pad',
      'url': 'url',
      'search': Platform.OS === 'ios' ? 'web-search' : 'default',
    };
    return keyboardMap[keyboardType] || 'default';
  };

  const renderLabel = () => {
    if (!label) return null;

    const animatedLabelStyle = {
      transform: [
        {
          translateY: labelAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -24],
          }),
        },
        {
          scale: labelAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0.85],
          }),
        },
      ],
    };

    return (
      <Animated.Text
        style={[
          styles.label,
          animatedLabelStyle,
          isFocused && styles.labelFocused,
          errorText && styles.labelError,
        ]}
      >
        {label}
      </Animated.Text>
    );
  };

  const renderHelperText = () => {
    if (!helperText && !errorText && !showCharacterCount) return null;

    return (
      <View style={styles.helperContainer}>
        <View style={styles.helperTextContainer}>
          {errorText ? (
            <Animated.Text
              style={[
                styles.helperText,
                styles.errorText,
                { opacity: errorAnim },
              ]}
            >
              {errorText}
            </Animated.Text>
          ) : helperText ? (
            <Text style={styles.helperText}>{helperText}</Text>
          ) : null}
        </View>
        {showCharacterCount && maxLength && (
          <Text style={[
            styles.characterCount,
            value.length > maxLength * 0.9 && styles.characterCountWarning,
            value.length >= maxLength && styles.characterCountError,
          ]}>
            {value.length}/{maxLength}
          </Text>
        )}
      </View>
    );
  };

  const animatedBorderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      errorText ? theme.colors.error[500] : theme.colors.border.medium,
      errorText ? theme.colors.error[600] : theme.colors.primary[500],
    ],
  });

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          styles.inputContainer,
          variant === 'outlined' && {
            borderColor: animatedBorderColor,
          },
          variant === 'underlined' && {
            borderBottomColor: animatedBorderColor,
          },
        ]}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {renderLabel()}
        
        <View style={styles.inputWrapper}>
          {leftIcon && (
            <View style={styles.leftIconContainer}>
              {leftIcon}
            </View>
          )}
          
          <TextInput
            ref={inputRef}
            style={[styles.textInput, inputStyle]}
            value={value}
            onChangeText={onChangeText}
            placeholder={isFocused || !label ? placeholder : ''}
            placeholderTextColor={theme.colors.text.tertiary}
            editable={!disabled}
            multiline={multiline}
            numberOfLines={multiline ? numberOfLines : 1}
            maxLength={maxLength}
            keyboardType={getKeyboardTypeForPlatform()}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            autoFocus={autoFocus}
            secureTextEntry={secureTextEntry}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            onFocus={handleFocus}
            onBlur={handleBlur}
            selectTextOnFocus={selectTextOnFocus}
            spellCheck={spellCheck}
            {...accessibilityHelpers.textInput(label || placeholder || 'Text input', helperText)}
          />
          
          {(shouldShowClearButton() || rightIcon) && (
            <View style={styles.rightIconContainer}>
              {shouldShowClearButton() && (
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={handleClear}
                  {...accessibilityHelpers.button('Clear', 'Clear input text')}
                >
                  <Text style={styles.clearButtonText}>✕</Text>
                </TouchableOpacity>
              )}
              {rightIcon && (
                <TouchableOpacity
                  style={styles.rightIconButton}
                  onPress={handleRightIconPress}
                  disabled={!onRightIconPress}
                >
                  {rightIcon}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </Animated.View>
      
      {renderHelperText()}
    </View>
  );
};

const createStyles = (
  theme: any,
  variant: InputVariant,
  size: InputSize,
  deviceType: any,
  isFocused: boolean,
  hasError: boolean,
  disabled: boolean
) => {
  // Size configurations
  const sizeConfig = {
    sm: {
      height: 40,
      fontSize: theme.typography.fontSizes.sm,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      borderRadius: theme.borderRadius.md,
    },
    md: {
      height: 48,
      fontSize: theme.typography.fontSizes.base,
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[3],
      borderRadius: theme.borderRadius.lg,
    },
    lg: {
      height: 56,
      fontSize: theme.typography.fontSizes.lg,
      paddingHorizontal: theme.spacing[5],
      paddingVertical: theme.spacing[4],
      borderRadius: theme.borderRadius.xl,
    },
  };

  const config = sizeConfig[size];

  // Variant-specific styles
  const getVariantStyles = () => {
    switch (variant) {
      case 'outlined':
        return {
          borderWidth: 2,
          borderColor: hasError 
            ? theme.colors.error[500] 
            : isFocused 
              ? theme.colors.primary[500] 
              : theme.colors.border.medium,
          backgroundColor: disabled 
            ? theme.colors.neutral[50] 
            : theme.colors.background.primary,
        };
      case 'filled':
        return {
          borderWidth: 0,
          backgroundColor: disabled 
            ? theme.colors.neutral[100] 
            : isFocused 
              ? theme.colors.background.primary 
              : theme.colors.neutral[50],
          borderBottomWidth: 2,
          borderBottomColor: hasError 
            ? theme.colors.error[500] 
            : isFocused 
              ? theme.colors.primary[500] 
              : theme.colors.border.medium,
        };
      case 'underlined':
        return {
          borderWidth: 0,
          backgroundColor: 'transparent',
          borderBottomWidth: 2,
          borderBottomColor: hasError 
            ? theme.colors.error[500] 
            : isFocused 
              ? theme.colors.primary[500] 
              : theme.colors.border.medium,
          borderRadius: 0,
        };
      default:
        return {
          borderWidth: 1,
          borderColor: hasError 
            ? theme.colors.error[500] 
            : theme.colors.border.light,
          backgroundColor: disabled 
            ? theme.colors.neutral[50] 
            : theme.colors.background.primary,
        };
    }
  };

  return StyleSheet.create({
    container: {
      marginVertical: theme.spacing[2],
    },
    inputContainer: {
      position: 'relative',
      minHeight: config.height,
      borderRadius: config.borderRadius,
      ...getVariantStyles(),
      ...theme.shadows.sm,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: config.height,
      paddingHorizontal: config.paddingHorizontal,
    },
    textInput: {
      flex: 1,
      fontFamily: theme.typography.fontFamily,
      fontSize: config.fontSize,
      fontWeight: theme.typography.fontWeights.normal,
      color: disabled ? theme.colors.text.muted : theme.colors.text.primary,
      paddingVertical: config.paddingVertical,
      paddingHorizontal: 0,
      textAlignVertical: 'top',
      // Web-specific optimizations
      outlineStyle: 'none',
      WebkitTapHighlightColor: 'transparent',
    },
    
    // Label styles
    label: {
      position: 'absolute',
      left: config.paddingHorizontal,
      top: config.height / 2 - config.fontSize / 2,
      fontFamily: theme.typography.fontFamily,
      fontSize: config.fontSize,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.secondary,
      backgroundColor: theme.colors.background.primary,
      paddingHorizontal: theme.spacing[1],
      zIndex: 1,
    },
    labelFocused: {
      color: theme.colors.primary[600],
      fontWeight: theme.typography.fontWeights.medium,
    },
    labelError: {
      color: theme.colors.error[600],
    },
    
    // Icon containers
    leftIconContainer: {
      marginRight: theme.spacing[2],
      alignItems: 'center',
      justifyContent: 'center',
    },
    rightIconContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: theme.spacing[2],
      gap: theme.spacing[1],
    },
    clearButton: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.colors.neutral[200],
      alignItems: 'center',
      justifyContent: 'center',
    },
    clearButtonText: {
      fontSize: 12,
      color: theme.colors.text.secondary,
      fontWeight: theme.typography.fontWeights.medium,
    },
    rightIconButton: {
      padding: theme.spacing[1],
      alignItems: 'center',
      justifyContent: 'center',
    },
    
    // Helper text styles
    helperContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginTop: theme.spacing[1],
      paddingHorizontal: theme.spacing[1],
    },
    helperTextContainer: {
      flex: 1,
    },
    helperText: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.xs,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.secondary,
      lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.xs,
    },
    errorText: {
      color: theme.colors.error[600],
      fontWeight: theme.typography.fontWeights.medium,
    },
    characterCount: {
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.fontSizes.xs,
      fontWeight: theme.typography.fontWeights.normal,
      color: theme.colors.text.tertiary,
      marginLeft: theme.spacing[2],
    },
    characterCountWarning: {
      color: theme.colors.warning[600],
    },
    characterCountError: {
      color: theme.colors.error[600],
      fontWeight: theme.typography.fontWeights.medium,
    },
  });
};

export default MobileTextInput;