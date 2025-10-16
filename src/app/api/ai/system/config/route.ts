import { NextRequest, NextResponse } from 'next/server';
import { MasterController } from '@/lib/ai/master-controller';

export async function GET(request: NextRequest) {
  try {
    const controller = MasterController.getInstance();
    const config = controller.getConfig();

    return NextResponse.json({
      success: true,
      config
    });

  } catch (error: any) {
    console.error('Get config error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to get config'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const controller = MasterController.getInstance();

    await controller.updateConfig(body);

    return NextResponse.json({
      success: true,
      message: 'Configuration updated successfully'
    });

  } catch (error: any) {
    console.error('Update config error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to update config'
    }, { status: 500 });
  }
}
