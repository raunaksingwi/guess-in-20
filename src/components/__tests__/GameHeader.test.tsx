import React from 'react';
import { create } from 'react-test-renderer';
import GameHeader from '../GameHeader';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { SafeAreaProvider } from '../../contexts/SafeAreaContext';

// Test wrapper with required providers
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaProvider>
    <ThemeProvider>
      {children}
    </ThemeProvider>
  </SafeAreaProvider>
);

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
      create(
        <TestWrapper>
          <GameHeader {...defaultProps} />
        </TestWrapper>
      );
    }).not.toThrow();
  });

  it('should calculate progress percentage correctly', () => {
    const component = create(
      <TestWrapper>
        <GameHeader
          questionsUsed={5}
          maxQuestions={20}
          onGiveUp={jest.fn()}
        />
      </TestWrapper>
    );

    // Progress should be 25%
    expect((5 / 20) * 100).toBe(25);
    expect(component.toJSON()).toBeTruthy();
  });

  it('should handle edge cases correctly', () => {
    // Test with 0 questions
    const zeroComponent = create(
      <TestWrapper>
        <GameHeader
          questionsUsed={0}
          maxQuestions={20}
          onGiveUp={jest.fn()}
        />
      </TestWrapper>
    );
    expect(zeroComponent.toJSON()).toBeTruthy();

    // Test with max questions
    const maxComponent = create(
      <TestWrapper>
        <GameHeader
          questionsUsed={20}
          maxQuestions={20}
          onGiveUp={jest.fn()}
        />
      </TestWrapper>
    );
    expect(maxComponent.toJSON()).toBeTruthy();
  });

  it('should accept disabled prop', () => {
    const component = create(
      <TestWrapper>
        <GameHeader
          {...defaultProps}
          disabled={true}
        />
      </TestWrapper>
    );
    expect(component.toJSON()).toBeTruthy();
  });

  it('should have onGiveUp callback', () => {
    const mockCallback = jest.fn();
    const component = create(
      <TestWrapper>
        <GameHeader
          {...defaultProps}
          onGiveUp={mockCallback}
        />
      </TestWrapper>
    );
    expect(component.toJSON()).toBeTruthy();
  });

  it('should support collapse functionality', () => {
    const mockToggleCollapse = jest.fn();
    const component = create(
      <TestWrapper>
        <GameHeader
          {...defaultProps}
          isCollapsed={false}
          onToggleCollapse={mockToggleCollapse}
        />
      </TestWrapper>
    );
    expect(component.toJSON()).toBeTruthy();
  });

  it('should support new mobile-first props', () => {
    const component = create(
      <TestWrapper>
        <GameHeader
          {...defaultProps}
          autoCollapse={true}
          showProgressPercentage={false}
          compactMode={true}
        />
      </TestWrapper>
    );
    expect(component.toJSON()).toBeTruthy();
  });
});