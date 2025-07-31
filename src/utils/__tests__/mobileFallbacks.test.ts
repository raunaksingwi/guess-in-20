// Tests for mobile fallbacks utilities

import {
  VisualViewportFallback,
  TouchEventsFallback,
  LocalStorageFallback,
  CSSCustomPropertiesFallback,
  DynamicViewportFallback,
  SafariIOSFixes,
  ClickDelayFix,
  initializeMobileFallbacks,
} from '../mobileFallbacks';

// Mock browser compatibility functions
jest.mock('../browserCompatibility', () => ({
  getBrowserInfo: jest.fn(() => ({
    name: 'safari',
    version: '15.0',
    isIOS: true,
    isSafari: true,
    isMobile: true,
  })),
  getFeatureSupport: jest.fn(() => ({
    visualViewport: false,
    touchEvents: true,
    localStorage: true,
    cssCustomProperties: false,
    cssDynamicViewport: false,
  })),
  getMobileBrowserQuirks: jest.fn(() => ({
    hasClickDelay: true,
  })),
  isIOS: jest.fn(() => true),
  isSafari: jest.fn(() => true),
  supportsVisualViewport: jest.fn(() => false),
  supportsTouchEvents: jest.fn(() => true),
  supportsLocalStorage: jest.fn(() => true),
  supportsCSSCustomProperties: jest.fn(() => false),
  supportsDynamicViewport: jest.fn(() => false),
}));

describe('VisualViewportFallback', () => {
  beforeEach(() => {
    // Mock window dimensions
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 800,
    });
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 400,
    });
  });

  test('initializes with current dimensions', () => {
    VisualViewportFallback.initialize();
    
    expect(VisualViewportFallback.height).toBe(800);
    expect(VisualViewportFallback.width).toBe(400);
  });

  test('updates dimensions on resize', () => {
    VisualViewportFallback.initialize();
    
    const mockListener = jest.fn();
    VisualViewportFallback.addEventListener('resize', mockListener);
    
    // Simulate resize
    Object.defineProperty(window, 'innerHeight', { value: 600 });
    Object.defineProperty(window, 'innerWidth', { value: 300 });
    
    window.dispatchEvent(new Event('resize'));
    
    expect(VisualViewportFallback.height).toBe(600);
    expect(VisualViewportFallback.width).toBe(300);
    expect(mockListener).toHaveBeenCalled();
  });

  test('handles orientation change', (done) => {
    VisualViewportFallback.initialize();
    
    const mockListener = jest.fn();
    VisualViewportFallback.addEventListener('resize', mockListener);
    
    // Simulate orientation change
    Object.defineProperty(window, 'innerHeight', { value: 400 });
    Object.defineProperty(window, 'innerWidth', { value: 800 });
    
    window.dispatchEvent(new Event('orientationchange'));
    
    // Wait for timeout
    setTimeout(() => {
      expect(mockListener).toHaveBeenCalled();
      done();
    }, 150);
  });
});

describe('TouchEventsFallback', () => {
  test('uses touch events when supported', () => {
    const element = document.createElement('div');
    const handlers = {
      onTouchStart: jest.fn(),
      onTouchMove: jest.fn(),
      onTouchEnd: jest.fn(),
    };
    
    const cleanup = TouchEventsFallback.addTouchEventListeners(element, handlers);
    
    // Simulate touch events
    element.dispatchEvent(new TouchEvent('touchstart'));
    element.dispatchEvent(new TouchEvent('touchmove'));
    element.dispatchEvent(new TouchEvent('touchend'));
    
    expect(handlers.onTouchStart).toHaveBeenCalled();
    expect(handlers.onTouchMove).toHaveBeenCalled();
    expect(handlers.onTouchEnd).toHaveBeenCalled();
    
    cleanup();
  });

  test('falls back to mouse events when touch not supported', () => {
    // Mock touch events as not supported
    const mockSupports = require('../browserCompatibility');
    mockSupports.supportsTouchEvents.mockReturnValue(false);
    
    const element = document.createElement('div');
    const handlers = {
      onTouchStart: jest.fn(),
      onTouchMove: jest.fn(),
      onTouchEnd: jest.fn(),
    };
    
    const cleanup = TouchEventsFallback.addTouchEventListeners(element, handlers);
    
    // Simulate mouse events
    element.dispatchEvent(new MouseEvent('mousedown'));
    element.dispatchEvent(new MouseEvent('mousemove'));
    element.dispatchEvent(new MouseEvent('mouseup'));
    
    expect(handlers.onTouchStart).toHaveBeenCalled();
    expect(handlers.onTouchMove).toHaveBeenCalled();
    expect(handlers.onTouchEnd).toHaveBeenCalled();
    
    cleanup();
  });
});

describe('LocalStorageFallback', () => {
  test('uses localStorage when supported', () => {
    const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
    const getItemSpy = jest.spyOn(Storage.prototype, 'getItem');
    
    LocalStorageFallback.setItem('test', 'value');
    const result = LocalStorageFallback.getItem('test');
    
    expect(setItemSpy).toHaveBeenCalledWith('test', 'value');
    expect(getItemSpy).toHaveBeenCalledWith('test');
    
    setItemSpy.mockRestore();
    getItemSpy.mockRestore();
  });

  test('falls back to memory storage when localStorage fails', () => {
    // Mock localStorage as not supported
    const mockSupports = require('../browserCompatibility');
    mockSupports.supportsLocalStorage.mockReturnValue(false);
    
    LocalStorageFallback.setItem('test', 'value');
    const result = LocalStorageFallback.getItem('test');
    
    expect(result).toBe('value');
  });

  test('handles memory storage operations', () => {
    const mockSupports = require('../browserCompatibility');
    mockSupports.supportsLocalStorage.mockReturnValue(false);
    
    LocalStorageFallback.setItem('key1', 'value1');
    LocalStorageFallback.setItem('key2', 'value2');
    
    expect(LocalStorageFallback.getItem('key1')).toBe('value1');
    expect(LocalStorageFallback.getItem('key2')).toBe('value2');
    expect(LocalStorageFallback.length).toBe(2);
    
    LocalStorageFallback.removeItem('key1');
    expect(LocalStorageFallback.getItem('key1')).toBeNull();
    expect(LocalStorageFallback.length).toBe(1);
    
    LocalStorageFallback.clear();
    expect(LocalStorageFallback.length).toBe(0);
  });
});

describe('CSSCustomPropertiesFallback', () => {
  test('uses native CSS custom properties when supported', () => {
    const mockSupports = require('../browserCompatibility');
    mockSupports.supportsCSSCustomProperties.mockReturnValue(true);
    
    const element = document.createElement('div');
    const setPropertySpy = jest.spyOn(element.style, 'setProperty');
    
    CSSCustomPropertiesFallback.setProperty('--test-color', 'red', element);
    
    expect(setPropertySpy).toHaveBeenCalledWith('--test-color', 'red');
    
    setPropertySpy.mockRestore();
  });

  test('applies fallback styles when custom properties not supported', () => {
    const mockSupports = require('../browserCompatibility');
    mockSupports.supportsCSSCustomProperties.mockReturnValue(false);
    
    const element = document.createElement('div');
    const setPropertySpy = jest.spyOn(element.style, 'setProperty');
    
    CSSCustomPropertiesFallback.setProperty('--primary-color', 'blue', element);
    
    expect(setPropertySpy).toHaveBeenCalledWith('color', 'blue');
    expect(setPropertySpy).toHaveBeenCalledWith('border-color', 'blue');
    
    setPropertySpy.mockRestore();
  });
});

describe('DynamicViewportFallback', () => {
  test('initializes viewport units', () => {
    Object.defineProperty(window, 'innerHeight', { value: 800 });
    Object.defineProperty(window, 'innerWidth', { value: 400 });
    
    const setPropertySpy = jest.spyOn(document.documentElement.style, 'setProperty');
    
    DynamicViewportFallback.initialize();
    
    expect(setPropertySpy).toHaveBeenCalledWith('--dvh', '8px'); // 800 * 0.01
    expect(setPropertySpy).toHaveBeenCalledWith('--dvw', '4px'); // 400 * 0.01
    
    setPropertySpy.mockRestore();
  });

  test('updates on resize', () => {
    DynamicViewportFallback.initialize();
    
    Object.defineProperty(window, 'innerHeight', { value: 600 });
    Object.defineProperty(window, 'innerWidth', { value: 300 });
    
    const setPropertySpy = jest.spyOn(document.documentElement.style, 'setProperty');
    
    window.dispatchEvent(new Event('resize'));
    
    expect(setPropertySpy).toHaveBeenCalledWith('--dvh', '6px'); // 600 * 0.01
    expect(setPropertySpy).toHaveBeenCalledWith('--dvw', '3px'); // 300 * 0.01
    
    setPropertySpy.mockRestore();
  });
});

describe('SafariIOSFixes', () => {
  test('applies viewport fix for Safari iOS', () => {
    const viewport = document.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1.0';
    document.head.appendChild(viewport);
    
    SafariIOSFixes.applyViewportFix();
    
    expect(viewport.content).toContain('maximum-scale=1.0');
    expect(viewport.content).toContain('user-scalable=no');
    expect(viewport.content).toContain('viewport-fit=cover');
    
    document.head.removeChild(viewport);
  });

  test('fixes input font sizes to prevent zoom', () => {
    const input = document.createElement('input');
    input.style.fontSize = '14px';
    document.body.appendChild(input);
    
    SafariIOSFixes.applyViewportFix();
    
    expect(input.style.fontSize).toBe('16px');
    
    document.body.removeChild(input);
  });

  test('applies scroll behavior fixes', () => {
    SafariIOSFixes.fixScrollBehavior();
    
    expect(document.body.style.webkitOverflowScrolling).toBe('touch');
  });
});

describe('ClickDelayFix', () => {
  test('initializes click delay fix', () => {
    const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
    
    ClickDelayFix.initialize();
    
    expect(addEventListenerSpy).toHaveBeenCalledWith('touchstart', expect.any(Function), { passive: true });
    expect(addEventListenerSpy).toHaveBeenCalledWith('touchend', expect.any(Function), { passive: false });
    
    addEventListenerSpy.mockRestore();
  });
});

describe('initializeMobileFallbacks', () => {
  test('initializes all fallbacks', () => {
    const initSpy = jest.spyOn(VisualViewportFallback, 'initialize');
    const dynamicInitSpy = jest.spyOn(DynamicViewportFallback, 'initialize');
    
    initializeMobileFallbacks();
    
    expect(initSpy).toHaveBeenCalled();
    expect(dynamicInitSpy).toHaveBeenCalled();
    
    initSpy.mockRestore();
    dynamicInitSpy.mockRestore();
  });
});