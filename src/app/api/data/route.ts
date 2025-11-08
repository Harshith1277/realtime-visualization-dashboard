import { NextRequest, NextResponse } from 'next/server';
import { dataGenerator } from '@/lib/dataGenerator';

/**
 * GET /api/data
 * Generate initial dataset for the dashboard
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const countParam = searchParams.get('count') || '1000';
    const count = parseInt(countParam, 10);

    // Validate count
    if (isNaN(count) || count < 0 || count > 100000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Count must be a number between 0 and 100,000',
        },
        { status: 400 }
      );
    }

    const data = dataGenerator.generateInitialDataset(count);
    
    return NextResponse.json({
      success: true,
      data,
      count: data.length,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error in GET /api/data:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/data
 * Generate a batch of new data points
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const count = body.count || 1;
    const interval = body.interval || 100;

    // Validate inputs
    if (typeof count !== 'number' || count < 0 || count > 10000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Count must be a number between 0 and 10,000',
        },
        { status: 400 }
      );
    }

    if (typeof interval !== 'number' || interval < 0 || interval > 10000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Interval must be a number between 0 and 10,000',
        },
        { status: 400 }
      );
    }

    const data = dataGenerator.generateBatch(count, undefined, interval);

    return NextResponse.json({
      success: true,
      data,
      count: data.length,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error in POST /api/data:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

