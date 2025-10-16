import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (!action || !['start', 'pause', 'stop'].includes(action)) {
      return NextResponse.json({
        success: false,
        message: 'Invalid action. Use: start, pause, or stop'
      }, { status: 400 });
    }

    // In a real implementation, you'd control the actual agent
    console.log(`Minimal interaction agent ${action} requested`);

    return NextResponse.json({
      success: true,
      message: `Agent ${action} successful`,
      data: { action, timestamp: new Date() }
    });

  } catch (error) {
    console.error('Error controlling minimal interaction agent:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to control agent',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
