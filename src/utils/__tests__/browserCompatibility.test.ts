// Tests for browser compatibility utilities

import BrowserCompatibilityUtils, {
  getBrowserInfo,
  getFeatureSupport,
  getMobileBrowserQuirks,
  compareVersions,
  meetsMinimumVersion,
  isIOS,
  isAndroid,
  isSafari,
  isChrome,
  isMobile,
  supportsVisualViewport,
  supportsTouchEvents,
  needsViewportFix,
  needsKeyboardFix,
} from '../browserCompatibility';

// Mock window and navigator for testing
const mockWindow = (userAgent: string, platform: string = 'MacIntel') => {
  Object.defineProperty(window, 'navigator', {
    value: {
      userAgent,
      platform,
      maxTouchPoints: 0,
    },
    writable: true,
  });
};

const mockFeatures = (features: Partial<Window>) => {
  Object.assign(window, features);
};

describe('BrowserCompatibilityUtils', () => {
  beforeEach(() => {
    // Reset cached values before each test
    BrowserCompatibilityUtils.reset();
  });

  afterEach(() => {
    // Clean up mocks
    jest.restoreAllMocks();
  });

  describe('Browser Detection', () => {
    test('detects Safari on iOS', () => {
      mockWindow('Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1', 'iPhone');
      
      const browserInfo = getBrowserInfo();
      expect(browserInfo.name).toBe('safari');
      expect(browserInfo.isIOS).toBe(true);
      expect(browserInfo.isSafari).toBe(true);
      expect(browserInfo.isMobile).toBe(true);
    });

    test('detects Chrome on Android', () => {
      mockWindow('Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36', 'Linux armv7l');
      
      const browserInfo = getBrowserInfo();
      expect(browserInfo.name).toBe('chrome');
      expect(browserInfo.isAndroid).toBe(true);
      expect(browserInfo.isChrome).toBe(true);
      expect(browserInfo.isMobile).toBe(true);
    });

    test('detects Firefox on desktop', () => {
      mockWindow('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:91.0) Gecko/20100101 Firefox/91.0', 'Win32');
      
      const browserInfo = getBrowserInfo();
      expect(browserInfo.name).toBe('firefox');
      expect(browserInfo.isFirefox).toBe(true);
      expect(browserInfo.isMobile).toBe(false);
    });

    test('detects Samsung Internet', () => {
      mockWindow('Mozilla/5.0 (Linux; Android 11; SAMSUNG SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/14.2 Chrome/87.0.4280.141 Mobile Safari/537.36', 'Linux armv7l');
      
      const browserInfo = getBrowserInfo();
      expect(browserInfo.name).toBe('samsung');
      expect(browserInfo.isSamsung).toBe(true);
      expect(browserInfo.isMobile).toBe(true);
    });

    test('detects WebView on Android', () => {
      mockWindow('Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/91.0.4472.120 Mobile Safari/537.36 wv', 'Linux armv7l');
      
      const browserInfo = getBrowserInfo();
      expect(browserInfo.isWebView).toBe(true);
      expect(browserInfo.isAndroid).toBe(true);
    });

    test('detects iPad as iOS device', () => {
      mockWindow('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Safari/605.1.15', 'MacIntel');
      
      // Mock maxTouchPoints for iPad detection
      Object.defineProperty(window.navigator, 'maxTouchPoints', {
        value: 5,
        writable: true,
      });
      
      BrowserCompatibilityUtils.reset(); // Reset to pick up new navigator
      const browserInfo = getBrowserInfo();
      expect(browserInfo.isIOS).toBe(true);
    });
  });

  describe('Feature Detection', () => {
    test('detects Visual Viewport API support', () => {
      mockFeatures({ visualViewport: {} });
      
      const features = getFeatureSupport();
      expect(features.visualViewport).toBe(true);
      expect(supportsVisualViewport()).toBe(true);
    });

    test('detects touch events support', () => {
      Object.defineProperty(window, 'ontouchstart', {
        value: null,
        writable: true,
      });
      
      BrowserCompatibilityUtils.reset();
      const features = getFeatureSupport();
      expect(features.touchEvents).toBe(true);
      expect(supportsTouchEvents()).toBe(true);
    });

    test('detects service worker support', () => {
      Object.defineProperty(window.navigator, 'serviceWorker', {
        value: {},
        writable: true,
      });
      
      BrowserCompatibilityUtils.reset();
      const features = getFeatureSupport();
      expect(features.serviceWorker).toBe(true);
    });

    test('detects CSS custom properties support', () => {
      // Mock CSS.supports
      Object.defineProperty(window, 'CSS', {
        value: {
          supports: jest.fn().mockReturnValue(true),
        },
        writable: true,
      });
      
      BrowserCompatibilityUtils.reset();
      const features = getFeatureSupport();
      expect(features.cssCustomProperties).toBe(true);
    });

    test('handles missing features gracefully', () => {
      // Mock a minimal environment without features
      const originalWindow = global.window;
      const originalNavigator = global.navigator;
      const originalDocument = global.document;
      const originalCSS = (global as any).CSS;
      
      // Create minimal window/navigator/document without features
      (global as any).window = {};
      (global as any).navigator = {
        userAgent: 'test',
        platform: 'test',
      };
      (global as any).document = {
        createElement: jest.fn(() => ({
          getContext: jest.fn(() => null),
        })),
      };
      (global as any).CSS = undefined;
      
      BrowserCompatibilityUtils.reset();
      const features = getFeatureSupport();
      expect(features.visualViewport).toBe(false);
      expect(features.touchEvents).toBe(false);
      expect(features.serviceWorker).toBe(false);
      expect(features.webGL).toBe(false);
      expect(features.webGL2).toBe(false);
      expect(features.cssCustomProperties).toBe(false);
      
      // Restore original environment
      global.window = originalWindow;
      global.navigator = originalNavigator;
      global.document = originalDocument;
      (global as any).CSS = originalCSS;
    });
  });

  describe('Mobile Browser Quirks', () => {
    test('identifies Safari iOS quirks', () => {
      mockWindow('Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1', 'iPhone');
      
      const quirks = getMobileBrowserQuirks();
      expect(quirks.needsViewportFix).toBe(true);
      expect(quirks.needsKeyboardFix).toBe(true);
      expect(quirks.needsAudioFix).toBe(true);
      expect(quirks.hasHoverIssues).toBe(true);
      expect(needsViewportFix()).toBe(true);
      expect(needsKeyboardFix()).toBe(true);
    });

    test('identifies Android Chrome quirks', () => {
      mockWindow('Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36', 'Linux armv7l');
      
      const quirks = getMobileBrowserQuirks();
      expect(quirks.needsViewportFix).toBe(false);
      expect(quirks.hasHoverIssues).toBe(true);
    });

    test('identifies older iOS Safari issues', () => {
      mockWindow('Mozilla/5.0 (iPhone; CPU iPhone OS 12_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.0 Mobile/15E148 Safari/604.1', 'iPhone');
      
      const quirks = getMobileBrowserQuirks();
      expect(quirks.needsScrollFix).toBe(true);
      expect(quirks.needsTouchFix).toBe(true);
    });
  });

  describe('Version Comparison', () => {
    test('compares versions correctly', () => {
      expect(compareVersions('15.0', '14.0')).toBe(1);
      expect(compareVersions('14.0', '15.0')).toBe(-1);
      expect(compareVersions('15.0', '15.0')).toBe(0);
      expect(compareVersions('15.0.1', '15.0')).toBe(1);
      expect(compareVersions('15.0', '15.0.1')).toBe(-1);
    });

    test('checks minimum version requirements', () => {
      mockWindow('Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1', 'iPhone');
      
      expect(meetsMinimumVersion('14.0')).toBe(true);
      expect(meetsMinimumVersion('15.0')).toBe(true);
      expect(meetsMinimumVersion('16.0')).toBe(false);
    });
  });

  describe('Convenience Functions', () => {
    test('provides correct convenience function results', () => {
      mockWindow('Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1', 'iPhone');
      
      expect(isIOS()).toBe(true);
      expect(isAndroid()).toBe(false);
      expect(isSafari()).toBe(true);
      expect(isChrome()).toBe(false);
      expect(isMobile()).toBe(true);
    });
  });

  describe('Server-Side Rendering', () => {
    test('handles undefined window gracefully', () => {
      const originalWindow = global.window;
      delete (global as any).window;
      
      BrowserCompatibilityUtils.reset();
      
      const browserInfo = getBrowserInfo();
      expect(browserInfo.name).toBe('unknown');
      expect(browserInfo.isMobile).toBe(false);
      
      const features = getFeatureSupport();
      expect(features.visualViewport).toBe(false);
      expect(features.touchEvents).toBe(false);
      
      // Restore window
      global.window = originalWindow;
    });
  });
});