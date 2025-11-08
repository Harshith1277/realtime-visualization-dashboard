'use client';

import { useRef, useEffect, useCallback, useMemo } from 'react';
import { DataPoint, ChartDimensions, RenderState } from '@/lib/types';
import { CanvasRenderer } from '@/lib/canvasUtils';
import { calculateTicks, formatTimestamp } from '@/lib/canvasUtils';
import { throttle } from '@/lib/performanceUtils';

interface UseChartRendererOptions {
  dimensions: ChartDimensions;
  data: DataPoint[];
  color?: string;
  type?: 'line' | 'bar' | 'scatter';
  renderState?: RenderState;
}

/**
 * Hook for efficient canvas chart rendering
 * Uses requestAnimationFrame and dirty region updates
 */
export function useChartRenderer(options: UseChartRendererOptions) {
  const {
    dimensions,
    data,
    color = '#3b82f6',
    type = 'line',
    renderState,
  } = options;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastRenderTimeRef = useRef<number>(0);

  // Initialize renderer
  useEffect(() => {
    try {
      if (canvasRef.current && !rendererRef.current) {
        rendererRef.current = new CanvasRenderer(canvasRef.current, dimensions);
      }
    } catch (error) {
      console.error('Error initializing canvas renderer:', error);
    }
  }, [dimensions]);

  // Update dimensions when they change
  useEffect(() => {
    if (rendererRef.current && canvasRef.current) {
      rendererRef.current.updateDimensions(dimensions, canvasRef.current);
    }
  }, [dimensions]);

  // Calculate scales
  const scales = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        xScale: (t: number) => 0,
        yScale: (v: number) => 0,
        minValue: 0,
        maxValue: 0,
        timeRange: undefined,
      };
    }

    const timeRange = renderState?.visibleRange || {
      start: data && data.length > 0 ? data[0].timestamp : Date.now(),
      end: data && data.length > 0 ? data[data.length - 1].timestamp : Date.now(),
    };

    const values = data.map(d => d.value);
    const rawMinValue = Math.min(...values);
    const rawMaxValue = Math.max(...values);
    
    // Add padding to y-axis range (5% on each side) to prevent clipping
    const valueRange = rawMaxValue - rawMinValue || 1;
    const paddingPercent = 0.05; // 5% padding
    const paddingAmount = valueRange * paddingPercent;
    
    const minValue = rawMinValue - paddingAmount;
    const maxValue = rawMaxValue + paddingAmount;
    const adjustedValueRange = maxValue - minValue || 1;

    const xScale = (timestamp: number) => {
      const normalized = (timestamp - timeRange.start) / (timeRange.end - timeRange.start || 1);
      return (
        dimensions.padding.left +
        normalized * (dimensions.width - dimensions.padding.left - dimensions.padding.right)
      );
    };

    const yScale = (value: number) => {
      // Clamp value to prevent going beyond bounds
      const clampedValue = Math.max(minValue, Math.min(maxValue, value));
      const normalized = (clampedValue - minValue) / adjustedValueRange;
      const y = dimensions.height -
        dimensions.padding.bottom -
        normalized * (dimensions.height - dimensions.padding.top - dimensions.padding.bottom);
      // Clamp y coordinate to ensure it stays within chart bounds
      return Math.max(
        dimensions.padding.top,
        Math.min(dimensions.height - dimensions.padding.bottom, y)
      );
    };

    return { xScale, yScale, minValue, maxValue, timeRange };
  }, [data, dimensions, renderState]);

  // Render function
  const render = useCallback(() => {
    try {
      if (!rendererRef.current || !data || data.length === 0) return;

      const renderer = rendererRef.current;
      const now = performance.now();

      // Throttle to ~60fps
      if (now - lastRenderTimeRef.current < 16) {
        return;
      }

      lastRenderTimeRef.current = now;

      renderer.clear();

      // Draw grid
      const xTicks = calculateTicks(
        dimensions.padding.left,
        dimensions.width - dimensions.padding.right,
        10
      );
      const yTicks = calculateTicks(
        dimensions.padding.top,
        dimensions.height - dimensions.padding.bottom,
        8
      );
      renderer.drawGrid(xTicks, yTicks);

      // Transform data points
      const points = renderer.transformPoints(data, scales.xScale, scales.yScale);

      // Draw chart based on type
      switch (type) {
        case 'line':
          // Clamp line points to stay within chart bounds
          const clampedLinePoints = points.map(point => ({
            x: Math.max(
              dimensions.padding.left,
              Math.min(dimensions.width - dimensions.padding.right, point.x)
            ),
            y: Math.max(
              dimensions.padding.top,
              Math.min(dimensions.height - dimensions.padding.bottom, point.y)
            ),
          }));
          renderer.drawLine(clampedLinePoints, color);
          break;
        case 'bar':
          const barWidth = (dimensions.width - dimensions.padding.left - dimensions.padding.right) / data.length;
          const chartBottom = dimensions.height - dimensions.padding.bottom;
          const chartTop = dimensions.padding.top;
          const bars = points.map((point, i) => {
            // Clamp point.y to stay within chart bounds (top to bottom)
            const clampedY = Math.max(
              chartTop,
              Math.min(chartBottom, point.y)
            );
            
            // Bars start from the bottom axis and extend upward
            // barY is the top of the bar (where the value is)
            // barHeight is the distance from barY to the bottom axis
            const barY = clampedY;
            const barHeight = chartBottom - barY;
            
            // Ensure bar doesn't exceed chart bounds
            const finalBarY = Math.max(chartTop, Math.min(chartBottom, barY));
            const finalBarHeight = Math.max(0, Math.min(barHeight, chartBottom - chartTop));
            
            return {
              x: Math.max(
                dimensions.padding.left,
                Math.min(dimensions.width - dimensions.padding.right, point.x - barWidth / 2)
              ),
              y: finalBarY,
              width: barWidth * 0.8,
              height: finalBarHeight,
            };
          });
          renderer.drawBars(bars, color);
          break;
        case 'scatter':
          // Clamp scatter points to stay within chart bounds
          const clampedScatterPoints = points.map(point => ({
            x: Math.max(
              dimensions.padding.left,
              Math.min(dimensions.width - dimensions.padding.right, point.x)
            ),
            y: Math.max(
              dimensions.padding.top,
              Math.min(dimensions.height - dimensions.padding.bottom, point.y)
            ),
          }));
          renderer.drawScatter(clampedScatterPoints, color, 3);
          break;
      }

      // Draw axes
      const xTickLabels = xTicks.map(x => ({
        value: x,
        label: formatTimestamp(
          (scales.timeRange?.start || 0) +
            ((x - dimensions.padding.left) / (dimensions.width - dimensions.padding.left - dimensions.padding.right)) *
              ((scales.timeRange?.end || Date.now()) - (scales.timeRange?.start || 0))
        ),
      }));

      const yTickLabels = yTicks.map(y => {
        // Calculate the actual value at this y position
        const normalized = (dimensions.height - dimensions.padding.bottom - y) / 
          (dimensions.height - dimensions.padding.top - dimensions.padding.bottom);
        const minVal = scales.minValue ?? 0;
        const maxVal = scales.maxValue ?? 0;
        const value = minVal + normalized * (maxVal - minVal);
        return {
          value: y,
          label: value.toFixed(1),
        };
      });

      renderer.drawAxes('Time', 'Value', xTickLabels, yTickLabels);
    } catch (error) {
      console.error('Error rendering chart:', error);
    }
  }, [data, dimensions, color, type, scales]);

  // Throttled render for performance
  const throttledRender = useMemo(
    () => throttle(() => render(), 16),
    [render]
  );

  // Animation loop
  useEffect(() => {
    const animate = () => {
      throttledRender();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [throttledRender]);

  // Force render on data change
  useEffect(() => {
    render();
  }, [render]);

  return {
    canvasRef,
    render,
  };
}

