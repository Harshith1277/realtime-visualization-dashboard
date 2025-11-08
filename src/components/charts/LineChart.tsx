'use client';

import React, { useMemo } from 'react';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { ChartDimensions, RenderState } from '@/lib/types';
import { useData } from '@/components/providers/DataProvider';

interface LineChartProps {
  dataKey?: string;
  color?: string;
  dimensions: ChartDimensions;
  renderState?: RenderState;
  className?: string;
}

export default function LineChart({
  dataKey,
  color = '#3b82f6',
  dimensions,
  renderState,
  className = '',
}: LineChartProps) {
  const { filteredData, error } = useData();

  // Filter data by category if dataKey provided
  const chartData = useMemo(() => {
    try {
      if (!dataKey) return filteredData;
      return filteredData.filter(point => point.category === dataKey);
    } catch (err) {
      console.error('Error filtering chart data:', err);
      return [];
    }
  }, [filteredData, dataKey]);

  const { canvasRef } = useChartRenderer({
    dimensions,
    data: chartData,
    color,
    type: 'line',
    renderState,
  });

  if (error) {
    return (
      <div className={`line-chart error ${className}`}>
        <div className="chart-error">
          <p>Error loading chart: {error.message}</p>
        </div>
      </div>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <div className={`line-chart empty ${className}`}>
        <div className="chart-empty">
          <p>No data available{dataKey ? ` for category: ${dataKey}` : ''}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`line-chart ${className}`}>
      <canvas 
        ref={canvasRef} 
        style={{ display: 'block', width: '100%', height: '100%' }}
        width={dimensions.width}
        height={dimensions.height}
      />
    </div>
  );
}

