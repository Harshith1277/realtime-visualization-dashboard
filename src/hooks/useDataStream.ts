'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { DataPoint } from '@/lib/types';
import { dataGenerator } from '@/lib/dataGenerator';

interface UseDataStreamOptions {
  interval?: number;
  maxPoints?: number;
  enabled?: boolean;
}

/**
 * Hook for managing real-time data stream
 * Implements sliding window to prevent memory leaks
 */
export function useDataStream(options: UseDataStreamOptions = {}) {
  const { interval = 100, maxPoints = 10000, enabled = true } = options;
  const [data, setData] = useState<DataPoint[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const dataRef = useRef<DataPoint[]>([]);

  // Update ref when data changes
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const startStream = useCallback(() => {
    if (intervalRef.current) return;

    try {
      setIsStreaming(true);
      setError(null);
      intervalRef.current = setInterval(() => {
        try {
          const newPoint = dataGenerator.generatePoint();
          setData(prev => {
            try {
              const updated = [...prev, newPoint];
              // Implement sliding window - keep only last maxPoints
              if (updated.length > maxPoints) {
                return updated.slice(-maxPoints);
              }
              return updated;
            } catch (err) {
              console.error('Error updating data:', err);
              setError(err instanceof Error ? err : new Error('Failed to update data'));
              return prev;
            }
          });
        } catch (err) {
          console.error('Error generating data point:', err);
          setError(err instanceof Error ? err : new Error('Failed to generate data point'));
        }
      }, interval);
    } catch (err) {
      console.error('Error starting stream:', err);
      setError(err instanceof Error ? err : new Error('Failed to start stream'));
      setIsStreaming(false);
    }
  }, [interval, maxPoints]);

  const stopStream = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const clearData = useCallback(() => {
    setData([]);
  }, []);

  const addBatch = useCallback((points: DataPoint[]) => {
    try {
      if (!Array.isArray(points)) {
        throw new Error('Points must be an array');
      }
      setData(prev => {
        try {
          const updated = [...prev, ...points];
          if (updated.length > maxPoints) {
            return updated.slice(-maxPoints);
          }
          return updated;
        } catch (err) {
          console.error('Error adding batch:', err);
          setError(err instanceof Error ? err : new Error('Failed to add batch'));
          return prev;
        }
      });
    } catch (err) {
      console.error('Error in addBatch:', err);
      setError(err instanceof Error ? err : new Error('Failed to add batch'));
    }
  }, [maxPoints]);

  // Auto-start/stop based on enabled prop
  useEffect(() => {
    if (enabled) {
      startStream();
    } else {
      stopStream();
    }

    return () => {
      stopStream();
    };
  }, [enabled, startStream, stopStream]);

  return {
    data,
    isStreaming,
    error,
    startStream,
    stopStream,
    clearData,
    addBatch,
  };
}

