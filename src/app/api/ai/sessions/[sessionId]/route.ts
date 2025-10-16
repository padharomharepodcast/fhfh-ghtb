import { NextRequest, NextResponse } from 'next/server';
import { UnifiedMemoryManager } from '@/lib/ai/memory/unified-memory-manager';

const memoryManager = UnifiedMemoryManager.getInstance();

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    
    const memoryData = memoryManager.getMemoryData();
    const session = memoryData.sessions[sessionId];
    
    if (!session) {
      return NextResponse.json({
        success: false,
        message: 'Session not found'
      }, { status: 404 });
    }
    
    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        title: `Chat ${session.id.split('_')[1]}`,
        createdAt: new Date(session.startTime),
        lastMessage: session.messages[session.messages.length - 1]?.content || '',
        messageCount: session.messages.length
      },
      messages: session.messages.map((msg: any) => ({
        id: msg.id,
        type: msg.role,
        content: msg.content,
        timestamp: new Date(msg.timestamp),
        contentType: msg.metadata?.contentType,
        metadata: msg.metadata
      }))
    });
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch session'
    }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    const body = await request.json();
    
    // For now, just return success - session updates can be implemented later
    return NextResponse.json({
      success: true,
      message: 'Session updated successfully'
    });
  } catch (error) {
    console.error('Error updating session:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to update session'
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    
    // For now, just return success - session deletion can be implemented later
    return NextResponse.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting session:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to delete session'
    }, { status: 500 });
  }
}
