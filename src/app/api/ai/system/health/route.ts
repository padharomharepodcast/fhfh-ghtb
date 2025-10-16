import { NextRequest, NextResponse } from 'next/server';
import { MasterController } from '@/lib/ai/master-controller';

export async function GET(request: NextRequest) {
  try {
    const controller = MasterController.getInstance();
    const health = await controller.healthCheck();

    return NextResponse.json({
      success: true,
      health
    });

  } catch (error: any) {
    console.error('Health check error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Health check failed'
    }, { status: 500 });
  }
}
