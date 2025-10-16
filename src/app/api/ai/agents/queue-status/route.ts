import { NextRequest, NextResponse } from 'next/server';
import { enhancedAgentRunner } from '@/lib/ai/enhanced-agent-runner';

export async function GET(request: NextRequest) {
  try {
    const queueStatus = await enhancedAgentRunner.getQueueStatus();

    return NextResponse.json({
      success: true,
      data: queueStatus
    });

  } catch (error) {
    console.error('Error getting queue status:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get queue status',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
