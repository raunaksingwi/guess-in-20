// Event listener management system for optimal memory usage and performance

export interface EventListenerConfig {
  passive?: boolean;
  once?: boolean;
  capture?: boolean;
  signal?: AbortSignal;
}

export interface ManagedEventListener {
  id: string;
  element: EventTarget;
  event: string;
  handler: EventListener;
  config?: EventListenerConfig;
  cleanup: () => void;
}

// Global event listener manager for memory optimization
export class EventListenerManager {
  private static instance: EventListenerManager;
  private listeners: Map<string, ManagedEventListener> = new Map();
  private abortController: AbortController = new AbortController();
  private throttledListeners: Map<string, { handler: EventListener; timeout?: NodeJS.Timeout }> = new Map();
  private debouncedListeners: Map<string, { handler: EventListener; timeout?: NodeJS.Timeout }> = new Map();

  static getInstance(): EventListenerManager {
    if (!this.instance) {
      this.instance = new EventListenerManager();
    }
    return this.instance;
  }

  // Add event listener with automatic cleanup tracking
  add(
    element: EventTarget,
    event: string,
    handler: EventListener,
    config: EventListenerConfig = {},
    id?: string
  ): string {
    const listenerId = id || this.generateId(element, event);
    
    // Remove existing listener if it exists
    this.remove(listenerId);

    // Use global abort controller if no signal provided
    const finalConfig = {
      ...config,
      signal: config.signal || this.abortController.signal,
    };

    const cleanup = () => {
      element.removeEventListener(event, handler, finalConfig);
      this.listeners.delete(listenerId);
    };

    const managedListener: ManagedEventListener = {
      id: listenerId,
      element,
      event,
      handler,
      config: finalConfig,
      cleanup,
    };

    element.addEventListener(event, handler, finalConfig);
    this.listeners.set(listenerId, managedListener);

    return listenerId;
  }

  // Add throttled event listener
  addThrottled(
    element: EventTarget,
    event: string,
    handler: EventListener,
    delay: number = 16, // ~60fps
    config: EventListenerConfig = {},
    id?: string
  ): string {
    const listenerId = id || this.generateId(element, event, 'throttled');
    
    const throttledHandler = this.createThrottledHandler(handler, delay, listenerId);
    
    return this.add(element, event, throttledHandler, config, listenerId);
  }

  // Add debounced event listener
  addDebounced(
    element: EventTarget,
    event: string,
    handler: EventListener,
    delay: number = 300,
    config: EventListenerConfig = {},
    id?: string
  ): string {
    const listenerId = id || this.generateId(element, event, 'debounced');
    
    const debouncedHandler = this.createDebouncedHandler(handler, delay, listenerId);
    
    return this.add(element, event, debouncedHandler, config, listenerId);
  }

  // Remove specific event listener
  remove(id: string): boolean {
    const listener = this.listeners.get(id);
    if (listener) {
      listener.cleanup();
      
      // Clean up throttled/debounced timers
      const throttled = this.throttledListeners.get(id);
      if (throttled?.timeout) {
        clearTimeout(throttled.timeout);
        this.throttledListeners.delete(id);
      }
      
      const debounced = this.debouncedListeners.get(id);
      if (debounced?.timeout) {
        clearTimeout(debounced.timeout);
        this.debouncedListeners.delete(id);
      }
      
      return true;
    }
    return false;
  }

  // Remove all listeners for a specific element
  removeForElement(element: EventTarget): number {
    let removedCount = 0;
    
    for (const [id, listener] of this.listeners.entries()) {
      if (listener.element === element) {
        this.remove(id);
        removedCount++;
      }
    }
    
    return removedCount;
  }

  // Remove all listeners for a specific event type
  removeForEvent(event: string): number {
    let removedCount = 0;
    
    for (const [id, listener] of this.listeners.entries()) {
      if (listener.event === event) {
        this.remove(id);
        removedCount++;
      }
    }
    
    return removedCount;
  }

  // Remove all listeners
  removeAll(): void {
    // Use abort controller to remove all listeners at once
    this.abortController.abort();
    
    // Clear all timers
    for (const throttled of this.throttledListeners.values()) {
      if (throttled.timeout) clearTimeout(throttled.timeout);
    }
    
    for (const debounced of this.debouncedListeners.values()) {
      if (debounced.timeout) clearTimeout(debounced.timeout);
    }
    
    // Clear all maps
    this.listeners.clear();
    this.throttledListeners.clear();
    this.debouncedListeners.clear();
    
    // Create new abort controller for future listeners
    this.abortController = new AbortController();
  }

  // Get listener statistics
  getStats(): {
    total: number;
    throttled: number;
    debounced: number;
    byEvent: Record<string, number>;
  } {
    const byEvent: Record<string, number> = {};
    
    for (const listener of this.listeners.values()) {
      byEvent[listener.event] = (byEvent[listener.event] || 0) + 1;
    }
    
    return {
      total: this.listeners.size,
      throttled: this.throttledListeners.size,
      debounced: this.debouncedListeners.size,
      byEvent,
    };
  }

  private generateId(element: EventTarget, event: string, type?: string): string {
    const elementId = (element as any).id || 
                     (element as any).tagName || 
                     element.constructor.name;
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${elementId}-${event}-${type || 'normal'}-${timestamp}-${random}`;
  }

  private createThrottledHandler(
    handler: EventListener,
    delay: number,
    id: string
  ): EventListener {
    return (event: Event) => {
      const throttled = this.throttledListeners.get(id);
      
      if (!throttled || !throttled.timeout) {
        handler(event);
        
        const timeout = setTimeout(() => {
          const current = this.throttledListeners.get(id);
          if (current) {
            current.timeout = undefined;
          }
        }, delay);
        
        this.throttledListeners.set(id, { handler, timeout });
      }
    };
  }

  private createDebouncedHandler(
    handler: EventListener,
    delay: number,
    id: string
  ): EventListener {
    return (event: Event) => {
      const debounced = this.debouncedListeners.get(id);
      
      if (debounced?.timeout) {
        clearTimeout(debounced.timeout);
      }
      
      const timeout = setTimeout(() => {
        handler(event);
        this.debouncedListeners.delete(id);
      }, delay);
      
      this.debouncedListeners.set(id, { handler, timeout });
    };
  }
}

// React hook for managed event listeners
export const useManagedEventListener = (
  element: EventTarget | null,
  event: string,
  handler: EventListener,
  config: EventListenerConfig = {},
  dependencies: React.DependencyList = []
) => {
  const listenerIdRef = React.useRef<string>();
  const manager = EventListenerManager.getInstance();

  React.useEffect(() => {
    if (!element) return;

    // Remove previous listener
    if (listenerIdRef.current) {
      manager.remove(listenerIdRef.current);
    }

    // Add new listener
    listenerIdRef.current = manager.add(element, event, handler, config);

    return () => {
      if (listenerIdRef.current) {
        manager.remove(listenerIdRef.current);
      }
    };
  }, [element, event, ...dependencies]);
};

// React hook for throttled event listeners
export const useThrottledEventListener = (
  element: EventTarget | null,
  event: string,
  handler: EventListener,
  delay: number = 16,
  config: EventListenerConfig = {},
  dependencies: React.DependencyList = []
) => {
  const listenerIdRef = React.useRef<string>();
  const manager = EventListenerManager.getInstance();

  React.useEffect(() => {
    if (!element) return;

    if (listenerIdRef.current) {
      manager.remove(listenerIdRef.current);
    }

    listenerIdRef.current = manager.addThrottled(element, event, handler, delay, config);

    return () => {
      if (listenerIdRef.current) {
        manager.remove(listenerIdRef.current);
      }
    };
  }, [element, event, delay, ...dependencies]);
};

// React hook for debounced event listeners
export const useDebouncedEventListener = (
  element: EventTarget | null,
  event: string,
  handler: EventListener,
  delay: number = 300,
  config: EventListenerConfig = {},
  dependencies: React.DependencyList = []
) => {
  const listenerIdRef = React.useRef<string>();
  const manager = EventListenerManager.getInstance();

  React.useEffect(() => {
    if (!element) return;

    if (listenerIdRef.current) {
      manager.remove(listenerIdRef.current);
    }

    listenerIdRef.current = manager.addDebounced(element, event, handler, delay, config);

    return () => {
      if (listenerIdRef.current) {
        manager.remove(listenerIdRef.current);
      }
    };
  }, [element, event, delay, ...dependencies]);
};

// Utility for cleaning up all event listeners on app unmount
export const setupEventListenerCleanup = () => {
  const manager = EventListenerManager.getInstance();
  
  const cleanup = () => {
    manager.removeAll();
  };

  // Clean up on page unload
  window.addEventListener('beforeunload', cleanup);
  
  // Clean up on visibility change (mobile app backgrounding)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      // Optionally clean up some listeners when app goes to background
      const stats = manager.getStats();
      console.log('Event listeners before background:', stats);
    }
  });

  return cleanup;
};

// Performance monitoring for event listeners
export const monitorEventListenerPerformance = () => {
  const manager = EventListenerManager.getInstance();
  
  setInterval(() => {
    const stats = manager.getStats();
    
    if (stats.total > 100) {
      console.warn('High number of event listeners detected:', stats);
    }
    
    // Log memory usage if available
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      console.log('Memory usage:', {
        used: Math.round(memory.usedJSHeapSize / 1024 / 1024) + 'MB',
        total: Math.round(memory.totalJSHeapSize / 1024 / 1024) + 'MB',
        listeners: stats.total,
      });
    }
  }, 30000); // Check every 30 seconds
};