'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';

interface UseVirtualizationOptions {
  itemHeight: number;
  containerHeight: number;
  totalItems: number;
  overscan?: number;
}

/**
 * Hook for virtual scrolling to handle large datasets efficiently
 */
export function useVirtualization(options: UseVirtualizationOptions) {
  const { itemHeight, containerHeight, totalItems, overscan = 5 } = options;
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate visible range
  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const endIndex = Math.min(totalItems - 1, startIndex + visibleCount + overscan * 2);

    return {
      startIndex,
      endIndex,
      visibleCount: endIndex - startIndex + 1,
    };
  }, [scrollTop, itemHeight, containerHeight, totalItems, overscan]);

  // Calculate offset for positioning
  const offsetY = useMemo(() => {
    return visibleRange.startIndex * itemHeight;
  }, [visibleRange.startIndex, itemHeight]);

  // Total height of all items
  const totalHeight = useMemo(() => {
    return totalItems * itemHeight;
  }, [totalItems, itemHeight]);

  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  // Scroll to specific index
  const scrollToIndex = useCallback((index: number) => {
    if (containerRef.current) {
      containerRef.current.scrollTop = index * itemHeight;
      setScrollTop(index * itemHeight);
    }
  }, [itemHeight]);

  return {
    visibleRange,
    offsetY,
    totalHeight,
    handleScroll,
    scrollToIndex,
    containerRef,
  };
}

