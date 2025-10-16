import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    console.log('🔧 Attempting to fix RLS policies for ai_providers table...');

    // SQL commands to fix the RLS policies
    const sqlCommands = [
      'DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers;',
      'DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers;',
      'CREATE POLICY "Allow authenticated users to view AI providers" ON ai_providers FOR SELECT TO authenticated USING (true);',
      'CREATE POLICY "Allow authenticated users to create AI providers" ON ai_providers FOR INSERT TO authenticated WITH CHECK (true);',
      'CREATE POLICY "Allow authenticated users to update AI providers" ON ai_providers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);',
      'CREATE POLICY "Allow authenticated users to delete AI providers" ON ai_providers FOR DELETE TO authenticated USING (true);'
    ];

    const results = [];
    let successCount = 0;
    
    for (const sql of sqlCommands) {
      try {
        console.log('Executing SQL:', sql);
        
        // Try using rpc with exec
        const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
        
        if (error) {
          console.error('SQL execution error:', error);
          results.push({ 
            sql, 
            success: false, 
            error: error.message,
            method: 'rpc exec_sql'
          });
        } else {
          console.log('SQL executed successfully');
          results.push({ 
            sql, 
            success: true,
            method: 'rpc exec_sql'
          });
          successCount++;
        }
      } catch (err) {
        console.error('SQL execution exception:', err);
        results.push({ 
          sql, 
          success: false, 
          error: err instanceof Error ? err.message : 'Unknown error',
          method: 'exception'
        });
      }
    }

    console.log(`Completed RLS fix attempt: ${successCount}/${sqlCommands.length} commands succeeded`);

    return NextResponse.json({
      success: successCount === sqlCommands.length,
      message: successCount === sqlCommands.length ? 
        'All RLS policies updated successfully!' : 
        `${successCount}/${sqlCommands.length} commands succeeded. You may need to run the SQL manually in Supabase dashboard.`,
      results,
      manualInstructions: successCount < sqlCommands.length ? {
        message: 'If automatic execution failed, run these commands in Supabase SQL Editor:',
        commands: sqlCommands
      } : null
    });

  } catch (error) {
    console.error('RLS fix error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fix RLS policies',
      error: error instanceof Error ? error.message : 'Unknown error',
      manualInstructions: {
        message: 'Run these commands manually in Supabase SQL Editor:',
        commands: [
          'DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers;',
          'DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers;',
          'CREATE POLICY "Allow authenticated users to view AI providers" ON ai_providers FOR SELECT TO authenticated USING (true);',
          'CREATE POLICY "Allow authenticated users to create AI providers" ON ai_providers FOR INSERT TO authenticated WITH CHECK (true);',
          'CREATE POLICY "Allow authenticated users to update AI providers" ON ai_providers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);',
          'CREATE POLICY "Allow authenticated users to delete AI providers" ON ai_providers FOR DELETE TO authenticated USING (true);'
        ]
      }
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'RLS Policy Fix Endpoint',
    description: 'POST to automatically fix ai_providers table RLS policies',
    note: 'If automatic fixing fails, use the manual SQL commands provided in the response'
  });
}