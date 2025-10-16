import { NextRequest, NextResponse } from 'next/server';
import { getActiveAIAgents, updateAIAgent } from '@/lib/database';
import { agentRunner } from '@/lib/ai/agent-runner';

export async function POST(request: NextRequest) {
  try {
    console.log('Running all agents once...');
    
    // Get all active agents
    const activeAgents = await getActiveAIAgents();
    
    if (activeAgents.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No active agents found'
      }, { status: 404 });
    }
    
    const results = [];
    
    // Run each agent once
    for (const agentData of activeAgents) {
      const agentId = agentData.id;
      
      try {
        console.log(`Running agent: ${agentData.name} (${agentData.type})`);
        
        // Update agent status to running
        await updateAIAgent(agentId, {
          status: 'running',
          lastRun: new Date()
        });
        
        // Run the agent
        await agentRunner.runAgent(agentId);
        
        results.push({
          agentId,
          agentName: agentData.name,
          agentType: agentData.type,
          status: 'success'
        });
        
        console.log(`Successfully ran agent: ${agentData.name}`);
        
        // Add delay between agents to prevent overload
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
        
      } catch (error) {
        console.error(`Error running agent ${agentData.name}:`, error);
        
        // Update agent status to idle on error
        await updateAIAgent(agentId, {
          status: 'idle'
        });
        
        results.push({
          agentId,
          agentName: agentData.name,
          agentType: agentData.type,
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
    
    const successCount = results.filter(r => r.status === 'success').length;
    const errorCount = results.filter(r => r.status === 'error').length;
    
    console.log(`Run once completed: ${successCount} successful, ${errorCount} errors`);
    
    return NextResponse.json({
      success: true,
      message: `Ran ${agentsSnapshot.docs.length} agents once. ${successCount} successful, ${errorCount} errors.`,
      data: {
        totalAgents: agentsSnapshot.docs.length,
        successful: successCount,
        errors: errorCount,
        results
      }
    });
    
  } catch (error) {
    console.error('Error running all agents once:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to run all agents once',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
