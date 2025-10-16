import { NextRequest, NextResponse } from 'next/server';
import { getGeneratedContent } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    console.log('Getting latest content...');
    
    // Get the latest 20 content items
    const allContent = await getGeneratedContent();
    const content = allContent
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20)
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
        workflow: item.workflow
      }));
    
    console.log(`Found ${content.length} content items`);
    console.log('Sample content:', content[0]);
    
    return NextResponse.json({
      success: true,
      data: {
        content,
        count: content.length,
        message: `Retrieved ${content.length} latest content items`
      }
    });
    
  } catch (error) {
    console.error('Error getting latest content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get latest content',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
