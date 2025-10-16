import { NextRequest, NextResponse } from 'next/server';
import { getUserById, createUser, ensureUserIsAdmin } from '@/lib/database';
import { supabaseAuth } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    console.log('=== DEBUG USER INFO ===');
    
    // Check authentication
    const { data: { user }, error: authError } = await supabaseAuth.getUser();
    console.log('Auth check result:', { user: user ? { id: user.id, email: user.email } : null, authError });
    
    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'Not authenticated',
        details: { authError }
      });
    }

    // Check if user exists in database
    const userData = await getUserById(user.id);
    console.log('User data from DB:', userData);

    // Try to ensure admin
    const isAdmin = await ensureUserIsAdmin();
    console.log('Ensure admin result:', isAdmin);

    return NextResponse.json({
      success: true,
      data: {
        authUser: { id: user.id, email: user.email },
        dbUser: userData,
        isAdmin
      }
    });
    
  } catch (error) {
    console.error('Debug endpoint error:', error);
    return NextResponse.json({
      success: false,
      message: 'Debug check failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('=== FORCE CREATE ADMIN USER ===');
    
    const { data: { user } } = await supabaseAuth.getUser();
    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'Not authenticated'
      }, { status: 401 });
    }

    // Force create user with admin role
    const createResult = await createUser({ 
      id: user.id, 
      email: user.email, 
      name: user.user_metadata?.name || 'Admin User', 
      role: 'admin' 
    });

    console.log('Force create result:', createResult);

    return NextResponse.json({
      success: true,
      data: createResult
    });
    
  } catch (error) {
    console.error('Force create error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}