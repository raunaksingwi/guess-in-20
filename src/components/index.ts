// Export all components for easy imports
export { default as Button } from './Button';
export { default as TouchOptimizedButton } from './TouchOptimizedButton';
export { default as Card } from './Card';
export { default as ChatInterface } from './ChatInterface';
export { default as GameHeader } from './GameHeader';
export { default as AudioManager } from './AudioManager';
export { default as AudioEffectsManager } from './AudioEffectsManager';
export { default as VoiceInput } from './VoiceInput';
export { default as MessageSkeleton } from './MessageSkeleton';
export { default as ErrorBoundary } from './ErrorBoundary';
export { default as ErrorMessage } from './ErrorMessage';
export { default as ThemeTransition } from './ThemeTransition';
export { default as MobileContainer } from './MobileContainer';
export { default as KeyboardAwareContainer, KeyboardAwareInput } from './KeyboardAwareContainer';

// Mobile-specific UI components
export { default as MobileModal } from './MobileModal';
export { default as MobileLoadingState } from './MobileLoadingState';
export { default as MobileErrorMessage } from './MobileErrorMessage';
export { default as MobileErrorDisplay } from './MobileErrorDisplay';
export { default as MobileErrorRecoverySystem } from './MobileErrorRecoverySystem';
export { default as MobileTextInput } from './MobileTextInput';
export { default as MobileButton } from './MobileButton';

// Icon exports
export * from './icons';

// Type exports
export type { ButtonVariant, ButtonSize } from './Button';
export type { TouchFeedbackType, ButtonVariant as TouchButtonVariant, ButtonSize as TouchButtonSize } from './TouchOptimizedButton';
export type { CardVariant, CardSize } from './Card';
export type { MobileContainerProps } from './MobileContainer';
export type { KeyboardAwareContainerProps, KeyboardAwareInputProps } from './KeyboardAwareContainer';

// Mobile component type exports
export type { MobileModalVariant, MobileModalSize } from './MobileModal';
export type { LoadingVariant, LoadingSize } from './MobileLoadingState';
export type { ErrorVariant, ErrorPosition } from './MobileErrorMessage';
export type { MobileErrorVariant, MobileErrorPosition } from './MobileErrorDisplay';
export type { InputVariant, InputSize, KeyboardType } from './MobileTextInput';
export type { MobileButtonVariant, MobileButtonSize, MobileButtonShape, TouchFeedbackType as MobileTouchFeedbackType } from './MobileButton';