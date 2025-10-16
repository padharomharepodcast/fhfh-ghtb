import { NextRequest, NextResponse } from 'next/server';
import { aiSystem } from '@/lib/ai/init';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;
    
    switch (action) {
      case 'initialize':
        await aiSystem.initialize();
        return NextResponse.json({
          success: true,
          message: 'AI system initialized successfully'
        });
        
      case 'shutdown':
        await aiSystem.shutdown();
        return NextResponse.json({
          success: true,
          message: 'AI system shut down successfully'
        });
        
      case 'status':
        const status = await aiSystem.getSystemStatus();
        return NextResponse.json({
          success: true,
          data: status
        });
        
      case 'generate_initial':
        await aiSystem.generateInitialContent();
        return NextResponse.json({
          success: true,
          message: 'Initial content generated successfully'
        });
        
      default:
        return NextResponse.json({
          success: false,
          message: 'Invalid action'
        }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Error in AI init API:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to process request',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
