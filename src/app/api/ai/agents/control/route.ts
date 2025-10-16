import { NextRequest, NextResponse } from 'next/server';
import { getAIAgentById, updateAIAgent } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agentId, action } = body;
    
    if (!agentId || !action) {
      return NextResponse.json({
        success: false,
        message: 'Agent ID and action are required'
      }, { status: 400 });
    }
    
    // Get current agent data
    const agentData = await getAIAgentById(agentId);
    
    if (!agentData) {
      return NextResponse.json({
        success: false,
        message: 'Agent not found'
      }, { status: 404 });
    }
    
    let updateData: any = {};
    
    switch (action) {
      case 'start':
        updateData.isActive = true;
        updateData.status = 'running';
        updateData.lastRun = new Date();
        // Calculate next run time based on interval
        const interval = agentData.config?.interval || 60;
        updateData.nextRun = new Date(Date.now() + interval * 60 * 1000);
        break;
        
      case 'stop':
        updateData.isActive = false;
        updateData.status = 'stopped';
        updateData.nextRun = null;
        break;
        
      case 'pause':
        updateData.isActive = false;
        updateData.status = 'idle';
        break;
        
      case 'resume':
        updateData.isActive = true;
        updateData.status = 'running';
        break;
        
      case 'restart':
        updateData.isActive = true;
        updateData.status = 'running';
        updateData.lastRun = new Date();
        const restartInterval = agentData.config?.interval || 60;
        updateData.nextRun = new Date(Date.now() + restartInterval * 60 * 1000);
        break;
        
      default:
        return NextResponse.json({
          success: false,
          message: 'Invalid action. Use: start, stop, pause, resume, or restart'
        }, { status: 400 });
    }
    
    const result = await updateAIAgent(agentId, updateData);
    
    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to update agent'
      }, { status: 500 });
    }
    
    return NextResponse.json({
      success: true,
      message: `Agent ${action} successful`,
      data: updateData
    });
    
  } catch (error) {
    console.error('Error controlling AI agent:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to control AI agent'
    }, { status: 500 });
  }
}
