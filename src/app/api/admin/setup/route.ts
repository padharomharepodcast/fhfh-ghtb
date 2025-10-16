import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { supabaseAuth } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email } = body;

    console.log('Admin setup request:', { action, email });

    if (action === 'make_admin') {
      return await makeUserAdmin(email);
    }

    if (action === 'fix_rls') {
      return await fixRLSPolicies();
    }

    if (action === 'setup_all') {
      // Do both - make user admin and fix RLS
      const adminResult = await makeUserAdmin(email);
      const rlsResult = await fixRLSPolicies();
      
      return NextResponse.json({
        success: true,
        message: 'Setup completed',
        results: {
          admin: adminResult,
          rls: rlsResult
        }
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Invalid action. Use: make_admin, fix_rls, or setup_all'
    }, { status: 400 });

  } catch (error) {
    console.error('Admin setup error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

async function makeUserAdmin(email?: string) {
  try {
    console.log('Making user admin:', email);

    // If email is provided, find user by email and update
    if (email) {
      const { data: users, error: findError } = await supabase
        .from('users')
        .select('id, email, role')
        .eq('email', email);

      if (findError) {
        console.error('Error finding user:', findError);
        return { success: false, message: 'Error finding user: ' + findError.message };
      }

      if (!users || users.length === 0) {
        return { success: false, message: `No user found with email: ${email}` };
      }

      const user = users[0];
      console.log('Found user:', user);

      const { error: updateError } = await supabase
        .from('users')
        .update({ role: 'admin' })
        .eq('id', user.id);

      if (updateError) {
        console.error('Error updating user role:', updateError);
        return { success: false, message: 'Error updating user role: ' + updateError.message };
      }

      return { 
        success: true, 
        message: `Successfully made ${email} an admin`,
        userId: user.id
      };
    }

    // If no email provided, try to make current authenticated user admin
    const { data: { user }, error: authError } = await supabaseAuth.getUser();
    if (authError || !user) {
      return { success: false, message: 'No authenticated user found' };
    }

    const { error: updateError } = await supabase
      .from('users')
      .update({ role: 'admin' })
      .eq('id', user.id);

    if (updateError) {
      console.error('Error updating current user role:', updateError);
      return { success: false, message: 'Error updating user role: ' + updateError.message };
    }

    return { 
      success: true, 
      message: `Successfully made current user (${user.email}) an admin`,
      userId: user.id
    };

  } catch (error) {
    console.error('Make admin error:', error);
    return { success: false, message: error instanceof Error ? error.message : 'Unknown error' };
  }
}

async function fixRLSPolicies() {
  try {
    console.log('Attempting to fix RLS policies...');

    // Note: These operations might fail with anon key, but we'll try
    const operations = [
      'DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers',
      'DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers',
      'CREATE POLICY "Allow authenticated users to view AI providers" ON ai_providers FOR SELECT TO authenticated USING (true)',
      'CREATE POLICY "Allow authenticated users to create AI providers" ON ai_providers FOR INSERT TO authenticated WITH CHECK (true)',
      'CREATE POLICY "Allow authenticated users to update AI providers" ON ai_providers FOR UPDATE TO authenticated USING (true) WITH CHECK (true)',
      'CREATE POLICY "Allow authenticated users to delete AI providers" ON ai_providers FOR DELETE TO authenticated USING (true)'
    ];

    const results = [];
    let hasErrors = false;

    for (const sql of operations) {
      try {
        const { error } = await supabase.rpc('exec', { sql });
        if (error) {
          console.error('RLS operation failed:', sql, error);
          results.push({ sql, success: false, error: error.message });
          hasErrors = true;
        } else {
          console.log('RLS operation succeeded:', sql);
          results.push({ sql, success: true });
        }
      } catch (err) {
        console.error('RLS operation exception:', sql, err);
        results.push({ sql, success: false, error: err instanceof Error ? err.message : 'Unknown error' });
        hasErrors = true;
      }
    }

    return {
      success: !hasErrors,
      message: hasErrors ? 'Some RLS operations failed - you may need to run SQL manually' : 'RLS policies fixed successfully',
      operations: results
    };

  } catch (error) {
    console.error('Fix RLS error:', error);
    return { success: false, message: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: 'Admin Setup Endpoint',
    usage: {
      'POST with { "action": "make_admin", "email": "kiranbanna12@gmail.com" }': 'Make specific user admin',
      'POST with { "action": "fix_rls" }': 'Fix RLS policies for ai_providers table',
      'POST with { "action": "setup_all", "email": "kiranbanna12@gmail.com" }': 'Do both operations',
    },
    manualSQLForRLS: [
      'If automatic RLS fix fails, run these in Supabase SQL editor:',
      '',
      'DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers;',
      'DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers;',
      'CREATE POLICY "Allow authenticated users to view AI providers" ON ai_providers FOR SELECT TO authenticated USING (true);',
      'CREATE POLICY "Allow authenticated users to create AI providers" ON ai_providers FOR INSERT TO authenticated WITH CHECK (true);',
      'CREATE POLICY "Allow authenticated users to update AI providers" ON ai_providers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);',
      'CREATE POLICY "Allow authenticated users to delete AI providers" ON ai_providers FOR DELETE TO authenticated USING (true);'
    ]
  });
}