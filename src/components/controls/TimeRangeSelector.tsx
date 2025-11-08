'use client';

import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { useData } from '@/components/providers/DataProvider';
import { AGGREGATION_PERIODS } from '@/components/providers/DataProvider';
import { AggregationPeriod } from '@/lib/types';

export default function TimeRangeSelector() {
  const { aggregationPeriod, setAggregationPeriod, data } = useData();
  const [mounted, setMounted] = useState(false);
  const [suppressHydrationWarning, setSuppressHydrationWarning] = useState(true);

  // Ensure component only renders time range after mount to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
    // Allow hydration warnings after initial mount
    setSuppressHydrationWarning(false);
  }, []);

  const timeRange = useMemo(() => {
    if (!mounted || data.length === 0) {
      return { start: Date.now(), end: Date.now() };
    }
    const timestamps = data.map(d => d.timestamp);
    return {
      start: Math.min(...timestamps),
      end: Math.max(...timestamps),
    };
  }, [data, mounted]);

  const handlePeriodChange = useCallback(
    (period: AggregationPeriod | null) => {
      setAggregationPeriod(period);
    },
    [setAggregationPeriod]
  );

  const formatTime = useCallback((timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  }, []);

  return (
    <div className="time-range-selector">
      <h3 className="time-range-title">Time Range & Aggregation</h3>

      <div className="time-range-display">
        <div className="time-range-item">
          <span className="time-range-label">Start:</span>
          <span 
            className="time-range-value" 
            suppressHydrationWarning={suppressHydrationWarning}
          >
            {mounted ? formatTime(timeRange.start) : '--'}
          </span>
        </div>
        <div className="time-range-item">
          <span className="time-range-label">End:</span>
          <span 
            className="time-range-value"
            suppressHydrationWarning={suppressHydrationWarning}
          >
            {mounted ? formatTime(timeRange.end) : '--'}
          </span>
        </div>
        <div className="time-range-item">
          <span className="time-range-label">Data Points:</span>
          <span className="time-range-value">{data.length.toLocaleString()}</span>
        </div>
        {aggregationPeriod && (
          <div className="time-range-item">
            <span className="time-range-label">Aggregation:</span>
            <span className="time-range-value">{aggregationPeriod.label}</span>
          </div>
        )}
      </div>

      <div className="aggregation-section">
        <h4>Aggregation Period</h4>
        <div className="aggregation-buttons">
          <button
            className={`aggregation-btn ${aggregationPeriod === null ? 'active' : ''}`}
            onClick={() => handlePeriodChange(null)}
          >
            None
          </button>
          {AGGREGATION_PERIODS.map(period => (
            <button
              key={period.label}
              className={`aggregation-btn ${aggregationPeriod?.label === period.label ? 'active' : ''}`}
              onClick={() => handlePeriodChange(period)}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

