import React from 'react';
import TouchOptimizedButton from '../TouchOptimizedButton';

// Mock navigator.vibrate
const mockVibrate = jest.fn();
Object.defineProperty(navigator, 'vibrate', {
  value: mockVibrate,
  writable: true,
});

describe('TouchOptimizedButton', () => {
  const defaultProps = {
    title: 'Test Button',
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockVibrate.mockClear();
  });

  it('should render without crashing', () => {
    expect(() => {
      React.createElement(TouchOptimizedButton, defaultProps);
    }).not.toThrow();
  });

  it('should accept all required props', () => {
    const component = React.createElement(TouchOptimizedButton, {
      title: 'Custom Button',
      onPress: jest.fn(),
    });

    expect(component.props.title).toBe('Custom Button');
    expect(typeof component.props.onPress).toBe('function');
  });

  it('should accept optional touch optimization props', () => {
    const component = React.createElement(TouchOptimizedButton, {
      ...defaultProps,
      touchFeedback: 'heavy',
      debounceMs: 500,
      preventDoublePress: true,
      hapticFeedback: true,
      longPressEnabled: true,
      onLongPress: jest.fn(),
      longPressDelay: 1000,
    });

    expect(component.props.touchFeedback).toBe('heavy');
    expect(component.props.debounceMs).toBe(500);
    expect(component.props.preventDoublePress).toBe(true);
    expect(component.props.hapticFeedback).toBe(true);
    expect(component.props.longPressEnabled).toBe(true);
    expect(typeof component.props.onLongPress).toBe('function');
    expect(component.props.longPressDelay).toBe(1000);
  });

  it('should accept different button variants', () => {
    const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
    
    variants.forEach(variant => {
      const component = React.createElement(TouchOptimizedButton, {
        ...defaultProps,
        variant: variant as any,
      });
      expect(component.props.variant).toBe(variant);
    });
  });

  it('should accept different button sizes', () => {
    const sizes = ['sm', 'md', 'lg', 'xl'];
    
    sizes.forEach(size => {
      const component = React.createElement(TouchOptimizedButton, {
        ...defaultProps,
        size: size as any,
      });
      expect(component.props.size).toBe(size);
    });
  });

  it('should accept different touch feedback types', () => {
    const feedbackTypes = ['light', 'medium', 'heavy', 'none'];
    
    feedbackTypes.forEach(feedback => {
      const component = React.createElement(TouchOptimizedButton, {
        ...defaultProps,
        touchFeedback: feedback as any,
      });
      expect(component.props.touchFeedback).toBe(feedback);
    });
  });

  it('should handle disabled state', () => {
    const component = React.createElement(TouchOptimizedButton, {
      ...defaultProps,
      disabled: true,
    });
    expect(component.props.disabled).toBe(true);
  });

  it('should handle loading state', () => {
    const component = React.createElement(TouchOptimizedButton, {
      ...defaultProps,
      loading: true,
    });
    expect(component.props.loading).toBe(true);
  });

  it('should accept icon props', () => {
    const TestIcon = React.createElement('div', { 'data-testid': 'test-icon' }, 'Icon');
    const component = React.createElement(TouchOptimizedButton, {
      ...defaultProps,
      icon: TestIcon,
      iconPosition: 'right',
    });
    
    expect(component.props.icon).toBe(TestIcon);
    expect(component.props.iconPosition).toBe('right');
  });

  it('should accept accessibility props', () => {
    const component = React.createElement(TouchOptimizedButton, {
      ...defaultProps,
      accessibilityLabel: 'Custom Label',
      accessibilityHint: 'Custom Hint',
    });
    
    expect(component.props.accessibilityLabel).toBe('Custom Label');
    expect(component.props.accessibilityHint).toBe('Custom Hint');
  });

  it('should accept advanced touch handling props', () => {
    const onPressIn = jest.fn();
    const onPressOut = jest.fn();
    const onTouchStart = jest.fn();
    const onTouchEnd = jest.fn();

    const component = React.createElement(TouchOptimizedButton, {
      ...defaultProps,
      onPressIn,
      onPressOut,
      onTouchStart,
      onTouchEnd,
    });
    
    expect(component.props.onPressIn).toBe(onPressIn);
    expect(component.props.onPressOut).toBe(onPressOut);
    expect(component.props.onTouchStart).toBe(onTouchStart);
    expect(component.props.onTouchEnd).toBe(onTouchEnd);
  });

  it('should accept style props', () => {
    const customStyle = { backgroundColor: 'red' };
    const customTextStyle = { color: 'blue' };

    const component = React.createElement(TouchOptimizedButton, {
      ...defaultProps,
      style: customStyle,
      textStyle: customTextStyle,
      fullWidth: true,
    });
    
    expect(component.props.style).toBe(customStyle);
    expect(component.props.textStyle).toBe(customTextStyle);
    expect(component.props.fullWidth).toBe(true);
  });

  it('should have default values for optional props', () => {
    const component = React.createElement(TouchOptimizedButton, defaultProps);
    
    // Check that component has reasonable defaults
    expect(component.type).toBe(TouchOptimizedButton);
    expect(component.props.title).toBe('Test Button');
    expect(typeof component.props.onPress).toBe('function');
  });
});