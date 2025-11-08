'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect, ReactNode } from 'react';
import { DataPoint, FilterOptions, TimeRange, AggregationPeriod } from '@/lib/types';
import { useDataStream } from '@/hooks/useDataStream';
import { dataGenerator } from '@/lib/dataGenerator';

interface DataContextValue {
  data: DataPoint[];
  filteredData: DataPoint[];
  filters: FilterOptions;
  setFilters: (filters: FilterOptions) => void;
  aggregationPeriod: AggregationPeriod | null;
  setAggregationPeriod: (period: AggregationPeriod | null) => void;
  isStreaming: boolean;
  startStream: () => void;
  stopStream: () => void;
  clearData: () => void;
  addBatch: (points: DataPoint[]) => void;
  loadInitialData: (count: number) => void;
  error: Error | null;
  isLoading: boolean;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

interface DataProviderProps {
  children: ReactNode;
  initialData?: DataPoint[];
}

const AGGREGATION_PERIODS: AggregationPeriod[] = [
 
];

export function DataProvider({ children, initialData = [] }: DataProviderProps) {
  const [filters, setFilters] = useState<FilterOptions>({
    categories: [],
    minValue: undefined,
    maxValue: undefined,
    timeRange: undefined,
  });
  const [aggregationPeriod, setAggregationPeriod] = useState<AggregationPeriod | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    data: streamData,
    isStreaming,
    error: streamError,
    startStream,
    stopStream,
    clearData: clearStreamData,
    addBatch,
  } = useDataStream({ interval: 100, maxPoints: 10000, enabled: false });

  // Update error state from stream
  useEffect(() => {
    if (streamError) {
      setError(streamError);
    }
  }, [streamError]);

  // Combine initial data with stream data
  const allData = useMemo(() => {
    return [...initialData, ...streamData];
  }, [initialData, streamData]);

  // Aggregate data by time period and category
  const aggregateData = useCallback((data: DataPoint[], period: AggregationPeriod): DataPoint[] => {
    if (!data || data.length === 0) return [];
    if (!period || !period.milliseconds || period.milliseconds <= 0) {
      console.error('Invalid aggregation period:', period);
      return data;
    }
    
    // Group by both time bucket AND category to preserve all categories
    const grouped = new Map<string, DataPoint[]>();

    data.forEach(point => {
      if (!point || !point.timestamp || !point.category) {
        console.warn('Invalid data point:', point);
        return;
      }
      const bucket = Math.floor(point.timestamp / period.milliseconds) * period.milliseconds;
      const key = `${bucket}-${point.category}`;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(point);
    });

    const aggregated: DataPoint[] = [];
    grouped.forEach((points, key) => {
      if (points.length === 0) return;
      
      const avgValue = points.reduce((sum, p) => sum + p.value, 0) / points.length;
      // Split key: format is "timestamp-category"
      const lastDashIndex = key.lastIndexOf('-');
      const bucketStr = key.substring(0, lastDashIndex);
      const category = key.substring(lastDashIndex + 1);
      const bucket = parseInt(bucketStr, 10);
      
      if (isNaN(bucket)) {
        console.error('Invalid bucket:', bucketStr, 'from key:', key);
        return;
      }
      
      aggregated.push({
        timestamp: bucket,
        value: avgValue,
        category: category,
        metadata: {
          count: points.length,
        },
      });
    });

    return aggregated.sort((a, b) => {
      // Sort by timestamp first, then by category
      if (a.timestamp !== b.timestamp) {
        return a.timestamp - b.timestamp;
      }
      return a.category.localeCompare(b.category);
    });
  }, []);

  // Apply filters
  const filteredData = useMemo(() => {
    if (!allData || allData.length === 0) return [];
    
    let result = allData;

    // Category filter
    if (filters.categories.length > 0) {
      result = result.filter(point => filters.categories.includes(point.category));
    }

    // Value range filter
    if (filters.minValue !== undefined) {
      result = result.filter(point => point.value >= filters.minValue!);
    }
    if (filters.maxValue !== undefined) {
      result = result.filter(point => point.value <= filters.maxValue!);
    }

    // Time range filter
    if (filters.timeRange) {
      result = result.filter(
        point =>
          point.timestamp >= filters.timeRange!.start && point.timestamp <= filters.timeRange!.end
      );
    }

    // Apply aggregation if selected
    if (aggregationPeriod && result.length > 0) {
      try {
        result = aggregateData(result, aggregationPeriod);
      } catch (err) {
        console.error('Error aggregating data:', err);
        setError(err instanceof Error ? err : new Error('Failed to aggregate data'));
        return result; // Return unaggregated data on error
      }
    }

    return result || [];
  }, [allData, filters, aggregationPeriod, aggregateData]);

  const loadInitialData = useCallback((count: number) => {
    try {
      setIsLoading(true);
      setError(null);
      if (count < 0 || count > 100000) {
        throw new Error('Count must be between 0 and 100,000');
      }
      const initial = dataGenerator.generateInitialDataset(count);
      addBatch(initial);
    } catch (err) {
      console.error('Error loading initial data:', err);
      setError(err instanceof Error ? err : new Error('Failed to load initial data'));
    } finally {
      setIsLoading(false);
    }
  }, [addBatch]);

  const clearData = useCallback(() => {
    clearStreamData();
  }, [clearStreamData]);

  const value: DataContextValue = useMemo(
    () => ({
      data: allData,
      filteredData,
      filters,
      setFilters,
      aggregationPeriod,
      setAggregationPeriod,
      isStreaming,
      startStream,
      stopStream,
      clearData,
      addBatch,
      loadInitialData,
      error,
      isLoading,
    }),
    [
      allData,
      filteredData,
      filters,
      aggregationPeriod,
      isStreaming,
      startStream,
      stopStream,
      clearData,
      addBatch,
      loadInitialData,
      error,
      isLoading,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

export { AGGREGATION_PERIODS };

