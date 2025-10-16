import { NextRequest, NextResponse } from 'next/server';
import { agentRunner } from '@/lib/ai/agent-runner';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;
    
    if (action === 'start') {
      agentRunner.scheduleAgentRuns();
      return NextResponse.json({
        success: true,
        message: 'Agent scheduler started successfully'
      });
    } else if (action === 'stop') {
      agentRunner.stopScheduler();
      return NextResponse.json({
        success: true,
        message: 'Agent scheduler stopped successfully'
      });
    } else if (action === 'run-once') {
      await agentRunner.runAllActiveAgents();
      return NextResponse.json({
        success: true,
        message: 'All active agents executed once'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Invalid action. Use: start, stop, or run-once'
      }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Error controlling agent scheduler:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to control agent scheduler'
    }, { status: 500 });
  }
}
