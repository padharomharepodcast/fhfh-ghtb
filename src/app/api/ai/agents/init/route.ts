import { NextRequest, NextResponse } from 'next/server';
import { initializeDefaultAgents } from '@/lib/ai/agent-init';

export async function POST(request: NextRequest) {
  try {
    await initializeDefaultAgents();
    
    return NextResponse.json({
      success: true,
      message: 'Default AI agents initialized successfully'
    });
    
  } catch (error) {
    console.error('Error initializing default agents:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to initialize default agents'
    }, { status: 500 });
  }
}
