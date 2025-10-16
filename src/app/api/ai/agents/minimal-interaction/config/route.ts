import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, you'd fetch from database
    const config = {
      maxCommentsPerDay: 2,
      maxLikesPerDay: 5,
      maxAnswersPerDay: 1,
      maxSharesPerDay: 1,
      articleCommentRatio: 10,
      activitySpread: 'random',
      targetSpecificContent: [],
      avoidContent: [],
      naturalDelays: {
        minDelay: 30000,
        maxDelay: 300000
      }
    };

    return NextResponse.json({
      success: true,
      data: config
    });

  } catch (error) {
    console.error('Error getting minimal interaction config:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get config',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // In a real implementation, you'd save to database
    console.log('Updating minimal interaction config:', body);

    return NextResponse.json({
      success: true,
      message: 'Config updated successfully',
      data: body
    });

  } catch (error) {
    console.error('Error updating minimal interaction config:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to update config',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
