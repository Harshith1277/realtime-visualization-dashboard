import { DataPoint } from './types';

/**
 * Generates realistic time-series data for performance testing
 */
export class DataGenerator {
  private baseTime: number;
  private categories: string[];
  private valueRanges: Record<string, { min: number; max: number }>;

  constructor() {
    this.baseTime = Date.now();
    this.categories = ['temperature', 'humidity', 'pressure', 'voltage', 'current'];
    this.valueRanges = {
      temperature: { min: 20, max: 40 },
      humidity: { min: 30, max: 80 },
      pressure: { min: 980, max: 1020 },
      voltage: { min: 110, max: 130 },
      current: { min: 0, max: 20 },
    };
  }

  /**
   * Generate a single data point
   */
  generatePoint(category?: string, timestamp?: number): DataPoint {
    const cat = category || this.categories[Math.floor(Math.random() * this.categories.length)];
    const range = this.valueRanges[cat];
    const baseValue = range.min + (range.max - range.min) * 0.5;
    const variation = (Math.random() - 0.5) * (range.max - range.min) * 0.3;
    const trend = Math.sin((timestamp || Date.now() - this.baseTime) / 10000) * (range.max - range.min) * 0.1;
    
    return {
      timestamp: timestamp || Date.now(),
      value: Math.max(range.min, Math.min(range.max, baseValue + variation + trend)),
      category: cat,
      metadata: {
        quality: Math.random() > 0.1 ? 'good' : 'warning',
      },
    };
  }

  /**
   * Generate multiple data points
   */
  generateBatch(count: number, startTime?: number, interval: number = 100): DataPoint[] {
    const points: DataPoint[] = [];
    const start = startTime || Date.now();
    
    for (let i = 0; i < count; i++) {
      points.push(this.generatePoint(undefined, start + i * interval));
    }
    
    return points;
  }

  /**
   * Generate continuous stream of data points
   * Note: This is a generator that yields points, actual async delay should be handled by caller
   */
  *generateStream(interval: number = 100): Generator<DataPoint, void, unknown> {
    while (true) {
      yield this.generatePoint();
    }
  }

  /**
   * Generate initial dataset for dashboard
   */
  generateInitialDataset(count: number = 1000): DataPoint[] {
    const now = Date.now();
    const startTime = now - (count * 100);
    return this.generateBatch(count, startTime, 100);
  }
}

export const dataGenerator = new DataGenerator();

