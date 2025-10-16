import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    console.log('=== ATTEMPTING TO FIX RLS POLICIES ===');
    
    // Note: This might not work with the anon key, but let's try
    const rlsQueries = [
      // Drop existing restrictive policies
      `DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers`,
      `DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers`,
      
      // Create permissive policies for development
      `CREATE POLICY "Allow authenticated users to view AI providers"
        ON ai_providers FOR SELECT
        TO authenticated
        USING (true)`,
      
      `CREATE POLICY "Allow authenticated users to create AI providers"
        ON ai_providers FOR INSERT
        TO authenticated
        WITH CHECK (true)`,
      
      `CREATE POLICY "Allow authenticated users to update AI providers"
        ON ai_providers FOR UPDATE
        TO authenticated
        USING (true)
        WITH CHECK (true)`,
      
      `CREATE POLICY "Allow authenticated users to delete AI providers"
        ON ai_providers FOR DELETE
        TO authenticated
        USING (true)`
    ];

    const results = [];
    
    for (const query of rlsQueries) {
      try {
        console.log('Executing query:', query);
        const { data, error } = await supabase.rpc('execute_sql', { sql_query: query });
        results.push({ query, success: !error, error: error?.message });
        if (error) {
          console.error('Query failed:', query, error);
        }
      } catch (err) {
        console.error('Query exception:', query, err);
        results.push({ query, success: false, error: err instanceof Error ? err.message : 'Unknown error' });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Attempted to fix RLS policies',
      results
    });

  } catch (error) {
    console.error('RLS fix error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Failed to fix RLS policies. You may need to run the SQL commands manually in the Supabase dashboard.'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: 'RLS Fix Endpoint',
    instructions: [
      'POST to this endpoint to attempt fixing RLS policies',
      'Alternatively, run these SQL commands in your Supabase SQL editor:',
      '',
      'DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers;',
      'DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers;',
      '',
      'CREATE POLICY "Allow authenticated users to view AI providers" ON ai_providers FOR SELECT TO authenticated USING (true);',
      'CREATE POLICY "Allow authenticated users to create AI providers" ON ai_providers FOR INSERT TO authenticated WITH CHECK (true);',
      'CREATE POLICY "Allow authenticated users to update AI providers" ON ai_providers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);',
      'CREATE POLICY "Allow authenticated users to delete AI providers" ON ai_providers FOR DELETE TO authenticated USING (true);'
    ]
  });
}