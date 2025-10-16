import { NextRequest, NextResponse } from 'next/server';
import { getAIAgents } from '@/lib/database';
import { agentRunner } from '@/lib/ai/agent-runner';

export async function GET(request: NextRequest) {
  try {
    console.log('=== DEBUGGING SCHEDULER ===');
    
    // Check scheduler status
    const isRunning = (agentRunner as any).isRunning;
    const intervalId = (agentRunner as any).intervalId;
    
    console.log('Scheduler status:', { isRunning, hasIntervalId: !!intervalId });
    
    // Get all agents
    const allAgents = await getAIAgents();
    
    const agents = [];
    const now = new Date();
    
    for (const agentData of allAgents) {
      const agentId = agentData.id;
      
      const lastRun = agentData.lastRun;
      const interval = agentData.config?.interval || 30;
      const timeSinceLastRun = lastRun ? (now.getTime() - new Date(lastRun).getTime()) / (1000 * 60) : null; // minutes
      const shouldRun = !lastRun || (timeSinceLastRun && timeSinceLastRun >= interval);
      
      agents.push({
        id: agentId,
        name: agentData.name,
        type: agentData.type,
        isActive: agentData.isActive,
        status: agentData.status,
        lastRun: lastRun,
        interval: interval,
        timeSinceLastRun: timeSinceLastRun,
        shouldRun: shouldRun,
        nextRun: agentData.nextRun?.toDate()
      });
    }
    
    console.log('Agents analysis:', agents);
    
    // Try to manually run the scheduler logic
    console.log('Manually running scheduler logic...');
    try {
      await (agentRunner as any).runAgentsBasedOnIntervals();
      console.log('Scheduler logic completed');
    } catch (error) {
      console.error('Error in scheduler logic:', error);
    }
    
    return NextResponse.json({
      success: true,
      data: {
        scheduler: {
          isRunning,
          hasIntervalId: !!intervalId,
          status: isRunning ? 'running' : 'stopped'
        },
        agents: agents,
        analysis: {
          totalAgents: agents.length,
          activeAgents: agents.filter(a => a.isActive).length,
          idleAgents: agents.filter(a => a.status === 'idle').length,
          runningAgents: agents.filter(a => a.status === 'running').length,
          agentsThatShouldRun: agents.filter(a => a.isActive && a.shouldRun).length
        }
      }
    });
    
  } catch (error) {
    console.error('Error debugging scheduler:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to debug scheduler',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
