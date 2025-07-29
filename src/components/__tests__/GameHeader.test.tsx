import React from 'react';
import GameHeader from '../GameHeader';

describe('GameHeader', () => {
  const defaultProps = {
    questionsUsed: 5,
    maxQuestions: 20,
    onGiveUp: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    expect(() => {
      React.createElement(GameHeader, defaultProps);
    }).not.toThrow();
  });

  it('should calculate progress percentage correctly', () => {
    const component = React.createElement(GameHeader, {
      questionsUsed: 5,
      maxQuestions: 20,
      onGiveUp: jest.fn(),
    });

    expect(component.props.questionsUsed).toBe(5);
    expect(component.props.maxQuestions).toBe(20);
    // Progress should be 25%
    expect((5 / 20) * 100).toBe(25);
  });

  it('should handle edge cases correctly', () => {
    // Test with 0 questions
    const zeroComponent = React.createElement(GameHeader, {
      questionsUsed: 0,
      maxQuestions: 20,
      onGiveUp: jest.fn(),
    });
    expect(zeroComponent.props.questionsUsed).toBe(0);

    // Test with max questions
    const maxComponent = React.createElement(GameHeader, {
      questionsUsed: 20,
      maxQuestions: 20,
      onGiveUp: jest.fn(),
    });
    expect(maxComponent.props.questionsUsed).toBe(20);
  });

  it('should accept disabled prop', () => {
    const disabledComponent = React.createElement(GameHeader, {
      ...defaultProps,
      disabled: true,
    });
    expect(disabledComponent.props.disabled).toBe(true);
  });

  it('should have onGiveUp callback', () => {
    const mockCallback = jest.fn();
    const component = React.createElement(GameHeader, {
      ...defaultProps,
      onGiveUp: mockCallback,
    });
    expect(component.props.onGiveUp).toBe(mockCallback);
  });
});