import { NextRequest, NextResponse } from 'next/server';
import { agentRunner } from '@/lib/ai/agent-runner';

export async function GET(request: NextRequest) {
  try {
    console.log('Checking scheduler status...');
    
    // Check if scheduler is running
    const isRunning = (agentRunner as any).isRunning;
    const intervalId = (agentRunner as any).intervalId;
    
    console.log('Scheduler status:', {
      isRunning,
      hasIntervalId: !!intervalId
    });
    
    return NextResponse.json({
      success: true,
      data: {
        isRunning,
        hasIntervalId: !!intervalId,
        status: isRunning ? 'running' : 'stopped',
        message: isRunning ? 'Scheduler is running' : 'Scheduler is stopped'
      }
    });
    
  } catch (error) {
    console.error('Error checking scheduler status:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to check scheduler status',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
