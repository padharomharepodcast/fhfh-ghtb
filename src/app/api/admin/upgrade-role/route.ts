import { NextRequest, NextResponse } from 'next/server';
import { makeCurrentUserAdmin, ensureUserIsAdmin } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const result = await makeCurrentUserAdmin();
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Successfully upgraded user to admin role'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: result.message
      }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Error upgrading user to admin:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to upgrade user to admin'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await ensureUserIsAdmin();
    
    return NextResponse.json({
      success: true,
      isAdmin,
      message: isAdmin ? 'User has admin privileges' : 'User does not have admin privileges'
    });
    
  } catch (error) {
    console.error('Error checking admin status:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to check admin status'
    }, { status: 500 });
  }
}