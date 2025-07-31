// Performance initialization for mobile-first optimizations

import { PerformanceMonitor } from './performanceAnimations';
import { initializeLazyLoading } from './lazyLoading';
import { setupEventListenerCleanup, monitorEventListenerPerformance } from './eventListenerManager';

// Performance configuration
export const PerformanceConfig = {
  // Animation settings
  enablePerformanceMonitoring: process.env.NODE_ENV === 'development',
  targetFPS: 60,
  animationThreshold: 50, // Warn if FPS drops below this
  
  // Memory settings
  maxEventListeners: 100,
  memoryCheckInterval: 30000, // 30 seconds
  
  // Lazy loading settings
  enableLazyLoading: true,
  intersectionThreshold: 0.1,
  rootMargin: '50px',
  
  // Device performance detection
  lowEndDeviceThreshold: {
    memory: 2 * 1024 * 1024 * 1024, // 2GB
    cores: 2,
    pixelRatio: 2,
  },
};

// Device performance detection
export const DevicePerformance = {
  isLowEndDevice: (): boolean => {
    const memory = (navigator as any).deviceMemory;
    const cores = navigator.hardwareConcurrency;
    const pixelRatio = window.devicePixelRatio;
    
    return (
      (memory && memory <= PerformanceConfig.lowEndDeviceThreshold.memory / (1024 * 1024 * 1024)) ||
      (cores && cores <= PerformanceConfig.lowEndDeviceThreshold.cores) ||
      pixelRatio > PerformanceConfig.lowEndDeviceThreshold.pixelRatio
    );
  },

  getDeviceInfo: () => ({
    memory: (navigator as any).deviceMemory || 'unknown',
    cores: navigator.hardwareConcurrency || 'unknown',
    pixelRatio: window.devicePixelRatio,
    userAgent: navigator.userAgent,
    connection: (navigator as any).connection?.effectiveType || 'unknown',
  }),

  adaptPerformanceSettings: () => {
    const isLowEnd = DevicePerformance.isLowEndDevice();
    
    if (isLowEnd) {
      // Reduce animation complexity for low-end devices
      return {
        ...PerformanceConfig,
        targetFPS: 30,
        animationThreshold: 25,
        enablePerformanceMonitoring: false,
      };
    }
    
    return PerformanceConfig;
  },
};

// Performance optimization utilities
export const PerformanceOptimizer = {
  // Optimize CSS for better performance
  optimizeCSS: () => {
    // Add CSS optimizations for better mobile performance
    const style = document.createElement('style');
    style.textContent = `
      /* Hardware acceleration for better performance */
      * {
        -webkit-transform: translateZ(0);
        -webkit-backface-visibility: hidden;
        -webkit-perspective: 1000;
      }
      
      /* Optimize scrolling performance */
      * {
        -webkit-overflow-scrolling: touch;
        scroll-behavior: smooth;
      }
      
      /* Reduce paint operations */
      img, video {
        -webkit-transform: translateZ(0);
        transform: translateZ(0);
      }
      
      /* Optimize animations */
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
      
      /* Loading spinner optimization */
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  },

  // Optimize viewport for mobile
  optimizeViewport: () => {
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      viewport.setAttribute('content', 
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
      );
    }
  },

  // Preload critical resources
  preloadCriticalResources: () => {
    // Preload critical fonts
    const fontPreload = document.createElement('link');
    fontPreload.rel = 'preload';
    fontPreload.as = 'font';
    fontPreload.type = 'font/woff2';
    fontPreload.crossOrigin = 'anonymous';
    // Add actual font URLs here
    
    // Preload critical images
    const imagePreload = document.createElement('link');
    imagePreload.rel = 'preload';
    imagePreload.as = 'image';
    // Add critical image URLs here
  },

  // Setup performance observers
  setupPerformanceObservers: () => {
    if ('PerformanceObserver' in window) {
      // Monitor long tasks
      const longTaskObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            console.warn('Long task detected:', entry);
          }
        }
      });
      
      try {
        longTaskObserver.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        // Longtask observer not supported
      }

      // Monitor layout shifts
      const layoutShiftObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if ((entry as any).value > 0.1) {
            console.warn('Layout shift detected:', entry);
          }
        }
      });
      
      try {
        layoutShiftObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        // Layout shift observer not supported
      }
    }
  },
};

// Main initialization function
export const initializePerformanceOptimizations = () => {
  console.log('Initializing performance optimizations...');
  
  // Get device-specific performance settings
  const config = DevicePerformance.adaptPerformanceSettings();
  console.log('Device performance config:', config);
  console.log('Device info:', DevicePerformance.getDeviceInfo());
  
  // Initialize performance monitoring
  if (config.enablePerformanceMonitoring) {
    PerformanceMonitor.startMonitoring();
    PerformanceOptimizer.setupPerformanceObservers();
    monitorEventListenerPerformance();
  }
  
  // Initialize lazy loading
  if (config.enableLazyLoading) {
    initializeLazyLoading();
  }
  
  // Setup event listener cleanup
  setupEventListenerCleanup();
  
  // Apply CSS optimizations
  PerformanceOptimizer.optimizeCSS();
  PerformanceOptimizer.optimizeViewport();
  PerformanceOptimizer.preloadCriticalResources();
  
  // Memory monitoring
  if ('memory' in performance) {
    setInterval(() => {
      const memory = (performance as any).memory;
      const usage = memory.usedJSHeapSize / memory.totalJSHeapSize;
      
      if (usage > 0.9) {
        console.warn('High memory usage detected:', {
          used: Math.round(memory.usedJSHeapSize / 1024 / 1024) + 'MB',
          total: Math.round(memory.totalJSHeapSize / 1024 / 1024) + 'MB',
          percentage: Math.round(usage * 100) + '%',
        });
      }
    }, config.memoryCheckInterval);
  }
  
  console.log('Performance optimizations initialized');
};

// Cleanup function for app unmount
export const cleanupPerformanceOptimizations = () => {
  PerformanceMonitor.stopMonitoring();
  // Additional cleanup will be handled by individual managers
};