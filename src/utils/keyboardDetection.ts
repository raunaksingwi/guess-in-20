// Keyboard detection utilities for mobile optimization
import { getFeatureSupport, getMobileBrowserQuirks } from './browserCompatibility';
import { VisualViewportFallback } from './mobileFallbacks';

export interface KeyboardDetectionResult {
  isVisible: boolean;
  height: number;
  method: 'visualViewport' | 'windowResize' | 'inputFocus' | 'fallback' | 'none';
}

export interface KeyboardDetectionOptions {
  threshold?: number;
  debounceMs?: number;
}

export interface ViewportInfo {
  currentHeight: number;
  initialHeight: number;
  keyboardHeight: number;
  isKeyboardVisible: boolean;
}

export class KeyboardDetectionUtils {
  private static initialViewportHeight: number = typeof window !== 'undefined' ? window.innerHeight : 0;
  private static registeredInputs: Set<HTMLElement> = new Set();
  private static currentInput: HTMLElement | null = null;

  // Update the initial viewport height baseline
  static updateInitialViewportHeight(): void {
    if (typeof window !== 'undefined') {
      this.initialViewportHeight = window.innerHeight;
    }
  }

  // Detect keyboard using Visual Viewport API or fallback
  static detectViaVisualViewport(): KeyboardDetectionResult | null {
    const featureSupport = getFeatureSupport();
    
    if (typeof window === 'undefined') {
      return null;
    }

    if (featureSupport.visualViewport && window.visualViewport) {
      const visualViewport = window.visualViewport as any;
      const keyboardHeight = window.innerHeight - visualViewport.height;
      const isVisible = keyboardHeight > 150; // 150px threshold

      return {
        isVisible,
        height: isVisible ? keyboardHeight : 0,
        method: 'visualViewport',
      };
    } else {
      // Use fallback for older browsers
      const fallbackHeight = VisualViewportFallback.height;
      const keyboardHeight = window.innerHeight - fallbackHeight;
      const isVisible = keyboardHeight > 150;

      return {
        isVisible,
        height: isVisible ? keyboardHeight : 0,
        method: 'fallback',
      };
    }
  }

  // Detect keyboard using window resize
  static detectViaWindowResize(): KeyboardDetectionResult {
    if (typeof window === 'undefined') {
      return { isVisible: false, height: 0, method: 'windowResize' };
    }

    const currentHeight = window.innerHeight;
    const heightDifference = this.initialViewportHeight - currentHeight;
    const isVisible = heightDifference > 150; // 150px threshold

    return {
      isVisible,
      height: isVisible ? heightDifference : 0,
      method: 'windowResize',
    };
  }

  // Detect keyboard using input focus
  static detectViaInputFocus(): KeyboardDetectionResult {
    if (typeof document === 'undefined') {
      return { isVisible: false, height: 0, method: 'inputFocus' };
    }

    const activeElement = document.activeElement as HTMLElement;
    const isInputFocused = activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.contentEditable === 'true'
    );

    // If an input is focused and it's one of our registered inputs, assume keyboard is visible
    const isVisible = isInputFocused && this.registeredInputs.has(activeElement);

    return {
      isVisible: Boolean(isVisible),
      height: isVisible ? 300 : 0, // Estimated keyboard height
      method: 'inputFocus',
    };
  }

  // Main detection method that tries all approaches
  static detectKeyboard(options: KeyboardDetectionOptions = {}): KeyboardDetectionResult {
    const { threshold = 150 } = options;

    // Try Visual Viewport API first (most accurate)
    const visualViewportResult = this.detectViaVisualViewport();
    if (visualViewportResult) {
      return visualViewportResult;
    }

    // Fall back to window resize detection
    const windowResizeResult = this.detectViaWindowResize();
    if (windowResizeResult.isVisible) {
      return windowResizeResult;
    }

    // Fall back to input focus detection
    const inputFocusResult = this.detectViaInputFocus();
    if (inputFocusResult.isVisible) {
      return inputFocusResult;
    }

    // No keyboard detected
    return { isVisible: false, height: 0, method: 'none' };
  }

  // Input management
  static registerInput(element: HTMLElement): void {
    this.registeredInputs.add(element);
  }

  static unregisterInput(element: HTMLElement): void {
    this.registeredInputs.delete(element);
    if (this.currentInput === element) {
      this.currentInput = null;
    }
  }

  static getRegisteredInputs(): HTMLElement[] {
    return Array.from(this.registeredInputs);
  }

  static blurAllInputs(): void {
    this.registeredInputs.forEach(input => {
      if (input.blur) {
        input.blur();
      }
    });
    this.currentInput = null;
  }

  static getCurrentInput(): HTMLElement | null {
    return this.currentInput;
  }

  // Get viewport information
  static getViewportInfo(): ViewportInfo {
    if (typeof window === 'undefined') {
      return {
        currentHeight: 0,
        initialHeight: 0,
        keyboardHeight: 0,
        isKeyboardVisible: false,
      };
    }

    const currentHeight = window.innerHeight;
    const keyboardHeight = Math.max(0, this.initialViewportHeight - currentHeight);
    const isKeyboardVisible = keyboardHeight > 150;

    return {
      currentHeight,
      initialHeight: this.initialViewportHeight,
      keyboardHeight: isKeyboardVisible ? keyboardHeight : 0,
      isKeyboardVisible,
    };
  }

  // Setup automatic detection with callback
  static setupAutoDetection(callback: (result: KeyboardDetectionResult) => void): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const featureSupport = getFeatureSupport();
    const handleDetection = () => {
      const result = this.detectKeyboard();
      callback(result);
    };

    // Visual Viewport API listener or fallback
    let visualViewportCleanup: (() => void) | null = null;
    if (featureSupport.visualViewport && window.visualViewport) {
      const visualViewport = window.visualViewport as any;
      visualViewport.addEventListener('resize', handleDetection);
      visualViewportCleanup = () => {
        visualViewport.removeEventListener('resize', handleDetection);
      };
    } else {
      // Use fallback for older browsers
      VisualViewportFallback.addEventListener('resize', handleDetection);
      visualViewportCleanup = () => {
        VisualViewportFallback.removeEventListener('resize', handleDetection);
      };
    }

    // Window resize listener
    window.addEventListener('resize', handleDetection);

    // Input focus/blur listeners
    const handleFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (this.registeredInputs.has(target)) {
        this.currentInput = target;
        setTimeout(handleDetection, 300); // Delay for keyboard animation
      }
    };

    const handleBlur = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (this.registeredInputs.has(target)) {
        this.currentInput = null;
        setTimeout(handleDetection, 300); // Delay for keyboard animation
      }
    };

    document.addEventListener('focusin', handleFocus);
    document.addEventListener('focusout', handleBlur);

    // Return cleanup function
    return () => {
      if (visualViewportCleanup) {
        visualViewportCleanup();
      }
      window.removeEventListener('resize', handleDetection);
      document.removeEventListener('focusin', handleFocus);
      document.removeEventListener('focusout', handleBlur);
    };
  }

  // Create debounced detection function
  static createDebouncedDetection(
    callback: (result: KeyboardDetectionResult) => void,
    delay: number = 300
  ): () => void {
    let timeoutId: NodeJS.Timeout;

    return () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const result = this.detectKeyboard();
        callback(result);
      }, delay);
    };
  }
}