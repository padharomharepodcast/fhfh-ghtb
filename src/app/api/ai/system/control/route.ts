import { NextRequest, NextResponse } from 'next/server';
import { MasterController } from '@/lib/ai/master-controller';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    const controller = MasterController.getInstance();

    switch (action) {
      case 'start':
        await controller.start();
        return NextResponse.json({
          success: true,
          message: 'System started successfully'
        });

      case 'stop':
        await controller.stop();
        return NextResponse.json({
          success: true,
          message: 'System stopped successfully'
        });

      case 'restart':
        await controller.restart();
        return NextResponse.json({
          success: true,
          message: 'System restarted successfully'
        });

      case 'emergency_stop':
        await controller.emergencyStop(body.reason || 'Manual emergency stop');
        return NextResponse.json({
          success: true,
          message: 'Emergency stop executed'
        });

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action'
        }, { status: 400 });
    }

  } catch (error: any) {
    console.error('System control error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to control system'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const controller = MasterController.getInstance();
    const status = await controller.getStatus();

    return NextResponse.json({
      success: true,
      status
    });

  } catch (error: any) {
    console.error('Get status error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to get status'
    }, { status: 500 });
  }
}
