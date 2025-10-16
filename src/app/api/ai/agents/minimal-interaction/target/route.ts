import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contentId, action } = body;

    if (!contentId || !action || !['add', 'remove'].includes(action)) {
      return NextResponse.json({
        success: false,
        message: 'Invalid request. Provide contentId and action (add/remove)'
      }, { status: 400 });
    }

    // In a real implementation, you'd update the agent's target list
    console.log(`Minimal interaction agent target ${action}: ${contentId}`);

    return NextResponse.json({
      success: true,
      message: `Content ${action} successful`,
      data: { contentId, action, timestamp: new Date() }
    });

  } catch (error) {
    console.error('Error managing target content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to manage target content',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
