import { NextRequest, NextResponse } from 'next/server';
import { getGeneratedContent } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contentType = searchParams.get('type');
    const limitCount = parseInt(searchParams.get('limit') || '50');
    
    // Get content
    const allContent = await getGeneratedContent();
    let filteredContent = allContent;
    
    if (contentType) {
      filteredContent = allContent.filter(item => item.type === contentType);
    }
    
    const content = filteredContent
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limitCount)
      .map(item => ({
        id: item.id,
        type: item.type,
        title: item.title,
        content: item.content,
        tags: item.tags,
        status: item.status,
        metadata: item.metadata,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        agentId: item.agentId,
        agentType: item.agentType,
        workflow: item.workflow ? {
          ...item.workflow,
          steps: item.workflow.steps?.map((step: any) => ({
            ...step,
            timestamp: step.timestamp
          }))
        } : null,
        improvements: item.improvements?.map((improvement: any) => ({
          ...improvement,
          timestamp: improvement.timestamp
        })) || []
      }));
    
    // Get storage statistics
    let totalContent = 0;
    let contentByType: Record<string, number> = {};
    let contentByAgent: Record<string, number> = {};
    let contentByStatus: Record<string, number> = {};
    
    allContent.forEach(item => {
      totalContent++;
      
      // Count by type
      contentByType[item.type] = (contentByType[item.type] || 0) + 1;
      
      // Count by agent
      contentByAgent[item.agentType] = (contentByAgent[item.agentType] || 0) + 1;
      
      // Count by status
      contentByStatus[item.status] = (contentByStatus[item.status] || 0) + 1;
    });
    
    return NextResponse.json({
      success: true,
      data: {
        content,
        statistics: {
          totalContent,
          contentByType,
          contentByAgent,
          contentByStatus,
          recentContent: content.slice(0, 10)
        }
      }
    });
    
  } catch (error) {
    console.error('Error getting content storage data:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get content storage data'
    }, { status: 500 });
  }
}
