import { NextRequest, NextResponse } from 'next/server';
import { getAIAgents } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const agents = await getAIAgents();
    
    const agentStatus = agents.map(agent => ({
      id: agent.id,
      name: agent.name,
      type: agent.type,
      status: agent.status || 'idle',
      isActive: agent.isActive || false,
      lastRun: agent.lastRun,
      stats: {
        totalRuns: agent.stats?.totalRuns || 0,
        successfulRuns: agent.stats?.successfulRuns || 0,
        itemsCreated: agent.stats?.itemsCreated || 0,
        qualityScore: agent.stats?.qualityScore || 0
      },
      settings: {
        maxContentPerRun: agent.settings?.maxContentPerRun || 1,
        qualityThreshold: agent.settings?.qualityThreshold || 70,
        interval: agent.settings?.interval || 30
      }
    }));

    return NextResponse.json({
      success: true,
      data: agentStatus
    });

  } catch (error) {
    console.error('Error getting agent status:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get agent status',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
