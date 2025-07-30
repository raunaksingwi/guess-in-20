// Jest setup file for React Native Web testing

// Mock console methods to reduce noise in tests
const originalConsole = global.console;
global.console = {
  ...originalConsole,
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
};

// Mock react-native-svg for testing
jest.mock('react-native-svg', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ children, ...props }: any) => React.createElement('svg', props, children),
    Svg: ({ children, ...props }: any) => React.createElement('svg', props, children),
    Path: (props: any) => React.createElement('path', props),
    Circle: (props: any) => React.createElement('circle', props),
    Rect: (props: any) => React.createElement('rect', props),
    Line: (props: any) => React.createElement('line', props),
    G: ({ children, ...props }: any) => React.createElement('g', props, children),
  };
});