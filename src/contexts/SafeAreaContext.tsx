import * as React from 'react';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getBrowserInfo, getFeatureSupport, getMobileBrowserQuirks } from '../utils/browserCompatibility';
import { VisualViewportFallback } from '../utils/mobileFallbacks';

export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface MobileViewport {
  width: number;
  height: number;
  availableHeight: number; // Height minus browser UI
  keyboardHeight: number;
  orientation: 'portrait' | 'landscape';
}

export interface SafeAreaContextValue {
  insets: SafeAreaInsets;
  viewport: MobileViewport;
  keyboardHeight: number;
  isKeyboardVisible: boolean;
  isMobile: boolean;
  isIOS: boolean;
  isAndroid: boolean;
}

const SafeAreaContext = createContext<SafeAreaContextValue | undefined>(undefined);

interface SafeAreaProviderProps {
  children: ReactNode;
}

// Use browser compatibility utilities for detection
const detectMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  return getBrowserInfo().isMobile;
};

const detectIOS = (): boolean => {
  if (typeof window === 'undefined') return false;
  return getBrowserInfo().isIOS;
};

const detectAndroid = (): boolean => {
  if (typeof window === 'undefined') return false;
  return getBrowserInfo().isAndroid;
};

// Get safe area insets from CSS environment variables
const getSafeAreaInsets = (): SafeAreaInsets => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }

  const computedStyle = getComputedStyle(document.documentElement);
  
  const parseInset = (value: string): number => {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  return {
    top: parseInset(computedStyle.getPropertyValue('--safe-area-inset-top')),
    bottom: parseInset(computedStyle.getPropertyValue('--safe-area-inset-bottom')),
    left: parseInset(computedStyle.getPropertyValue('--safe-area-inset-left')),
    right: parseInset(computedStyle.getPropertyValue('--safe-area-inset-right')),
  };
};

// Calculate dynamic viewport height for mobile browsers
const updateDynamicViewportHeight = (): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
  document.documentElement.style.setProperty('--dvh', `${window.innerHeight}px`);
};

export const SafeAreaProvider: React.FC<SafeAreaProviderProps> = ({ children }) => {
  const [insets, setInsets] = useState<SafeAreaInsets>({ top: 0, bottom: 0, left: 0, right: 0 });
  const [viewport, setViewport] = useState<MobileViewport>({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
    availableHeight: typeof window !== 'undefined' ? window.innerHeight : 0,
    keyboardHeight: 0,
    orientation: typeof window !== 'undefined' && window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
  });
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  
  const browserInfo = getBrowserInfo();
  const featureSupport = getFeatureSupport();
  const mobileBrowserQuirks = getMobileBrowserQuirks();
  
  const isMobile = browserInfo.isMobile;
  const isIOS = browserInfo.isIOS;
  const isAndroid = browserInfo.isAndroid;

  // Update viewport and safe area insets
  const updateViewportInfo = () => {
    if (typeof window === 'undefined') return;

    const newInsets = getSafeAreaInsets();
    setInsets(newInsets);

    const newViewport: MobileViewport = {
      width: window.innerWidth,
      height: window.innerHeight,
      availableHeight: window.innerHeight,
      keyboardHeight: keyboardHeight,
      orientation: window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
    };

    // For mobile browsers, calculate available height considering browser UI
    if (isMobile) {
      // Use Visual Viewport API if available (modern browsers)
      if (featureSupport.visualViewport && window.visualViewport) {
        newViewport.availableHeight = (window.visualViewport as any).height;
        const calculatedKeyboardHeight = window.innerHeight - (window.visualViewport as any).height;
        
        if (calculatedKeyboardHeight > 150) { // Threshold to detect keyboard
          setKeyboardHeight(calculatedKeyboardHeight);
          setIsKeyboardVisible(true);
          newViewport.keyboardHeight = calculatedKeyboardHeight;
        } else {
          setKeyboardHeight(0);
          setIsKeyboardVisible(false);
          newViewport.keyboardHeight = 0;
        }
      } else {
        // Use fallback for older browsers
        newViewport.availableHeight = VisualViewportFallback.height;
        const calculatedKeyboardHeight = window.innerHeight - VisualViewportFallback.height;
        
        if (calculatedKeyboardHeight > 150) {
          setKeyboardHeight(calculatedKeyboardHeight);
          setIsKeyboardVisible(true);
          newViewport.keyboardHeight = calculatedKeyboardHeight;
        } else {
          setKeyboardHeight(0);
          setIsKeyboardVisible(false);
          newViewport.keyboardHeight = 0;
        }
      }
    }

    setViewport(newViewport);
    updateDynamicViewportHeight();
  };

  // Keyboard detection using multiple methods
  useEffect(() => {
    if (typeof window === 'undefined' || !isMobile) return;

    let initialViewportHeight = window.innerHeight;
    let resizeTimeout: NodeJS.Timeout;

    // Method 1: Visual Viewport API (modern browsers)
    const handleVisualViewportChange = () => {
      updateViewportInfo();
    };

    // Method 2: Window resize detection (fallback)
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const currentHeight = window.innerHeight;
        const heightDifference = initialViewportHeight - currentHeight;
        
        if (heightDifference > 150) {
          // Keyboard is likely visible
          setKeyboardHeight(heightDifference);
          setIsKeyboardVisible(true);
        } else {
          // Keyboard is likely hidden
          setKeyboardHeight(0);
          setIsKeyboardVisible(false);
          initialViewportHeight = currentHeight; // Update baseline
        }
        
        updateViewportInfo();
      }, 100);
    };

    // Method 3: Input focus/blur events (additional detection)
    const handleInputFocus = () => {
      // Small delay to allow keyboard to appear
      setTimeout(updateViewportInfo, 300);
    };

    const handleInputBlur = () => {
      // Small delay to allow keyboard to disappear
      setTimeout(() => {
        setKeyboardHeight(0);
        setIsKeyboardVisible(false);
        updateViewportInfo();
      }, 300);
    };

    // Set up event listeners
    if (featureSupport.visualViewport && window.visualViewport) {
      (window.visualViewport as any).addEventListener('resize', handleVisualViewportChange);
    } else {
      // Use fallback for older browsers
      VisualViewportFallback.addEventListener('resize', handleVisualViewportChange);
    }
    
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', () => {
      setTimeout(updateViewportInfo, 500); // Delay for orientation change
    });

    // Listen for input focus/blur on all input elements
    document.addEventListener('focusin', handleInputFocus);
    document.addEventListener('focusout', handleInputBlur);

    // Initial setup
    updateViewportInfo();

    return () => {
      if (featureSupport.visualViewport && window.visualViewport) {
        (window.visualViewport as any).removeEventListener('resize', handleVisualViewportChange);
      } else {
        VisualViewportFallback.removeEventListener('resize', handleVisualViewportChange);
      }
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('focusin', handleInputFocus);
      document.removeEventListener('focusout', handleInputBlur);
      clearTimeout(resizeTimeout);
    };
  }, [isMobile, keyboardHeight]);

  // Update safe area insets when they change
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const updateInsets = () => {
      const newInsets = getSafeAreaInsets();
      setInsets(newInsets);
    };

    // Listen for changes in safe area insets
    const observer = new MutationObserver(updateInsets);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style'],
    });

    // Initial update
    updateInsets();

    return () => {
      observer.disconnect();
    };
  }, []);

  const contextValue: SafeAreaContextValue = {
    insets,
    viewport,
    keyboardHeight,
    isKeyboardVisible,
    isMobile,
    isIOS,
    isAndroid,
  };

  return React.createElement(
    SafeAreaContext.Provider,
    { value: contextValue },
    children
  );
};

export const useSafeArea = (): SafeAreaContextValue => {
  const context = useContext(SafeAreaContext);
  if (context === undefined) {
    throw new Error('useSafeArea must be used within a SafeAreaProvider');
  }
  return context;
};

export default SafeAreaContext;