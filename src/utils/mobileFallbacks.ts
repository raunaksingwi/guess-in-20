// Mobile browser fallbacks for unsupported features
// Provides polyfills and graceful degradation for older mobile browsers

import { 
  getBrowserInfo, 
  getFeatureSupport, 
  getMobileBrowserQuirks,
  isIOS,
  isSafari,
  supportsVisualViewport,
  supportsTouchEvents,
  supportsLocalStorage,
  supportsCSSCustomProperties,
  supportsDynamicViewport
} from './browserCompatibility';

// Visual Viewport API fallback
export class VisualViewportFallback {
  private static listeners: Array<(event: any) => void> = [];
  private static currentHeight: number = 0;
  private static currentWidth: number = 0;

  static initialize(): void {
    if (supportsVisualViewport()) {
      return; // Native support available
    }

    // Initialize with current dimensions
    this.currentHeight = window.innerHeight;
    this.currentWidth = window.innerWidth;

    // Listen for resize events as fallback
    window.addEventListener('resize', this.handleResize.bind(this));
    window.addEventListener('orientationchange', this.handleOrientationChange.bind(this));
  }

  static addEventListener(type: string, listener: (event: any) => void): void {
    if (supportsVisualViewport() && window.visualViewport) {
      window.visualViewport.addEventListener(type, listener);
      return;
    }

    if (type === 'resize') {
      this.listeners.push(listener);
    }
  }

  static removeEventListener(type: string, listener: (event: any) => void): void {
    if (supportsVisualViewport() && window.visualViewport) {
      window.visualViewport.removeEventListener(type, listener);
      return;
    }

    if (type === 'resize') {
      this.listeners = this.listeners.filter(l => l !== listener);
    }
  }

  static get height(): number {
    if (supportsVisualViewport() && window.visualViewport) {
      return window.visualViewport.height;
    }
    return this.currentHeight;
  }

  static get width(): number {
    if (supportsVisualViewport() && window.visualViewport) {
      return window.visualViewport.width;
    }
    return this.currentWidth;
  }

  private static handleResize(): void {
    const newHeight = window.innerHeight;
    const newWidth = window.innerWidth;

    if (newHeight !== this.currentHeight || newWidth !== this.currentWidth) {
      this.currentHeight = newHeight;
      this.currentWidth = newWidth;

      // Notify listeners
      const event = { target: this };
      this.listeners.forEach(listener => listener(event));
    }
  }

  private static handleOrientationChange(): void {
    // Delay to allow for orientation change to complete
    setTimeout(() => {
      this.handleResize();
    }, 100);
  }
}

// Touch events fallback for older browsers
export class TouchEventsFallback {
  static addTouchEventListeners(element: HTMLElement, handlers: {
    onTouchStart?: (event: TouchEvent | MouseEvent) => void;
    onTouchMove?: (event: TouchEvent | MouseEvent) => void;
    onTouchEnd?: (event: TouchEvent | MouseEvent) => void;
  }): () => void {
    const cleanupFunctions: Array<() => void> = [];

    if (supportsTouchEvents()) {
      // Use native touch events
      if (handlers.onTouchStart) {
        element.addEventListener('touchstart', handlers.onTouchStart, { passive: false });
        cleanupFunctions.push(() => element.removeEventListener('touchstart', handlers.onTouchStart!));
      }
      if (handlers.onTouchMove) {
        element.addEventListener('touchmove', handlers.onTouchMove, { passive: false });
        cleanupFunctions.push(() => element.removeEventListener('touchmove', handlers.onTouchMove!));
      }
      if (handlers.onTouchEnd) {
        element.addEventListener('touchend', handlers.onTouchEnd, { passive: false });
        cleanupFunctions.push(() => element.removeEventListener('touchend', handlers.onTouchEnd!));
      }
    } else {
      // Fallback to mouse events
      if (handlers.onTouchStart) {
        element.addEventListener('mousedown', handlers.onTouchStart);
        cleanupFunctions.push(() => element.removeEventListener('mousedown', handlers.onTouchStart!));
      }
      if (handlers.onTouchMove) {
        element.addEventListener('mousemove', handlers.onTouchMove);
        cleanupFunctions.push(() => element.removeEventListener('mousemove', handlers.onTouchMove!));
      }
      if (handlers.onTouchEnd) {
        element.addEventListener('mouseup', handlers.onTouchEnd);
        cleanupFunctions.push(() => element.removeEventListener('mouseup', handlers.onTouchEnd!));
      }
    }

    // Return cleanup function
    return () => {
      cleanupFunctions.forEach(cleanup => cleanup());
    };
  }
}

// Local Storage fallback
export class LocalStorageFallback {
  private static memoryStorage: Map<string, string> = new Map();

  static getItem(key: string): string | null {
    if (supportsLocalStorage()) {
      try {
        return localStorage.getItem(key);
      } catch {
        // Fall through to memory storage
      }
    }
    return this.memoryStorage.get(key) || null;
  }

  static setItem(key: string, value: string): void {
    if (supportsLocalStorage()) {
      try {
        localStorage.setItem(key, value);
        return;
      } catch {
        // Fall through to memory storage
      }
    }
    this.memoryStorage.set(key, value);
  }

  static removeItem(key: string): void {
    if (supportsLocalStorage()) {
      try {
        localStorage.removeItem(key);
        return;
      } catch {
        // Fall through to memory storage
      }
    }
    this.memoryStorage.delete(key);
  }

  static clear(): void {
    if (supportsLocalStorage()) {
      try {
        localStorage.clear();
        return;
      } catch {
        // Fall through to memory storage
      }
    }
    this.memoryStorage.clear();
  }

  static key(index: number): string | null {
    if (supportsLocalStorage()) {
      try {
        return localStorage.key(index);
      } catch {
        // Fall through to memory storage
      }
    }
    const keys = Array.from(this.memoryStorage.keys());
    return keys[index] || null;
  }

  static get length(): number {
    if (supportsLocalStorage()) {
      try {
        return localStorage.length;
      } catch {
        // Fall through to memory storage
      }
    }
    return this.memoryStorage.size;
  }
}

// CSS Custom Properties fallback
export class CSSCustomPropertiesFallback {
  private static fallbackValues: Map<string, string> = new Map();

  static setProperty(property: string, value: string, element?: HTMLElement): void {
    const target = element || document.documentElement;

    if (supportsCSSCustomProperties()) {
      target.style.setProperty(property, value);
    } else {
      // Store fallback value
      this.fallbackValues.set(property, value);
      
      // Apply to specific properties that use this custom property
      this.applyFallbackStyles(property, value, target);
    }
  }

  static getPropertyValue(property: string, element?: HTMLElement): string {
    const target = element || document.documentElement;

    if (supportsCSSCustomProperties()) {
      return getComputedStyle(target).getPropertyValue(property);
    } else {
      return this.fallbackValues.get(property) || '';
    }
  }

  private static applyFallbackStyles(property: string, value: string, element: HTMLElement): void {
    // Map common custom properties to actual CSS properties
    const propertyMap: Record<string, string[]> = {
      '--primary-color': ['color', 'border-color'],
      '--background-color': ['background-color'],
      '--text-color': ['color'],
      '--border-radius': ['border-radius'],
      '--font-size': ['font-size'],
      '--spacing': ['margin', 'padding'],
    };

    const cssProperties = propertyMap[property];
    if (cssProperties) {
      cssProperties.forEach(cssProp => {
        element.style.setProperty(cssProp, value);
      });
    }
  }
}

// Dynamic Viewport Units fallback
export class DynamicViewportFallback {
  private static isInitialized = false;
  private static currentVH = 0;
  private static currentVW = 0;

  static initialize(): void {
    if (this.isInitialized || supportsDynamicViewport()) {
      return;
    }

    this.updateViewportUnits();
    window.addEventListener('resize', this.updateViewportUnits.bind(this));
    window.addEventListener('orientationchange', () => {
      setTimeout(this.updateViewportUnits.bind(this), 100);
    });

    this.isInitialized = true;
  }

  private static updateViewportUnits(): void {
    // Calculate actual viewport dimensions
    this.currentVH = window.innerHeight * 0.01;
    this.currentVW = window.innerWidth * 0.01;

    // Set CSS custom properties as fallback
    document.documentElement.style.setProperty('--dvh', `${this.currentVH}px`);
    document.documentElement.style.setProperty('--dvw', `${this.currentVW}px`);
  }

  static getDynamicVH(): number {
    return this.currentVH;
  }

  static getDynamicVW(): number {
    return this.currentVW;
  }
}

// Safari iOS specific fixes
export class SafariIOSFixes {
  static applyViewportFix(): void {
    if (!isIOS() || !isSafari()) {
      return;
    }

    // Fix viewport zoom issues
    const viewport = document.querySelector('meta[name="viewport"]') as HTMLMetaElement;
    if (viewport) {
      viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
    }

    // Prevent zoom on input focus
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      const element = input as HTMLElement;
      const currentFontSize = getComputedStyle(element).fontSize;
      const fontSize = parseFloat(currentFontSize);
      
      if (fontSize < 16) {
        element.style.fontSize = '16px';
      }
    });
  }

  static fixScrollBehavior(): void {
    if (!isIOS() || !isSafari()) {
      return;
    }

    // Fix momentum scrolling
    document.body.style.webkitOverflowScrolling = 'touch';
    
    // Fix scroll position after keyboard dismiss
    let initialScrollTop = 0;
    
    document.addEventListener('focusin', () => {
      initialScrollTop = window.scrollY;
    });

    document.addEventListener('focusout', () => {
      setTimeout(() => {
        window.scrollTo(0, initialScrollTop);
      }, 100);
    });
  }

  static fixAudioPlayback(): void {
    if (!isIOS()) {
      return;
    }

    // iOS requires user interaction to play audio
    let audioUnlocked = false;

    const unlockAudio = () => {
      if (audioUnlocked) return;

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const buffer = audioContext.createBuffer(1, 1, 22050);
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      source.start(0);

      audioUnlocked = true;
      document.removeEventListener('touchstart', unlockAudio);
      document.removeEventListener('touchend', unlockAudio);
    };

    document.addEventListener('touchstart', unlockAudio);
    document.addEventListener('touchend', unlockAudio);
  }
}

// Click delay fix for older mobile browsers
export class ClickDelayFix {
  static initialize(): void {
    const quirks = getMobileBrowserQuirks();
    
    if (!quirks.hasClickDelay) {
      return;
    }

    // Add FastClick-like behavior
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    document.addEventListener('touchstart', (event) => {
      if (event.touches.length === 1) {
        const touch = event.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        touchStartTime = Date.now();
      }
    }, { passive: true });

    document.addEventListener('touchend', (event) => {
      if (event.changedTouches.length === 1) {
        const touch = event.changedTouches[0];
        const touchEndX = touch.clientX;
        const touchEndY = touch.clientY;
        const touchEndTime = Date.now();

        const deltaX = Math.abs(touchEndX - touchStartX);
        const deltaY = Math.abs(touchEndY - touchStartY);
        const deltaTime = touchEndTime - touchStartTime;

        // If it's a tap (small movement, short duration)
        if (deltaX < 10 && deltaY < 10 && deltaTime < 300) {
          const target = document.elementFromPoint(touchEndX, touchEndY);
          if (target && (target as HTMLElement).click) {
            event.preventDefault();
            (target as HTMLElement).click();
          }
        }
      }
    }, { passive: false });
  }
}

// Initialize all fallbacks
export const initializeMobileFallbacks = (): void => {
  VisualViewportFallback.initialize();
  DynamicViewportFallback.initialize();
  SafariIOSFixes.applyViewportFix();
  SafariIOSFixes.fixScrollBehavior();
  SafariIOSFixes.fixAudioPlayback();
  ClickDelayFix.initialize();
};

// Export all fallback classes
export {
  VisualViewportFallback,
  TouchEventsFallback,
  LocalStorageFallback,
  CSSCustomPropertiesFallback,
  DynamicViewportFallback,
  SafariIOSFixes,
  ClickDelayFix,
};