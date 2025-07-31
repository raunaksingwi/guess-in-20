import React, { Suspense, lazy, ComponentType } from 'react';

// Lazy loading utilities for improved mobile performance

// Generic lazy loading wrapper with error boundary
export const createLazyComponent = <T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
) => {
  const LazyComponent = lazy(importFunc);
  
  const WrappedComponent = (props: React.ComponentProps<T>) => {
    const FallbackComponent = fallback || DefaultLoadingFallback;
    
    return (
      <Suspense fallback={<FallbackComponent />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };

  return WrappedComponent;
};

// Default loading fallback component
const DefaultLoadingFallback: React.FC = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100px',
    opacity: 0.7,
  }}>
    <div style={{
      width: '20px',
      height: '20px',
      border: '2px solid #f3f3f3',
      borderTop: '2px solid #3498db',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    }} />
  </div>
);

// Intersection Observer based lazy loading for components
export class LazyComponentLoader {
  private static observer: IntersectionObserver | null = null;
  private static loadedComponents = new Set<string>();

  static initialize() {
    if (typeof window === 'undefined' || this.observer) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const componentId = entry.target.getAttribute('data-lazy-id');
            if (componentId && !this.loadedComponents.has(componentId)) {
              this.loadedComponents.add(componentId);
              const event = new CustomEvent('lazyload', { detail: { componentId } });
              entry.target.dispatchEvent(event);
            }
          }
        });
      },
      {
        rootMargin: '50px', // Load components 50px before they come into view
        threshold: 0.1,
      }
    );
  }

  static observe(element: Element, componentId: string) {
    if (!this.observer) this.initialize();
    element.setAttribute('data-lazy-id', componentId);
    this.observer?.observe(element);
  }

  static unobserve(element: Element) {
    this.observer?.unobserve(element);
  }

  static cleanup() {
    this.observer?.disconnect();
    this.observer = null;
    this.loadedComponents.clear();
  }
}

// Hook for lazy loading components based on visibility
export const useLazyLoad = (componentId: string) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const elementRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleLazyLoad = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail.componentId === componentId) {
        setIsVisible(true);
      }
    };

    element.addEventListener('lazyload', handleLazyLoad);
    LazyComponentLoader.observe(element, componentId);

    return () => {
      element.removeEventListener('lazyload', handleLazyLoad);
      LazyComponentLoader.unobserve(element);
    };
  }, [componentId]);

  return { isVisible, elementRef };
};

// Image lazy loading utility
export const LazyImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
}> = ({ src, alt, className, style, placeholder }) => {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [isInView, setIsInView] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  return (
    <div style={{ position: 'relative', ...style }} className={className}>
      {!isLoaded && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
          }}
        >
          {placeholder || 'Loading...'}
        </div>
      )}
      <img
        ref={imgRef}
        src={isInView ? src : undefined}
        alt={alt}
        onLoad={handleLoad}
        style={{
          width: '100%',
          height: '100%',
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 0.3s ease',
        }}
      />
    </div>
  );
};

// Code splitting utilities for route-based lazy loading
export const createLazyRoute = (
  importFunc: () => Promise<{ default: ComponentType<any> }>
) => {
  return lazy(importFunc);
};

// Bundle size optimization utilities
export const BundleOptimizer = {
  // Preload critical components
  preloadComponent: (importFunc: () => Promise<{ default: ComponentType<any> }>) => {
    // Preload on idle or after a delay
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => importFunc());
    } else {
      setTimeout(() => importFunc(), 100);
    }
  },

  // Prefetch components that might be needed soon
  prefetchComponent: (importFunc: () => Promise<{ default: ComponentType<any> }>) => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'script';
    // This would need to be implemented with webpack's magic comments
    // or a build-time solution to get the actual chunk URL
    document.head.appendChild(link);
  },

  // Check if component should be loaded based on device capabilities
  shouldLoadComponent: (componentSize: 'small' | 'medium' | 'large' = 'medium'): boolean => {
    const connection = (navigator as any).connection;
    
    if (!connection) return true; // Default to loading if no connection info
    
    const effectiveType = connection.effectiveType;
    const saveData = connection.saveData;
    
    if (saveData) return componentSize === 'small';
    
    switch (effectiveType) {
      case 'slow-2g':
      case '2g':
        return componentSize === 'small';
      case '3g':
        return componentSize !== 'large';
      case '4g':
      default:
        return true;
    }
  },
};

// Memory management for lazy loaded components
export class ComponentMemoryManager {
  private static loadedComponents = new Map<string, { timestamp: number; size: number }>();
  private static maxMemoryUsage = 50 * 1024 * 1024; // 50MB limit
  private static currentMemoryUsage = 0;

  static registerComponent(id: string, estimatedSize: number) {
    this.loadedComponents.set(id, {
      timestamp: Date.now(),
      size: estimatedSize,
    });
    this.currentMemoryUsage += estimatedSize;
    this.checkMemoryUsage();
  }

  static unregisterComponent(id: string) {
    const component = this.loadedComponents.get(id);
    if (component) {
      this.currentMemoryUsage -= component.size;
      this.loadedComponents.delete(id);
    }
  }

  private static checkMemoryUsage() {
    if (this.currentMemoryUsage > this.maxMemoryUsage) {
      this.cleanupOldComponents();
    }
  }

  private static cleanupOldComponents() {
    const sortedComponents = Array.from(this.loadedComponents.entries())
      .sort(([, a], [, b]) => a.timestamp - b.timestamp);

    // Remove oldest components until we're under the limit
    for (const [id, component] of sortedComponents) {
      if (this.currentMemoryUsage <= this.maxMemoryUsage * 0.8) break;
      
      this.unregisterComponent(id);
      
      // Dispatch cleanup event
      window.dispatchEvent(new CustomEvent('component-cleanup', { detail: { id } }));
    }
  }

  static getMemoryUsage() {
    return {
      current: this.currentMemoryUsage,
      max: this.maxMemoryUsage,
      percentage: (this.currentMemoryUsage / this.maxMemoryUsage) * 100,
    };
  }
}

// Performance-aware lazy loading hook
export const usePerformanceLazyLoad = (
  componentId: string,
  estimatedSize: number = 1024 * 100 // 100KB default
) => {
  const [shouldLoad, setShouldLoad] = React.useState(false);
  const { isVisible, elementRef } = useLazyLoad(componentId);

  React.useEffect(() => {
    if (isVisible && BundleOptimizer.shouldLoadComponent('medium')) {
      setShouldLoad(true);
      ComponentMemoryManager.registerComponent(componentId, estimatedSize);
    }

    return () => {
      ComponentMemoryManager.unregisterComponent(componentId);
    };
  }, [isVisible, componentId, estimatedSize]);

  return { shouldLoad, elementRef };
};

// Initialize lazy loading system
export const initializeLazyLoading = () => {
  LazyComponentLoader.initialize();
  
  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    LazyComponentLoader.cleanup();
  });
};