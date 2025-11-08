'use client';

import React, { useRef, useEffect, useMemo } from 'react';
import { ChartDimensions, DataPoint } from '@/lib/types';
import { useData } from '@/components/providers/DataProvider';
import { CanvasRenderer, createColorScale } from '@/lib/canvasUtils';
import { calculateTicks, formatTimestamp } from '@/lib/canvasUtils';

interface HeatmapProps {
  dimensions: ChartDimensions;
  className?: string;
}

export default function Heatmap({ dimensions, className = '' }: HeatmapProps) {
  const { filteredData, error } = useData();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);

  // Initialize renderer
  useEffect(() => {
    try {
      if (canvasRef.current && !rendererRef.current) {
        rendererRef.current = new CanvasRenderer(canvasRef.current, dimensions);
      }
    } catch (err) {
      console.error('Error initializing heatmap renderer:', err);
    }
  }, [dimensions]);

  // Process data for heatmap
  const heatmapData = useMemo(() => {
    if (filteredData.length === 0) {
      return {
        cells: [],
        colorScale: (value: number) => 'rgb(0, 0, 0)',
        minTime: Date.now(),
        maxTime: Date.now(),
        minValue: 0,
        maxValue: 0,
      };
    }

    // Group data into time buckets
    const timeBuckets = 20;
    const valueBuckets = 10;
    const bucketWidth = (dimensions.width - dimensions.padding.left - dimensions.padding.right) / timeBuckets;
    const bucketHeight = (dimensions.height - dimensions.padding.top - dimensions.padding.bottom) / valueBuckets;

    const minTime = Math.min(...filteredData.map(d => d.timestamp));
    const maxTime = Math.max(...filteredData.map(d => d.timestamp));
    const minValue = Math.min(...filteredData.map(d => d.value));
    const maxValue = Math.max(...filteredData.map(d => d.value));

    const timeStep = (maxTime - minTime) / timeBuckets;
    const valueStep = (maxValue - minValue) / valueBuckets;

    const grid: number[][] = Array(timeBuckets)
      .fill(0)
      .map(() => Array(valueBuckets).fill(0));

    filteredData.forEach(point => {
      const timeIndex = Math.min(
        timeBuckets - 1,
        Math.floor((point.timestamp - minTime) / timeStep)
      );
      const valueIndex = Math.min(
        valueBuckets - 1,
        Math.floor((point.value - minValue) / valueStep)
      );
      grid[timeIndex][valueIndex]++;
    });

    const maxCount = Math.max(...grid.flat());
    const colorScale = createColorScale(0, maxCount);

    const cells: {
      x: number;
      y: number;
      width: number;
      height: number;
      intensity: number;
    }[] = [];

    grid.forEach((row, timeIdx) => {
      row.forEach((count, valueIdx) => {
        if (count > 0) {
          cells.push({
            x: dimensions.padding.left + timeIdx * bucketWidth,
            y:
              dimensions.height -
              dimensions.padding.bottom -
              (valueIdx + 1) * bucketHeight,
            width: bucketWidth,
            height: bucketHeight,
            intensity: count,
          });
        }
      });
    });

    return { cells, colorScale, minTime, maxTime, minValue, maxValue };
  }, [filteredData, dimensions]);

  // Render heatmap
  useEffect(() => {
    try {
      if (!rendererRef.current || heatmapData.cells.length === 0) return;

      const renderer = rendererRef.current;
      renderer.clear();
    } catch (err) {
      console.error('Error in heatmap render setup:', err);
      return;
    }

    try {
      const renderer = rendererRef.current;
      if (!renderer) return;

      // Draw heatmap cells
      renderer.drawHeatmap(heatmapData.cells, heatmapData.colorScale);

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

      // Draw axes
      const xTickLabels = xTicks.map(x => ({
        value: x,
        label: formatTimestamp(
          heatmapData.minTime +
            ((x - dimensions.padding.left) /
              (dimensions.width - dimensions.padding.left - dimensions.padding.right)) *
              (heatmapData.maxTime - heatmapData.minTime)
        ),
      }));

      const yTickLabels = yTicks.map(y => ({
        value: y,
        label: (
          heatmapData.maxValue -
          ((y - dimensions.padding.top) /
            (dimensions.height - dimensions.padding.top - dimensions.padding.bottom)) *
            (heatmapData.maxValue - heatmapData.minValue)
        ).toFixed(1),
      }));

      renderer.drawAxes('Time', 'Value', xTickLabels, yTickLabels);
    } catch (err) {
      console.error('Error rendering heatmap:', err);
    }
  }, [heatmapData, dimensions]);

  if (error) {
    return (
      <div className={`heatmap error ${className}`}>
        <div className="chart-error">
          <p>Error loading heatmap: {error.message}</p>
        </div>
      </div>
    );
  }

  if (heatmapData.cells.length === 0) {
    return (
      <div className={`heatmap empty ${className}`}>
        <div className="chart-empty">
          <p>No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`heatmap ${className}`}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
}

