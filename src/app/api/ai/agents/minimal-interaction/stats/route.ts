import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, you'd fetch from database
    const stats = {
      todayComments: 1,
      todayLikes: 3,
      todayAnswers: 0,
      todayShares: 0,
      lastActivityDate: new Date().toDateString(),
      totalInteractions: 45
    };

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Error getting minimal interaction stats:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get stats',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
