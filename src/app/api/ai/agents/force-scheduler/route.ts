import { NextRequest, NextResponse } from 'next/server';
import { agentRunner } from '@/lib/ai/agent-runner';

export async function POST(request: NextRequest) {
  try {
    console.log('=== FORCING SCHEDULER EXECUTION ===');
    
    // Force run the scheduler logic immediately
    await (agentRunner as any).runAgentsBasedOnIntervals();
    
    console.log('Scheduler execution completed');
    
    return NextResponse.json({
      success: true,
      message: 'Scheduler execution completed',
      data: {
        executed: true,
        timestamp: new Date()
      }
    });
    
  } catch (error) {
    console.error('Error forcing scheduler execution:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to force scheduler execution',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
