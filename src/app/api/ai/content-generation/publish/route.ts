import { NextRequest, NextResponse } from 'next/server';
import { createGeneratedContent } from '@/lib/database';
import { UnifiedMemoryManager } from '@/lib/ai/memory/unified-memory-manager';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, type, title, body: contentBody, metadata } = body;

    if (!content || !type || !title || !contentBody) {
      return NextResponse.json({
        success: false,
        message: 'Missing required fields: content, type, title, body'
      }, { status: 400 });
    }

    // Initialize memory manager to log the publish action
    const memoryManager = UnifiedMemoryManager.getInstance();

    try {
      // Create the content in database
      const publishedContent = await createGeneratedContent({
        type: type as 'article' | 'poll' | 'question',
        title: title,
        content: contentBody,
        metadata: {
          ...metadata,
          publishedAt: new Date().toISOString(),
          publishedBy: 'ai_chatbot',
          source: 'content_generation_chat'
        },
        userId: 'ai_system', // Default user ID for AI-generated content
        agentId: 'content_generation_chatbot',
        status: 'published'
      });

      // Log the publish action in memory
      memoryManager.addMessage(
        `Content published: "${title}" (${type})`, 
        'assistant', 
        {
          action: 'publish',
          contentType: type,
          contentId: publishedContent.id,
          title: title
        }
      );

      return NextResponse.json({
        success: true,
        message: 'Content published successfully',
        data: {
          id: publishedContent.id,
          type: publishedContent.type,
          title: publishedContent.title,
          publishedAt: publishedContent.createdAt,
          status: 'published'
        }
      });

    } catch (dbError) {
      console.error('Database error during publish:', dbError);
      
      // Log the error in memory
      memoryManager.addMessage(
        `Failed to publish content: "${title}" - ${dbError}`, 
        'assistant', 
        {
          action: 'publish_error',
          contentType: type,
          title: title,
          error: String(dbError)
        }
      );

      return NextResponse.json({
        success: false,
        message: 'Failed to save content to database',
        error: dbError instanceof Error ? dbError.message : 'Database error'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Error in publish endpoint:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to publish content',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// GET endpoint to retrieve published content
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    // This would typically fetch from database
    // For now, return a placeholder response
    return NextResponse.json({
      success: true,
      message: 'Published content retrieved successfully',
      data: {
        content: [],
        pagination: {
          limit,
          offset,
          total: 0
        }
      }
    });

  } catch (error) {
    console.error('Error retrieving published content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to retrieve published content',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
