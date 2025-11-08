import { DataPoint, ChartDimensions, RenderState } from './types';

/**
 * Canvas rendering utilities for high-performance chart rendering
 */
export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private dimensions: ChartDimensions;
  private devicePixelRatio: number;

  constructor(canvas: HTMLCanvasElement, dimensions: ChartDimensions) {
    this.ctx = canvas.getContext('2d')!;
    this.dimensions = dimensions;
    this.devicePixelRatio = window.devicePixelRatio || 1;

    // Set canvas size accounting for device pixel ratio
    canvas.width = dimensions.width * this.devicePixelRatio;
    canvas.height = dimensions.height * this.devicePixelRatio;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;

    // Scale context to match device pixel ratio
    this.ctx.scale(this.devicePixelRatio, this.devicePixelRatio);
  }

  /**
   * Clear the canvas
   */
  clear(): void {
    this.ctx.clearRect(0, 0, this.dimensions.width, this.dimensions.height);
  }

  /**
   * Draw grid lines
   */
  drawGrid(
    xTicks: number[],
    yTicks: number[],
    color: string = '#e0e0e0',
    lineWidth: number = 1
  ): void {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.setLineDash([5, 5]);

    // Vertical lines
    xTicks.forEach(x => {
      this.ctx.beginPath();
      this.ctx.moveTo(x, this.dimensions.padding.top);
      this.ctx.lineTo(x, this.dimensions.height - this.dimensions.padding.bottom);
      this.ctx.stroke();
    });

    // Horizontal lines
    yTicks.forEach(y => {
      this.ctx.beginPath();
      this.ctx.moveTo(this.dimensions.padding.left, y);
      this.ctx.lineTo(this.dimensions.width - this.dimensions.padding.right, y);
      this.ctx.stroke();
    });

    this.ctx.setLineDash([]);
  }

  /**
   * Draw axes
   */
  drawAxes(
    xLabel: string = 'Time',
    yLabel: string = 'Value',
    xTicks: { value: number; label: string }[],
    yTicks: { value: number; label: string }[]
  ): void {
    const { padding, width, height } = this.dimensions;

    // Draw axes
    this.ctx.strokeStyle = '#333';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([]);

    // X-axis
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, height - padding.bottom);
    this.ctx.lineTo(width - padding.right, height - padding.bottom);
    this.ctx.stroke();

    // Y-axis
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, padding.top);
    this.ctx.lineTo(padding.left, height - padding.bottom);
    this.ctx.stroke();

    // Draw tick marks and labels
    this.ctx.fillStyle = '#666';
    this.ctx.font = '12px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';

    xTicks.forEach(({ value, label }) => {
      this.ctx.beginPath();
      this.ctx.moveTo(value, height - padding.bottom);
      this.ctx.lineTo(value, height - padding.bottom + 5);
      this.ctx.stroke();
      this.ctx.fillText(label, value, height - padding.bottom + 8);
    });

    this.ctx.textAlign = 'right';
    this.ctx.textBaseline = 'middle';

    yTicks.forEach(({ value, label }) => {
      this.ctx.beginPath();
      this.ctx.moveTo(padding.left, value);
      this.ctx.lineTo(padding.left - 5, value);
      this.ctx.stroke();
      this.ctx.fillText(label, padding.left - 8, value);
    });

    // Axis labels
    this.ctx.save();
    this.ctx.translate(padding.left / 2, height / 2);
    this.ctx.rotate(-Math.PI / 2);
    this.ctx.textAlign = 'center';
    this.ctx.fillText(yLabel, 0, 0);
    this.ctx.restore();

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'bottom';
    this.ctx.fillText(xLabel, width / 2, height - 5);
  }

  /**
   * Draw line chart
   */
  drawLine(
    points: { x: number; y: number }[],
    color: string = '#3b82f6',
    lineWidth: number = 2
  ): void {
    if (points.length < 2) return;

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.lineJoin = 'round';
    this.ctx.lineCap = 'round';

    if (points.length === 0) return;
    
    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {
      this.ctx.lineTo(points[i].x, points[i].y);
    }

    this.ctx.stroke();
  }

  /**
   * Draw bars
   */
  drawBars(
    bars: { x: number; y: number; width: number; height: number }[],
    color: string = '#3b82f6'
  ): void {
    this.ctx.fillStyle = color;
    bars.forEach(bar => {
      this.ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
    });
  }

  /**
   * Draw scatter points
   */
  drawScatter(
    points: { x: number; y: number }[],
    color: string = '#3b82f6',
    radius: number = 3
  ): void {
    this.ctx.fillStyle = color;
    points.forEach(point => {
      this.ctx.beginPath();
      this.ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  /**
   * Draw heatmap cells
   */
  drawHeatmap(
    cells: { x: number; y: number; width: number; height: number; intensity: number }[],
    colorScale: (intensity: number) => string
  ): void {
    cells.forEach(cell => {
      this.ctx.fillStyle = colorScale(cell.intensity);
      this.ctx.fillRect(cell.x, cell.y, cell.width, cell.height);
    });
  }

  /**
   * Transform data points to canvas coordinates
   */
  transformPoints(
    data: DataPoint[],
    xScale: (timestamp: number) => number,
    yScale: (value: number) => number
  ): { x: number; y: number }[] {
    return data.map(point => ({
      x: xScale(point.timestamp),
      y: yScale(point.value),
    }));
  }

  /**
   * Update dimensions
   */
  updateDimensions(dimensions: ChartDimensions, canvas?: HTMLCanvasElement): void {
    this.dimensions = dimensions;
    if (canvas) {
      canvas.width = dimensions.width * this.devicePixelRatio;
      canvas.height = dimensions.height * this.devicePixelRatio;
      canvas.style.width = `${dimensions.width}px`;
      canvas.style.height = `${dimensions.height}px`;
      this.ctx.scale(this.devicePixelRatio, this.devicePixelRatio);
    }
  }
}

/**
 * Calculate optimal tick positions
 */
export function calculateTicks(
  min: number,
  max: number,
  count: number = 5
): number[] {
  const range = max - min;
  const step = range / (count - 1);
  const ticks: number[] = [];

  for (let i = 0; i < count; i++) {
    ticks.push(min + step * i);
  }

  return ticks;
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Create color scale for heatmap
 */
export function createColorScale(
  min: number,
  max: number
): (value: number) => string {
  return (value: number) => {
    const normalized = (value - min) / (max - min);
    const r = Math.floor(255 * normalized);
    const b = Math.floor(255 * (1 - normalized));
    return `rgb(${r}, 0, ${b})`;
  };
}

