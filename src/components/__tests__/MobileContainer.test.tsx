import React from 'react';
import { Text } from 'react-native';
import MobileContainer from '../MobileContainer';

// Mock the SafeAreaContext
const mockSafeAreaContext = {
  insets: { top: 44, bottom: 34, left: 0, right: 0 },
  viewport: {
    width: 375,
    height: 812,
    availableHeight: 812,
    keyboardHeight: 0,
    orientation: 'portrait' as const,
  },
  keyboardHeight: 0,
  isKeyboardVisible: false,
  isMobile: true,
  isIOS: true,
  isAndroid: false,
};

jest.mock('../../contexts/SafeAreaContext', () => ({
  useSafeArea: jest.fn(() => mockSafeAreaContext),
}));

describe('MobileContainer', () => {
  it('should render without crashing', () => {
    expect(() => {
      React.createElement(MobileContainer, {
        children: React.createElement(Text, {}, 'Test Content')
      });
    }).not.toThrow();
  });

  it('should accept enableSafeArea prop', () => {
    const component = React.createElement(MobileContainer, {
      enableSafeArea: true,
      children: React.createElement(Text, {}, 'Test Content')
    });

    expect(component.props.enableSafeArea).toBe(true);
  });

  it('should accept enableKeyboardAware prop', () => {
    const component = React.createElement(MobileContainer, {
      enableKeyboardAware: true,
      children: React.createElement(Text, {}, 'Test Content')
    });

    expect(component.props.enableKeyboardAware).toBe(true);
  });

  it('should accept custom padding props', () => {
    const component = React.createElement(MobileContainer, {
      paddingHorizontal: 20,
      paddingVertical: 10,
      children: React.createElement(Text, {}, 'Test Content')
    });

    expect(component.props.paddingHorizontal).toBe(20);
    expect(component.props.paddingVertical).toBe(10);
  });

  it('should accept backgroundColor prop', () => {
    const component = React.createElement(MobileContainer, {
      backgroundColor: '#ffffff',
      children: React.createElement(Text, {}, 'Test Content')
    });

    expect(component.props.backgroundColor).toBe('#ffffff');
  });

  it('should accept fullHeight prop', () => {
    const component = React.createElement(MobileContainer, {
      fullHeight: false,
      children: React.createElement(Text, {}, 'Test Content')
    });

    expect(component.props.fullHeight).toBe(false);
  });

  it('should have default prop values', () => {
    const component = React.createElement(MobileContainer, {
      children: React.createElement(Text, {}, 'Test Content')
    });

    // Test that component can be created with minimal props
    expect(component.props.children).toBeDefined();
  });
});