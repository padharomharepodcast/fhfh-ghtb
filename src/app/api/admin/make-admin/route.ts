import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    console.log('Quick admin setup for:', email);

    if (!email) {
      return NextResponse.json({
        success: false,
        message: 'Email is required'
      }, { status: 400 });
    }

    // Find user by email
    const { data: users, error: findError } = await supabase
      .from('users')
      .select('id, email, role')
      .eq('email', email);

    if (findError) {
      console.error('Error finding user:', findError);
      return NextResponse.json({
        success: false,
        message: 'Error finding user: ' + findError.message
      }, { status: 500 });
    }

    if (!users || users.length === 0) {
      return NextResponse.json({
        success: false,
        message: `No user found with email: ${email}`
      }, { status: 404 });
    }

    const user = users[0];
    console.log('Found user:', user);

    if (user.role === 'admin') {
      return NextResponse.json({
        success: true,
        message: `User ${email} is already an admin`,
        user: user
      });
    }

    // Update user role to admin
    const { error: updateError } = await supabase
      .from('users')
      .update({ role: 'admin' })
      .eq('id', user.id);

    if (updateError) {
      console.error('Error updating user role:', updateError);
      return NextResponse.json({
        success: false,
        message: 'Error updating user role: ' + updateError.message
      }, { status: 500 });
    }

    console.log('Successfully made user admin:', email);

    return NextResponse.json({
      success: true,
      message: `Successfully made ${email} an admin`,
      user: {
        id: user.id,
        email: user.email,
        role: 'admin'
      }
    });

  } catch (error) {
    console.error('Make admin error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'POST with { "email": "kiranbanna12@gmail.com" } to make user admin'
  });
}