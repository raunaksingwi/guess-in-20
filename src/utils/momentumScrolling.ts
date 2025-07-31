// Momentum scrolling utilities for mobile chat interface
import React from 'react';
import { Animated, ScrollView } from 'react-native';

export interface MomentumScrollConfig {
  decelerationRate: number;
  snapToInterval?: number;
  snapToAlignment?: 'start' | 'center' | 'end';
  bounces?: boolean;
  bouncesZoom?: boolean;
  maximumZoomScale?: number;
  minimumZoomScale?: number;
  showsVerticalScrollIndicator?: boolean;
  showsHorizontalScrollIndicator?: boolean;
  scrollEventThrottle?: number;
}

export interface ScrollMetrics {
  contentOffset: { x: number; y: number };
  contentSize: { width: number; height: number };
  layoutMeasurement: { width: number; height: number };
  velocity?: { x: number; y: number };
}

export class MomentumScrollManager {
  private scrollViewRef: React.RefObject<ScrollView>;
  private config: Required<MomentumScrollConfig>;
  private lastScrollTime: number = 0;
  private scrollHistory: Array<{ offset: number; time: number }> = [];
  private isScrolling: boolean = false;
  private scrollEndTimer: NodeJS.Timeout | null = null;

  constructor(
    scrollViewRef: React.RefObject<ScrollView>,
    config: Partial<MomentumScrollConfig> = {}
  ) {
    this.scrollViewRef = scrollViewRef;
    this.config = {
      decelerationRate: 0.998, // iOS-like momentum
      snapToInterval: undefined,
      snapToAlignment: 'start',
      bounces: true,
      bouncesZoom: false,
      maximumZoomScale: 1,
      minimumZoomScale: 1,
      showsVerticalScrollIndicator: false,
      showsHorizontalScrollIndicator: false,
      scrollEventThrottle: 16, // 60fps
      ...config,
    };
  }

  // Get scroll view props with momentum configuration
  getScrollViewProps() {
    return {
      decelerationRate: this.config.decelerationRate,
      snapToInterval: this.config.snapToInterval,
      snapToAlignment: this.config.snapToAlignment,
      bounces: this.config.bounces,
      bouncesZoom: this.config.bouncesZoom,
      maximumZoomScale: this.config.maximumZoomScale,
      minimumZoomScale: this.config.minimumZoomScale,
      showsVerticalScrollIndicator: this.config.showsVerticalScrollIndicator,
      showsHorizontalScrollIndicator: this.config.showsHorizontalScrollIndicator,
      scrollEventThrottle: this.config.scrollEventThrottle,
      onScroll: this.handleScroll,
      onScrollBeginDrag: this.handleScrollBeginDrag,
      onScrollEndDrag: this.handleScrollEndDrag,
      onMomentumScrollBegin: this.handleMomentumScrollBegin,
      onMomentumScrollEnd: this.handleMomentumScrollEnd,
    };
  }

  // Handle scroll events to track velocity
  private handleScroll = (event: any) => {
    const { contentOffset } = event.nativeEvent;
    const currentTime = Date.now();
    
    // Add to scroll history for velocity calculation
    this.scrollHistory.push({
      offset: contentOffset.y,
      time: currentTime,
    });

    // Keep only recent history (last 100ms)
    this.scrollHistory = this.scrollHistory.filter(
      item => currentTime - item.time < 100
    );

    this.lastScrollTime = currentTime;
  };

  // Handle scroll begin drag
  private handleScrollBeginDrag = () => {
    this.isScrolling = true;
    this.clearScrollEndTimer();
  };

  // Handle scroll end drag
  private handleScrollEndDrag = (event: any) => {
    const velocity = this.calculateVelocity();
    
    // If velocity is high enough, let momentum continue
    if (Math.abs(velocity) > 0.1) {
      // Momentum will continue, wait for momentum end
      return;
    }
    
    // Low velocity, consider scroll ended
    this.handleScrollEnd();
  };

  // Handle momentum scroll begin
  private handleMomentumScrollBegin = () => {
    this.isScrolling = true;
    this.clearScrollEndTimer();
  };

  // Handle momentum scroll end
  private handleMomentumScrollEnd = () => {
    this.handleScrollEnd();
  };

  // Handle scroll end (common logic)
  private handleScrollEnd = () => {
    this.isScrolling = false;
    this.scrollHistory = [];
    this.clearScrollEndTimer();
  };

  // Calculate current scroll velocity
  private calculateVelocity(): number {
    if (this.scrollHistory.length < 2) return 0;

    const recent = this.scrollHistory.slice(-5); // Use last 5 points
    const first = recent[0];
    const last = recent[recent.length - 1];

    const deltaOffset = last.offset - first.offset;
    const deltaTime = last.time - first.time;

    return deltaTime > 0 ? deltaOffset / deltaTime : 0;
  }

  // Clear scroll end timer
  private clearScrollEndTimer() {
    if (this.scrollEndTimer) {
      clearTimeout(this.scrollEndTimer);
      this.scrollEndTimer = null;
    }
  }

  // Scroll to bottom with momentum
  scrollToBottom(animated: boolean = true) {
    this.scrollViewRef.current?.scrollToEnd({ animated });
  }

  // Scroll to top with momentum
  scrollToTop(animated: boolean = true) {
    this.scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated });
  }

  // Scroll to specific offset with momentum
  scrollToOffset(offset: number, animated: boolean = true) {
    this.scrollViewRef.current?.scrollTo({ x: 0, y: offset, animated });
  }

  // Get current scroll metrics
  getCurrentMetrics(): Promise<ScrollMetrics> {
    return new Promise((resolve) => {
      // This is a simplified version - in a real implementation,
      // you'd need to get the actual content offset and size from scroll events
      resolve({
        contentOffset: { x: 0, y: 0 }, // Would need actual values from scroll events
        contentSize: { width: 0, height: 0 }, // Would need actual values from scroll events
        layoutMeasurement: { width: 0, height: 0 }, // Would need actual values from scroll events
      });
    });
  }

  // Check if currently scrolling
  isCurrentlyScrolling(): boolean {
    return this.isScrolling;
  }

  // Update configuration
  updateConfig(newConfig: Partial<MomentumScrollConfig>) {
    this.config = { ...this.config, ...newConfig };
  }

  // Get current velocity
  getCurrentVelocity(): number {
    return this.calculateVelocity();
  }
}

// Factory function for creating momentum scroll manager
export const createMomentumScrollManager = (
  scrollViewRef: React.RefObject<ScrollView>,
  config?: Partial<MomentumScrollConfig>
) => {
  return new MomentumScrollManager(scrollViewRef, config);
};

// Hook for using momentum scrolling
export const useMomentumScrolling = (
  config?: Partial<MomentumScrollConfig>
) => {
  const scrollViewRef = React.useRef<ScrollView>(null);
  const [scrollManager] = React.useState(() => 
    new MomentumScrollManager(scrollViewRef, config)
  );

  React.useEffect(() => {
    return () => {
      // Cleanup if needed
    };
  }, []);

  return {
    scrollViewRef,
    scrollManager,
    scrollViewProps: scrollManager.getScrollViewProps(),
  };
};

// Utility functions for momentum scrolling
export const momentumScrollUtils = {
  // Calculate deceleration rate based on device performance
  getOptimalDecelerationRate: (): number => {
    // Higher performance devices can handle smoother deceleration
    const isHighPerformance = window.devicePixelRatio <= 2;
    return isHighPerformance ? 0.998 : 0.995;
  },

  // Get platform-specific scroll configuration
  getPlatformScrollConfig: (): Partial<MomentumScrollConfig> => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);

    if (isIOS) {
      return {
        decelerationRate: 0.998,
        bounces: true,
        scrollEventThrottle: 16,
      };
    } else if (isAndroid) {
      return {
        decelerationRate: 0.995,
        bounces: false,
        scrollEventThrottle: 8,
      };
    }

    // Web default
    return {
      decelerationRate: 0.996,
      bounces: false,
      scrollEventThrottle: 16,
    };
  },

  // Create smooth scroll animation
  createSmoothScrollAnimation: (
    scrollView: ScrollView,
    targetOffset: number,
    duration: number = 300
  ) => {
    const animatedValue = new Animated.Value(0);
    
    return Animated.timing(animatedValue, {
      toValue: targetOffset,
      duration,
      useNativeDriver: false, // Can't use native driver for scroll
    });
  },
};

export default {
  MomentumScrollManager,
  createMomentumScrollManager,
  useMomentumScrolling,
  momentumScrollUtils,
};