import { NextRequest, NextResponse } from 'next/server';
import { MasterController } from '@/lib/ai/master-controller';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') as 'today' | 'week' | 'month' || 'today';

    const controller = MasterController.getInstance();
    const report = await controller.getActivityReport(period);

    return NextResponse.json({
      success: true,
      report
    });

  } catch (error: any) {
    console.error('Get report error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to get report'
    }, { status: 500 });
  }
}
