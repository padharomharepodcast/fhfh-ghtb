import { NextRequest, NextResponse } from 'next/server';
import { getAIAgents, updateAIAgent } from '@/lib/database';
import { agentRunner } from '@/lib/ai/agent-runner';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;
    
    if (!action) {
      return NextResponse.json({
        success: false,
        message: 'Action is required'
      }, { status: 400 });
    }
    
    // Get all agents
    const allAgents = await getAIAgents();
    
    if (allAgents.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No agents found'
      }, { status: 404 });
    }
    
    let updateData: any = {};
    
    switch (action) {
      case 'start':
        updateData.isActive = true;
        updateData.status = 'running';
        updateData.lastRun = new Date();
        // Start the agent scheduler
        agentRunner.scheduleAgentRuns();
        break;
        
      case 'stop':
        updateData.isActive = false;
        updateData.status = 'stopped';
        updateData.nextRun = null;
        // Stop the agent scheduler
        agentRunner.stopScheduler();
        break;
        
      case 'pause':
        updateData.isActive = false;
        updateData.status = 'idle';
        break;
        
      case 'resume':
        updateData.isActive = true;
        updateData.status = 'running';
        // Start the agent scheduler
        agentRunner.scheduleAgentRuns();
        break;
        
      case 'restart':
        updateData.isActive = true;
        updateData.status = 'running';
        updateData.lastRun = new Date();
        // Restart the agent scheduler
        agentRunner.stopScheduler();
        agentRunner.scheduleAgentRuns();
        break;
        
      default:
        return NextResponse.json({
          success: false,
          message: 'Invalid action. Use: start, stop, pause, resume, or restart'
        }, { status: 400 });
    }
    
    // Update all agents
    const updatePromises = allAgents.map(async (agent) => {
      const agentUpdateData = { ...updateData };
      
      // For start action, calculate next run time based on agent's interval
      if (action === 'start' || action === 'restart') {
        const interval = agent.config?.interval || 60;
        agentUpdateData.nextRun = new Date(Date.now() + interval * 60 * 1000);
      }
      
      return updateAIAgent(agent.id, agentUpdateData);
    });
    
    const results = await Promise.all(updatePromises);
    const failedUpdates = results.filter(result => !result.success);
    
    if (failedUpdates.length > 0) {
      console.error('Some agent updates failed:', failedUpdates);
    }
    
    return NextResponse.json({
      success: true,
      message: `All agents ${action} successful`,
      data: {
        agentsUpdated: allAgents.length,
        action
      }
    });
    
  } catch (error) {
    console.error('Error controlling all agents:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to control all agents'
    }, { status: 500 });
  }
}
