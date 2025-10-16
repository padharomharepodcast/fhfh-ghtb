import { NextRequest, NextResponse } from 'next/server';
import { getAgentActivities, getAIAgents } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');
    const timeRange = searchParams.get('timeRange') || '24h';
    
    // Get agent activity logs
    const allActivities = await getAgentActivities();
    
    let activities = allActivities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 100);
    
    if (agentId) {
      activities = activities.filter(activity => activity.agentId === agentId);
    }
    
    const formattedActivities = activities.map(activity => {
      const data = activity as any;
      return {
        id: data.id,
        agentId: data.agentId,
        agentName: data.agentName,
        action: data.action,
        status: data.status,
        message: data.message,
        itemsCreated: data.itemsCreated || 0,
        timestamp: data.timestamp,
        duration: data.duration || 0,
        error: data.error
      };
    });
    
    // Get overall stats
    const allAgents = await getAIAgents();
    
    let totalAgents = 0;
    let activeAgents = 0;
    let totalRuns = 0;
    let totalItemsCreated = 0;
    let totalErrors = 0;
    
    allAgents.forEach(agent => {
      totalAgents++;
      if (agent.isActive) activeAgents++;
      if (agent.stats) {
        totalRuns += agent.stats.totalRuns || 0;
        totalItemsCreated += agent.stats.itemsCreated || 0;
        totalErrors += agent.stats.failedRuns || 0;
      }
    });
    
    // Get recent performance metrics
    const recentActivities = formattedActivities.slice(0, 10);
    const successRate = totalRuns > 0 ? parseFloat(((totalRuns - totalErrors) / totalRuns * 100).toFixed(1)) : 0;
    
    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalAgents,
          activeAgents,
          totalRuns,
          totalItemsCreated,
          totalErrors,
          successRate
        },
        activities,
        recentActivities,
        timeRange
      }
    });
    
  } catch (error) {
    console.error('Error getting agent monitoring data:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get monitoring data'
    }, { status: 500 });
  }
}
