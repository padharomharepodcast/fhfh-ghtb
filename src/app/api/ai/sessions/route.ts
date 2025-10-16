import { NextRequest, NextResponse } from 'next/server';
import { UnifiedMemoryManager } from '@/lib/ai/memory/unified-memory-manager';

const memoryManager = UnifiedMemoryManager.getInstance();

export async function GET() {
  try {
    const memoryData = memoryManager.getMemoryData();
    const currentSession = memoryManager.getCurrentSession();
    
    const sessions = Object.values(memoryData.sessions).map(session => ({
      id: session.id,
      title: `Chat ${session.id.split('_')[1]}`,
      createdAt: new Date(session.startTime),
      lastMessage: session.messages[session.messages.length - 1]?.content || '',
      messageCount: session.messages.length,
      isActive: session.id === currentSession?.id
    }));
    
    return NextResponse.json({
      success: true,
      sessions,
      currentSession: currentSession ? {
        id: currentSession.id,
        title: `Chat ${currentSession.id.split('_')[1]}`,
        createdAt: new Date(currentSession.startTime),
        lastMessage: currentSession.messages[currentSession.messages.length - 1]?.content || '',
        messageCount: currentSession.messages.length
      } : null
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch sessions'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title = 'New Chat' } = body;
    
    // Create new session
    memoryManager.startNewSession();
    const currentSession = memoryManager.getCurrentSession();
    
    if (!currentSession) {
      throw new Error('Failed to create session');
    }
    
    return NextResponse.json({
      success: true,
      sessionId: currentSession.id,
      session: {
        id: currentSession.id,
        title: `Chat ${currentSession.id.split('_')[1]}`,
        createdAt: new Date(currentSession.startTime),
        lastMessage: '',
        messageCount: 0,
        isActive: true
      }
    });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to create session'
    }, { status: 500 });
  }
}
