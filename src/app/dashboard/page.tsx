'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { DataProvider, useData } from '@/components/providers/DataProvider';
import LineChart from '@/components/charts/LineChart';
import BarChart from '@/components/charts/BarChart';
import ScatterPlot from '@/components/charts/ScatterPlot';
import Heatmap from '@/components/charts/Heatmap';
import FilterPanel from '@/components/controls/FilterPanel';
import TimeRangeSelector from '@/components/controls/TimeRangeSelector';
import DataTable from '@/components/ui/DataTable';
import PerformanceMonitor from '@/components/ui/PerformanceMonitor';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ChartDimensions } from '@/lib/types';
import { dataGenerator } from '@/lib/dataGenerator';

function DashboardContent() {
  const { isStreaming, startStream, stopStream, loadInitialData, data, filteredData, error, isLoading } = useData();
  
  // Responsive chart dimensions
  const [chartDimensions, setChartDimensions] = useState<ChartDimensions>(() => {
    if (typeof window !== 'undefined') {
      const width = Math.min(600, window.innerWidth - 40);
      return {
        width,
        height: 400,
        padding: {
          top: 40,
          right: 40,
          bottom: 60,
          left: 60,
        },
      };
    }
    return {
      width: 600,
      height: 400,
      padding: {
        top: 40,
        right: 40,
        bottom: 60,
        left: 60,
      },
    };
  });

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setChartDimensions(prev => ({
        ...prev,
        width: Math.min(600, window.innerWidth - 40),
      }));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleToggleStream = useCallback(() => {
    if (isStreaming) {
      stopStream();
    } else {
      startStream();
    }
  }, [isStreaming, startStream, stopStream]);

  const handleLoadData = useCallback(() => {
    loadInitialData(1000);
  }, [loadInitialData]);

  const handleLoadStressTest = useCallback(() => {
    loadInitialData(10000);
  }, [loadInitialData]);

  // Get unique categories for chart selection - sorted for consistent server/client rendering
  // Use filteredData to get categories that are actually available after filtering/aggregation
  const categories = useMemo(() => {
    try {
      const cats = filteredData && filteredData.length > 0 
        ? Array.from(new Set(filteredData.map(d => d.category))).sort()
        : [];
      if (cats.length > 0) return cats;
      
      const allCats = data && data.length > 0
        ? Array.from(new Set(data.map(d => d.category))).sort()
        : [];
      return allCats;
    } catch (err) {
      console.error('Error getting categories:', err);
      return [];
    }
  }, [filteredData, data]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Performance Dashboard</h1>
        <p>Real-time data visualization with 10,000+ data points at 60fps</p>
      </div>

      <div className="dashboard-controls">
        <button
          className={`btn-control ${isStreaming ? 'stop' : 'start'}`}
          onClick={handleToggleStream}
          disabled={isLoading}
        >
          {isStreaming ? '⏸ Stop Stream' : '▶ Start Stream'}
        </button>
        <button className="btn-control load" onClick={handleLoadData} disabled={isLoading}>
          📊 Load 1K Points
        </button>
        <button className="btn-control load" onClick={handleLoadStressTest} disabled={isLoading}>
          🚀 Stress Test (10K Points)
        </button>
      </div>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error.message}
        </div>
      )}

      {isLoading && (
        <div className="loading-state">
          <p>Loading data...</p>
        </div>
      )}

      <div className="dashboard-main">
        <div className="dashboard-sidebar">
          <ErrorBoundary>
            <PerformanceMonitor />
          </ErrorBoundary>
          <ErrorBoundary>
            <FilterPanel />
          </ErrorBoundary>
          <ErrorBoundary>
            <TimeRangeSelector />
          </ErrorBoundary>
        </div>

        <div className="dashboard-content">
          <ErrorBoundary>
            <div className="dashboard-chart">
              <h3 suppressHydrationWarning>
                Line Chart - {categories[0] || 'All Data'}
              </h3>
              <LineChart
                dataKey={categories[0]}
                color="#3b82f6"
                dimensions={chartDimensions}
              />
            </div>
          </ErrorBoundary>

          <ErrorBoundary>
            <div className="dashboard-chart">
              <h3 suppressHydrationWarning>
                Bar Chart - {categories[1] || 'All Data'}
              </h3>
              <BarChart
                dataKey={categories[1]}
                color="#10b981"
                dimensions={chartDimensions}
              />
            </div>
          </ErrorBoundary>

          <ErrorBoundary>
            <div className="dashboard-chart">
              <h3 suppressHydrationWarning>
                Scatter Plot - {categories[2] || 'All Data'}
              </h3>
              <ScatterPlot
                dataKey={categories[2]}
                color="#f59e0b"
                dimensions={chartDimensions}
              />
            </div>
          </ErrorBoundary>

          <ErrorBoundary>
            <div className="dashboard-chart dashboard-chart-full">
              <h3>Heatmap - All Data</h3>
              <Heatmap dimensions={chartDimensions} />
            </div>
          </ErrorBoundary>
        </div>
      </div>

      <ErrorBoundary>
        <div className="dashboard-chart dashboard-chart-full">
          <h3>Data Table (Pagination)</h3>
          <DataTable />
        </div>
      </ErrorBoundary>
    </div>
  );
}

export default function DashboardPage() {
  // Generate initial data on server
  const initialData = dataGenerator.generateInitialDataset(500);

  return (
    <DataProvider initialData={initialData}>
      <DashboardContent />
    </DataProvider>
  );
}

