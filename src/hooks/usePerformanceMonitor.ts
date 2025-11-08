'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { PerformanceMetrics } from '@/lib/types';
import { PerformanceMonitor } from '@/lib/performanceUtils';

/**
 * Hook for monitoring dashboard performance metrics
 */
export function usePerformanceMonitor(enabled: boolean = true) {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    memoryUsage: 0,
    renderTime: 0,
    dataProcessingTime: 0,
    frameCount: 0,
    lastUpdate: performance.now(),
  });

  const monitorRef = useRef<PerformanceMonitor>(new PerformanceMonitor());
  const animationFrameRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const updateMetrics = useCallback(() => {
    if (!enabled) return;

    const now = performance.now();
    // Update every 500ms to avoid excessive state updates
    if (now - lastUpdateRef.current < 500) {
      animationFrameRef.current = requestAnimationFrame(updateMetrics);
      return;
    }

    const fps = monitorRef.current.calculateFPS();
    const currentMetrics = monitorRef.current.getMetrics();

    setMetrics({
      ...currentMetrics,
      fps,
    });

    lastUpdateRef.current = now;
    animationFrameRef.current = requestAnimationFrame(updateMetrics);
  }, [enabled]);

  useEffect(() => {
    if (enabled) {
      animationFrameRef.current = requestAnimationFrame(updateMetrics);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [enabled, updateMetrics]);

  const measureDataProcessing = useCallback((fn: () => void) => {
    const { time } = monitorRef.current.measureExecutionTime(fn);
    setMetrics(prev => ({
      ...prev,
      dataProcessingTime: time,
    }));
    return time;
  }, []);

  const reset = useCallback(() => {
    monitorRef.current.reset();
    setMetrics({
      fps: 60,
      memoryUsage: 0,
      renderTime: 0,
      dataProcessingTime: 0,
      frameCount: 0,
      lastUpdate: performance.now(),
    });
  }, []);

  return {
    metrics,
    measureDataProcessing,
    reset,
  };
}

