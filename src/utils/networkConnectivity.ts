import { ErrorCreators } from './errorHandling';

export interface NetworkStatus {
  isOnline: boolean;
  connectionType: string;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

export interface NetworkChangeEvent {
  isOnline: boolean;
  previousStatus: NetworkStatus;
  currentStatus: NetworkStatus;
  timestamp: Date;
}

export type NetworkChangeCallback = (event: NetworkChangeEvent) => void;

/**
 * Mobile-optimized network connectivity detection utility
 * Provides real-time network status monitoring with mobile-specific considerations
 */
export class NetworkConnectivityManager {
  private static instance: NetworkConnectivityManager;
  private listeners: Set<NetworkChangeCallback> = new Set();
  private currentStatus: NetworkStatus;
  private isMonitoring = false;
  private onlineHandler?: () => void;
  private offlineHandler?: () => void;
  private connectionChangeHandler?: () => void;

  private constructor() {
    this.currentStatus = this.getCurrentNetworkStatus();
  }

  static getInstance(): NetworkConnectivityManager {
    if (!NetworkConnectivityManager.instance) {
      NetworkConnectivityManager.instance = new NetworkConnectivityManager();
    }
    return NetworkConnectivityManager.instance;
  }

  /**
   * Get current network status with mobile-specific information
   */
  getCurrentNetworkStatus(): NetworkStatus {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    
    // Get connection information if available (mobile browsers)
    const connection = this.getConnectionInfo();
    
    return {
      isOnline,
      connectionType: connection?.type || 'unknown',
      effectiveType: connection?.effectiveType,
      downlink: connection?.downlink,
      rtt: connection?.rtt,
      saveData: connection?.saveData,
    };
  }

  /**
   * Get connection information from Network Information API
   * Available in most mobile browsers
   */
  private getConnectionInfo(): any {
    if (typeof navigator === 'undefined') return null;
    
    // Try different browser implementations
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;
    
    return connection;
  }

  /**
   * Start monitoring network changes
   */
  startMonitoring(): void {
    if (this.isMonitoring || typeof window === 'undefined') return;

    this.isMonitoring = true;

    // Standard online/offline events
    this.onlineHandler = () => this.handleNetworkChange();
    this.offlineHandler = () => this.handleNetworkChange();
    
    window.addEventListener('online', this.onlineHandler);
    window.addEventListener('offline', this.offlineHandler);

    // Mobile-specific connection change events
    const connection = this.getConnectionInfo();
    if (connection) {
      this.connectionChangeHandler = () => this.handleNetworkChange();
      connection.addEventListener('change', this.connectionChangeHandler);
    }

    // Periodic connectivity check for mobile browsers
    // Some mobile browsers don't fire events reliably
    this.startPeriodicCheck();
  }

  /**
   * Stop monitoring network changes
   */
  stopMonitoring(): void {
    if (!this.isMonitoring || typeof window === 'undefined') return;

    this.isMonitoring = false;

    if (this.onlineHandler) {
      window.removeEventListener('online', this.onlineHandler);
    }
    if (this.offlineHandler) {
      window.removeEventListener('offline', this.offlineHandler);
    }

    const connection = this.getConnectionInfo();
    if (connection && this.connectionChangeHandler) {
      connection.removeEventListener('change', this.connectionChangeHandler);
    }

    this.stopPeriodicCheck();
  }

  private periodicCheckInterval?: NodeJS.Timeout;

  /**
   * Start periodic connectivity check for mobile reliability
   */
  private startPeriodicCheck(): void {
    this.periodicCheckInterval = setInterval(() => {
      this.handleNetworkChange();
    }, 30000); // Check every 30 seconds
  }

  /**
   * Stop periodic connectivity check
   */
  private stopPeriodicCheck(): void {
    if (this.periodicCheckInterval) {
      clearInterval(this.periodicCheckInterval);
      this.periodicCheckInterval = undefined;
    }
  }

  /**
   * Handle network status changes
   */
  private handleNetworkChange(): void {
    const previousStatus = { ...this.currentStatus };
    const currentStatus = this.getCurrentNetworkStatus();

    // Only notify if status actually changed
    if (this.hasStatusChanged(previousStatus, currentStatus)) {
      this.currentStatus = currentStatus;

      const event: NetworkChangeEvent = {
        isOnline: currentStatus.isOnline,
        previousStatus,
        currentStatus,
        timestamp: new Date(),
      };

      this.notifyListeners(event);
    }
  }

  /**
   * Check if network status has meaningfully changed
   */
  private hasStatusChanged(previous: NetworkStatus, current: NetworkStatus): boolean {
    return (
      previous.isOnline !== current.isOnline ||
      previous.connectionType !== current.connectionType ||
      previous.effectiveType !== current.effectiveType
    );
  }

  /**
   * Notify all listeners of network changes
   */
  private notifyListeners(event: NetworkChangeEvent): void {
    this.listeners.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('Error in network change callback:', error);
      }
    });
  }

  /**
   * Add network change listener
   */
  addListener(callback: NetworkChangeCallback): () => void {
    this.listeners.add(callback);

    // Start monitoring when first listener is added
    if (this.listeners.size === 1) {
      this.startMonitoring();
    }

    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
      
      // Stop monitoring when no listeners remain
      if (this.listeners.size === 0) {
        this.stopMonitoring();
      }
    };
  }

  /**
   * Remove network change listener
   */
  removeListener(callback: NetworkChangeCallback): void {
    this.listeners.delete(callback);
    
    if (this.listeners.size === 0) {
      this.stopMonitoring();
    }
  }

  /**
   * Test actual connectivity by making a lightweight request
   * Useful for mobile browsers where navigator.onLine isn't reliable
   */
  async testConnectivity(timeout: number = 5000): Promise<boolean> {
    if (typeof fetch === 'undefined') return this.currentStatus.isOnline;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      // Use a lightweight endpoint or fallback to current origin
      const testUrl = '/favicon.ico?' + Date.now(); // Cache busting
      
      const response = await fetch(testUrl, {
        method: 'HEAD',
        signal: controller.signal,
        cache: 'no-cache',
      });

      clearTimeout(timeoutId);
      return response.ok || response.status === 404; // 404 is still a connection
    } catch (error) {
      return false;
    }
  }

  /**
   * Get connection quality assessment for mobile
   */
  getConnectionQuality(): 'excellent' | 'good' | 'fair' | 'poor' | 'unknown' {
    const connection = this.getConnectionInfo();
    
    if (!connection || !connection.effectiveType) {
      return 'unknown';
    }

    switch (connection.effectiveType) {
      case '4g':
        return 'excellent';
      case '3g':
        return 'good';
      case '2g':
        return 'fair';
      case 'slow-2g':
        return 'poor';
      default:
        return 'unknown';
    }
  }

  /**
   * Check if connection is suitable for heavy operations
   */
  isSuitableForHeavyOperations(): boolean {
    const connection = this.getConnectionInfo();
    
    if (!this.currentStatus.isOnline) return false;
    
    // Respect user's data saving preference
    if (connection?.saveData) return false;
    
    // Check connection quality
    const quality = this.getConnectionQuality();
    return quality === 'excellent' || quality === 'good';
  }

  /**
   * Get current status
   */
  getStatus(): NetworkStatus {
    return { ...this.currentStatus };
  }

  /**
   * Create network error with current context
   */
  createNetworkError(message: string, originalError?: Error): any {
    return ErrorCreators.networkError(
      message,
      originalError,
      {
        networkStatus: this.currentStatus,
        connectionQuality: this.getConnectionQuality(),
        timestamp: new Date().toISOString(),
      }
    );
  }
}

/**
 * Hook for React components to use network connectivity
 */
export function useNetworkConnectivity() {
  const [status, setStatus] = React.useState<NetworkStatus>(() => 
    NetworkConnectivityManager.getInstance().getStatus()
  );

  React.useEffect(() => {
    const manager = NetworkConnectivityManager.getInstance();
    
    const unsubscribe = manager.addListener((event) => {
      setStatus(event.currentStatus);
    });

    return unsubscribe;
  }, []);

  const testConnectivity = React.useCallback(async (timeout?: number) => {
    const manager = NetworkConnectivityManager.getInstance();
    return await manager.testConnectivity(timeout);
  }, []);

  const getConnectionQuality = React.useCallback(() => {
    const manager = NetworkConnectivityManager.getInstance();
    return manager.getConnectionQuality();
  }, []);

  return {
    status,
    isOnline: status.isOnline,
    connectionType: status.connectionType,
    effectiveType: status.effectiveType,
    testConnectivity,
    getConnectionQuality,
    isSuitableForHeavyOperations: NetworkConnectivityManager.getInstance().isSuitableForHeavyOperations(),
  };
}

// Import React for the hook
import React from 'react';