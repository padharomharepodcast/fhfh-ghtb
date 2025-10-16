import { NextRequest, NextResponse } from 'next/server';
import { initializeSimplifiedAgents } from '@/lib/ai/simplified-agent-config';

export async function POST(request: NextRequest) {
  try {
    console.log('Initializing simplified agent configuration...');
    
    await initializeSimplifiedAgents();

    return NextResponse.json({
      success: true,
      message: 'Simplified agent configuration initialized successfully',
      data: {
        totalAgents: 8,
        categories: {
          contentGeneration: 4,
          interaction: 2,
          qualityControl: 2
        }
      }
    });

  } catch (error) {
    console.error('Error initializing simplified agents:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to initialize simplified agents',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
