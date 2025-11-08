import { PerformanceMetrics } from './types';

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private fps: number = 60;
  private frameTimes: number[] = [];
  private readonly maxFrameTimeHistory = 60;

  /**
   * Calculate current FPS
   */
  calculateFPS(): number {
    const now = performance.now();
    const delta = now - this.lastTime;
    
    if (delta > 0) {
      this.fps = Math.round(1000 / delta);
    }
    
    this.lastTime = now;
    this.frameCount++;
    
    // Track frame times for averaging
    this.frameTimes.push(delta);
    if (this.frameTimes.length > this.maxFrameTimeHistory) {
      this.frameTimes.shift();
    }
    
    return this.fps;
  }

  /**
   * Get average frame time
   */
  getAverageFrameTime(): number {
    if (this.frameTimes.length === 0) return 0;
    const sum = this.frameTimes.reduce((a, b) => a + b, 0);
    return sum / this.frameTimes.length;
  }

  /**
   * Get memory usage (if available)
   */
  getMemoryUsage(): number {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return memory.usedJSHeapSize / 1048576; // Convert to MB
    }
    return 0;
  }

  /**
   * Measure execution time of a function
   */
  measureExecutionTime<T>(fn: () => T): { result: T; time: number } {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    return { result, time: end - start };
  }

  /**
   * Get comprehensive performance metrics
   */
  getMetrics(): PerformanceMetrics {
    return {
      fps: this.fps,
      memoryUsage: this.getMemoryUsage(),
      renderTime: this.getAverageFrameTime(),
      dataProcessingTime: 0, // Will be set by caller
      frameCount: this.frameCount,
      lastUpdate: performance.now(),
    };
  }

  /**
   * Reset metrics
   */
  reset(): void {
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.frameTimes = [];
  }
}

/**
 * Throttle function calls
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return function (this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Debounce function calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return function (this: any, ...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

/**
 * Request animation frame with fallback
 */
export function requestAnimationFramePolyfill(callback: FrameRequestCallback): number {
  if (typeof window !== 'undefined' && window.requestAnimationFrame) {
    return window.requestAnimationFrame(callback);
  }
  return setTimeout(callback, 16) as unknown as number;
}

