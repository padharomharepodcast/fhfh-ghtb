import { NextRequest, NextResponse } from 'next/server';
import { getAIAgentById, updateAIAgent } from '@/lib/database';
import { AIAgentRunner } from '@/lib/ai/agent-runner';

export async function POST(request: NextRequest) {
  try {
    const { agentId } = await request.json();
    
    if (!agentId) {
      return NextResponse.json({
        success: false,
        message: 'Agent ID is required'
      }, { status: 400 });
    }

    // Get agent data
    const agentData = await getAIAgentById(agentId);
    if (!agentData) {
      return NextResponse.json({
        success: false,
        message: 'Agent not found'
      }, { status: 404 });
    }
    
    // Update agent to active if not already
    await updateAIAgent(agentId, {
      isActive: true,
      status: 'idle',
      updatedAt: new Date()
    });

    // Run the agent with quality focus
    const agentRunner = new AIAgentRunner();
    await agentRunner.runAgent(agentId);

    return NextResponse.json({
      success: true,
      message: `Agent ${agentData.name} ran successfully with quality focus`,
      agent: {
        id: agentId,
        name: agentData.name,
        type: agentData.type,
        config: agentData.config
      }
    });

  } catch (error) {
    console.error('Error testing agent quality:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to test agent quality',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get all agents and their current status
    const { getAIAgents } = await import('@/lib/database');
    const allAgents = await getAIAgents();
    
    const agents = allAgents.map(agent => ({
      id: agent.id,
      name: agent.name,
      type: agent.type,
      isActive: agent.isActive,
        status: agent.status,
        config: agent.config,
        stats: agent.stats,
        lastRun: agent.lastRun,
        nextRun: agent.nextRun
      }));

    return NextResponse.json({
      success: true,
      agents,
      message: 'Agent status retrieved successfully'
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
