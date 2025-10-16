import { NextRequest, NextResponse } from 'next/server';
import { getAIAgents, getAgentActivities, getGeneratedContent } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    console.log('Debugging agent system...');
    
    // Check if agents exist
    const agents = await getAIAgents();
    
    console.log('Found agents:', agents.length);
    console.log('Agents:', agents);
    
    // Check if there are any activities
    const activities = await getAgentActivities();
    
    console.log('Found activities:', activities.length);
    console.log('Recent activities:', activities.slice(0, 5));
    
    // Check if there's any generated content
    const content = await getGeneratedContent();
    
    console.log('Found generated content:', content.length);
    console.log('Recent content:', content.slice(0, 3));
    
    return NextResponse.json({
      success: true,
      debug: {
        agents: {
          count: agents.length,
          data: agents
        },
        activities: {
          count: activities.length,
          recent: activities.slice(0, 5)
        },
        content: {
          count: content.length,
          recent: content.slice(0, 3)
        }
      }
    });

  } catch (error) {
    console.error('Error debugging agent system:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to debug agent system',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
