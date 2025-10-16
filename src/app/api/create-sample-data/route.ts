import { NextRequest, NextResponse } from 'next/server';
import { createSampleUsersForTesting } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const result = await createSampleUsersForTesting();
    
    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: result.message,
        data: {
          users: result.count
        }
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: result.message 
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Error creating sample data:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to create sample data' 
    }, { status: 500 });
  }
}
