'use client';

import React from 'react';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';

interface PerformanceMonitorProps {
  className?: string;
}

export default function PerformanceMonitor({ className = '' }: PerformanceMonitorProps) {
  const { metrics } = usePerformanceMonitor(true);

  const getFPSColor = (fps: number) => {
    if (fps >= 55) return '#10b981'; // green
    if (fps >= 30) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  const getMemoryColor = (memory: number) => {
    if (memory < 50) return '#10b981';
    if (memory < 100) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className={`performance-monitor ${className}`}>
      <h3 className="performance-monitor-title">Performance Metrics</h3>
      <div className="performance-metrics">
        <div className="performance-metric">
          <span className="metric-label">FPS:</span>
          <span className="metric-value" style={{ color: getFPSColor(metrics.fps) }}>
            {metrics.fps}
          </span>
        </div>
        <div className="performance-metric">
          <span className="metric-label">Memory:</span>
          <span className="metric-value" style={{ color: getMemoryColor(metrics.memoryUsage) }}>
            {metrics.memoryUsage.toFixed(2)} MB
          </span>
        </div>
        <div className="performance-metric">
          <span className="metric-label">Render Time:</span>
          <span className="metric-value">{metrics.renderTime.toFixed(2)} ms</span>
        </div>
        <div className="performance-metric">
          <span className="metric-label">Data Processing:</span>
          <span className="metric-value">{metrics.dataProcessingTime.toFixed(2)} ms</span>
        </div>
        <div className="performance-metric">
          <span className="metric-label">Frames:</span>
          <span className="metric-value">{metrics.frameCount.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

