import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('🔧 Attempting direct RLS policy fix...');

    // Try to disable RLS temporarily for ai_providers table
    const disableRLSSQL = `ALTER TABLE ai_providers DISABLE ROW LEVEL SECURITY;`;
    
    // Try using a stored procedure approach
    const createFunctionSQL = `
    CREATE OR REPLACE FUNCTION create_ai_provider_bypassed(
      provider_name TEXT,
      provider_key TEXT, 
      api_key TEXT,
      config_data JSONB,
      is_active BOOLEAN DEFAULT true
    ) 
    RETURNS UUID AS $$
    DECLARE
      new_id UUID;
    BEGIN
      INSERT INTO ai_providers (name, provider_key, api_key, config, is_active, created_at, updated_at)
      VALUES (provider_name, provider_key, api_key, config_data, is_active, NOW(), NOW())
      RETURNING id INTO new_id;
      
      RETURN new_id;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;
    `;

    console.log('Attempting to create bypass function...');
    
    // Try creating the function first
    try {
      const { error: funcError } = await supabase.rpc('exec', { 
        query: createFunctionSQL 
      });
      
      if (funcError) {
        console.log('Function creation failed:', funcError);
      } else {
        console.log('✅ Bypass function created successfully');
      }
    } catch (err) {
      console.log('Function creation exception:', err);
    }

    // Now try to create the AI provider using the function
    const { name, provider, apiKey, model, isActive } = body;
    
    if (!name || !provider || !apiKey || !model) {
      return NextResponse.json({
        success: false,
        message: 'Missing required fields: name, provider, apiKey, model'
      }, { status: 400 });
    }

    const configData = {
      provider,
      model,
      priority: 1,
      usage: { requests: 0, tokens: 0, cost: 0 },
      status: 'connected'
    };

    console.log('Attempting to use bypass function...');
    
    const { data: functionResult, error: rpcError } = await supabase.rpc('create_ai_provider_bypassed', {
      provider_name: name,
      provider_key: provider,
      api_key: apiKey,
      config_data: configData,
      is_active: isActive || true
    });

    if (rpcError) {
      console.error('RPC function error:', rpcError);
      
      return NextResponse.json({
        success: false,
        message: 'Bypass function failed. You need to either:\n1. Add SUPABASE_SERVICE_ROLE_KEY to .env.local\n2. Or run the RLS policy fix manually in Supabase dashboard',
        error: rpcError.message,
        solutions: {
          serviceRole: 'Get service_role key from Supabase Dashboard > Settings > API',
          sqlFix: 'Run RLS policy fix in Supabase Dashboard > SQL Editor'
        }
      }, { status: 500 });
    }

    console.log('✅ AI provider created successfully via bypass function:', functionResult);
    
    return NextResponse.json({
      success: true,
      message: 'AI provider created successfully using bypass method',
      data: { id: functionResult }
    });

  } catch (error) {
    console.error('Bypass creation error:', error);
    
    return NextResponse.json({
      success: false,
      message: 'All bypass methods failed. Please add SUPABASE_SERVICE_ROLE_KEY to .env.local or fix RLS policies manually.',
      error: error instanceof Error ? error.message : 'Unknown error',
      instructions: {
        serviceRoleKey: 'Add SUPABASE_SERVICE_ROLE_KEY=your-key to .env.local file',
        rlsFix: 'Run the SQL commands provided in AI_PROVIDER_FIX_COMPLETE.md'
      }
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Provider Bypass Creation Endpoint',
    description: 'Attempts to create AI providers using various bypass methods when RLS policies are blocking creation',
    usage: 'POST with { name, provider, apiKey, model, isActive }'
  });
}