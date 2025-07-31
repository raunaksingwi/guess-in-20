// Browser compatibility utilities for mobile-first design
// Provides browser detection, feature testing, and fallbacks

export interface BrowserInfo {
  name: string;
  version: string;
  engine: string;
  platform: string;
  isMobile: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isSafari: boolean;
  isChrome: boolean;
  isFirefox: boolean;
  isSamsung: boolean;
  isWebView: boolean;
}

export interface FeatureSupport {
  visualViewport: boolean;
  intersectionObserver: boolean;
  resizeObserver: boolean;
  webGL: boolean;
  webGL2: boolean;
  serviceWorker: boolean;
  pushNotifications: boolean;
  webShare: boolean;
  deviceMotion: boolean;
  touchEvents: boolean;
  pointerEvents: boolean;
  cssCustomProperties: boolean;
  cssGrid: boolean;
  cssFlexbox: boolean;
  cssViewportUnits: boolean;
  cssDynamicViewport: boolean;
  webAudio: boolean;
  speechRecognition: boolean;
  speechSynthesis: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
  indexedDB: boolean;
  webWorkers: boolean;
  sharedArrayBuffer: boolean;
  webAssembly: boolean;
  passiveEventListeners: boolean;
  smoothScrolling: boolean;
}

export interface MobileBrowserQuirks {
  needsViewportFix: boolean;
  needsKeyboardFix: boolean;
  needsScrollFix: boolean;
  needsTouchFix: boolean;
  needsAudioFix: boolean;
  needsVideoFix: boolean;
  hasNotchSupport: boolean;
  hasHoverIssues: boolean;
  hasClickDelay: boolean;
  hasZoomIssues: boolean;
}

class BrowserCompatibilityUtils {
  private static _browserInfo: BrowserInfo | null = null;
  private static _featureSupport: FeatureSupport | null = null;
  private static _mobileBrowserQuirks: MobileBrowserQuirks | null = null;

  // Browser detection
  static getBrowserInfo(): BrowserInfo {
    if (this._browserInfo) {
      return this._browserInfo;
    }

    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return this._createDefaultBrowserInfo();
    }

    const userAgent = navigator.userAgent;
    const platform = navigator.platform;

    // Detect browser name and version
    let name = 'unknown';
    let version = '0';
    let engine = 'unknown';

    // Samsung Internet detection (must come before Chrome as Samsung UA contains Chrome)
    if (/SamsungBrowser/.test(userAgent)) {
      name = 'samsung';
      const match = userAgent.match(/SamsungBrowser\/([0-9.]+)/);
      version = match ? match[1] : '0';
      engine = 'blink';
    }
    // Safari detection (must come before Chrome as Safari UA contains Chrome)
    else if (/Safari/.test(userAgent) && !/Chrome/.test(userAgent)) {
      name = 'safari';
      const match = userAgent.match(/Version\/([0-9.]+)/);
      version = match ? match[1] : '0';
      engine = 'webkit';
    }
    // Chrome detection
    else if (/Chrome/.test(userAgent)) {
      name = 'chrome';
      const match = userAgent.match(/Chrome\/([0-9.]+)/);
      version = match ? match[1] : '0';
      engine = 'blink';
    }
    // Firefox detection
    else if (/Firefox/.test(userAgent)) {
      name = 'firefox';
      const match = userAgent.match(/Firefox\/([0-9.]+)/);
      version = match ? match[1] : '0';
      engine = 'gecko';
    }

    // Platform detection
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/.test(userAgent);
    const isMobile = isIOS || isAndroid || /Mobi|Mobile/.test(userAgent);

    // WebView detection
    const isWebView = (isAndroid && /wv/.test(userAgent)) || 
                     (isIOS && !(/Safari/.test(userAgent) && /Version/.test(userAgent)));

    this._browserInfo = {
      name,
      version,
      engine,
      platform,
      isMobile,
      isIOS,
      isAndroid,
      isSafari: name === 'safari',
      isChrome: name === 'chrome',
      isFirefox: name === 'firefox',
      isSamsung: name === 'samsung',
      isWebView,
    };

    return this._browserInfo;
  }

  // Feature detection
  static getFeatureSupport(): FeatureSupport {
    if (this._featureSupport) {
      return this._featureSupport;
    }

    if (typeof window === 'undefined') {
      return this._createDefaultFeatureSupport();
    }

    this._featureSupport = {
      visualViewport: 'visualViewport' in window,
      intersectionObserver: 'IntersectionObserver' in window,
      resizeObserver: 'ResizeObserver' in window,
      webGL: this._testWebGL(),
      webGL2: this._testWebGL2(),
      serviceWorker: 'serviceWorker' in navigator,
      pushNotifications: 'PushManager' in window,
      webShare: 'share' in navigator,
      deviceMotion: 'DeviceMotionEvent' in window,
      touchEvents: 'ontouchstart' in window,
      pointerEvents: 'PointerEvent' in window,
      cssCustomProperties: this._testCSSCustomProperties(),
      cssGrid: this._testCSSGrid(),
      cssFlexbox: this._testCSSFlexbox(),
      cssViewportUnits: this._testCSSViewportUnits(),
      cssDynamicViewport: this._testCSSDynamicViewport(),
      webAudio: 'AudioContext' in window || 'webkitAudioContext' in window,
      speechRecognition: 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window,
      speechSynthesis: 'speechSynthesis' in window,
      localStorage: this._testLocalStorage(),
      sessionStorage: this._testSessionStorage(),
      indexedDB: 'indexedDB' in window,
      webWorkers: 'Worker' in window,
      sharedArrayBuffer: 'SharedArrayBuffer' in window,
      webAssembly: 'WebAssembly' in window,
      passiveEventListeners: this._testPassiveEventListeners(),
      smoothScrolling: this._testSmoothScrolling(),
    };

    return this._featureSupport;
  }

  // Mobile browser quirks detection
  static getMobileBrowserQuirks(): MobileBrowserQuirks {
    if (this._mobileBrowserQuirks) {
      return this._mobileBrowserQuirks;
    }

    const browserInfo = this.getBrowserInfo();
    const featureSupport = this.getFeatureSupport();

    this._mobileBrowserQuirks = {
      needsViewportFix: browserInfo.isIOS && browserInfo.isSafari,
      needsKeyboardFix: browserInfo.isIOS || (browserInfo.isAndroid && !featureSupport.visualViewport),
      needsScrollFix: browserInfo.isIOS && parseFloat(browserInfo.version) < 13,
      needsTouchFix: browserInfo.isIOS && parseFloat(browserInfo.version) < 13,
      needsAudioFix: browserInfo.isIOS || browserInfo.isSamsung,
      needsVideoFix: browserInfo.isIOS,
      hasNotchSupport: browserInfo.isIOS && parseFloat(browserInfo.version) >= 11,
      hasHoverIssues: browserInfo.isMobile,
      hasClickDelay: browserInfo.isMobile && !featureSupport.touchEvents,
      hasZoomIssues: browserInfo.isIOS && browserInfo.isSafari,
    };

    return this._mobileBrowserQuirks;
  }

  // Version comparison utility
  static compareVersions(version1: string, version2: string): number {
    const v1parts = version1.split('.').map(Number);
    const v2parts = version2.split('.').map(Number);
    const maxLength = Math.max(v1parts.length, v2parts.length);

    for (let i = 0; i < maxLength; i++) {
      const v1part = v1parts[i] || 0;
      const v2part = v2parts[i] || 0;

      if (v1part > v2part) return 1;
      if (v1part < v2part) return -1;
    }

    return 0;
  }

  // Check if browser version meets minimum requirement
  static meetsMinimumVersion(requiredVersion: string): boolean {
    const browserInfo = this.getBrowserInfo();
    return this.compareVersions(browserInfo.version, requiredVersion) >= 0;
  }

  // Feature testing methods
  private static _testWebGL(): boolean {
    try {
      if (typeof document === 'undefined') return false;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!context;
    } catch {
      return false;
    }
  }

  private static _testWebGL2(): boolean {
    try {
      if (typeof document === 'undefined') return false;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2');
      return !!context;
    } catch {
      return false;
    }
  }

  private static _testCSSCustomProperties(): boolean {
    try {
      return CSS.supports('color', 'var(--test)');
    } catch {
      return false;
    }
  }

  private static _testCSSGrid(): boolean {
    try {
      return CSS.supports('display', 'grid');
    } catch {
      return false;
    }
  }

  private static _testCSSFlexbox(): boolean {
    try {
      return CSS.supports('display', 'flex');
    } catch {
      return false;
    }
  }

  private static _testCSSViewportUnits(): boolean {
    try {
      return CSS.supports('height', '100vh');
    } catch {
      return false;
    }
  }

  private static _testCSSDynamicViewport(): boolean {
    try {
      return CSS.supports('height', '100dvh');
    } catch {
      return false;
    }
  }

  private static _testLocalStorage(): boolean {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  private static _testSessionStorage(): boolean {
    try {
      const test = '__sessionStorage_test__';
      sessionStorage.setItem(test, test);
      sessionStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  private static _testPassiveEventListeners(): boolean {
    try {
      let passiveSupported = false;
      const options = {
        get passive() {
          passiveSupported = true;
          return false;
        }
      };
      window.addEventListener('test', () => {}, options);
      window.removeEventListener('test', () => {}, options);
      return passiveSupported;
    } catch {
      return false;
    }
  }

  private static _testSmoothScrolling(): boolean {
    try {
      return CSS.supports('scroll-behavior', 'smooth');
    } catch {
      return false;
    }
  }

  // Default fallback values
  private static _createDefaultBrowserInfo(): BrowserInfo {
    return {
      name: 'unknown',
      version: '0',
      engine: 'unknown',
      platform: 'unknown',
      isMobile: false,
      isIOS: false,
      isAndroid: false,
      isSafari: false,
      isChrome: false,
      isFirefox: false,
      isSamsung: false,
      isWebView: false,
    };
  }

  private static _createDefaultFeatureSupport(): FeatureSupport {
    return {
      visualViewport: false,
      intersectionObserver: false,
      resizeObserver: false,
      webGL: false,
      webGL2: false,
      serviceWorker: false,
      pushNotifications: false,
      webShare: false,
      deviceMotion: false,
      touchEvents: false,
      pointerEvents: false,
      cssCustomProperties: false,
      cssGrid: false,
      cssFlexbox: false,
      cssViewportUnits: false,
      cssDynamicViewport: false,
      webAudio: false,
      speechRecognition: false,
      speechSynthesis: false,
      localStorage: false,
      sessionStorage: false,
      indexedDB: false,
      webWorkers: false,
      sharedArrayBuffer: false,
      webAssembly: false,
      passiveEventListeners: false,
      smoothScrolling: false,
    };
  }

  // Reset cached values (useful for testing)
  static reset(): void {
    this._browserInfo = null;
    this._featureSupport = null;
    this._mobileBrowserQuirks = null;
  }
}

// Export the class and convenience functions
export default BrowserCompatibilityUtils;

// Convenience functions for common checks
export const getBrowserInfo = () => BrowserCompatibilityUtils.getBrowserInfo();
export const getFeatureSupport = () => BrowserCompatibilityUtils.getFeatureSupport();
export const getMobileBrowserQuirks = () => BrowserCompatibilityUtils.getMobileBrowserQuirks();
export const compareVersions = (v1: string, v2: string) => BrowserCompatibilityUtils.compareVersions(v1, v2);
export const meetsMinimumVersion = (version: string) => BrowserCompatibilityUtils.meetsMinimumVersion(version);

// Common browser checks
export const isIOS = () => getBrowserInfo().isIOS;
export const isAndroid = () => getBrowserInfo().isAndroid;
export const isSafari = () => getBrowserInfo().isSafari;
export const isChrome = () => getBrowserInfo().isChrome;
export const isMobile = () => getBrowserInfo().isMobile;
export const isWebView = () => getBrowserInfo().isWebView;

// Common feature checks
export const supportsVisualViewport = () => getFeatureSupport().visualViewport;
export const supportsTouchEvents = () => getFeatureSupport().touchEvents;
export const supportsServiceWorker = () => getFeatureSupport().serviceWorker;
export const supportsLocalStorage = () => getFeatureSupport().localStorage;
export const supportsCSSCustomProperties = () => getFeatureSupport().cssCustomProperties;
export const supportsDynamicViewport = () => getFeatureSupport().cssDynamicViewport;

// Common quirk checks
export const needsViewportFix = () => getMobileBrowserQuirks().needsViewportFix;
export const needsKeyboardFix = () => getMobileBrowserQuirks().needsKeyboardFix;
export const hasClickDelay = () => getMobileBrowserQuirks().hasClickDelay;
export const hasHoverIssues = () => getMobileBrowserQuirks().hasHoverIssues;