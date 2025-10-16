import { NextRequest, NextResponse } from 'next/server';
import { enhancedAgentRunner } from '@/lib/ai/enhanced-agent-runner';

export async function GET(request: NextRequest) {
  try {
    const qualityReport = await enhancedAgentRunner.getQualityReport();

    return NextResponse.json({
      success: true,
      data: qualityReport
    });

  } catch (error) {
    console.error('Error getting quality report:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get quality report',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
