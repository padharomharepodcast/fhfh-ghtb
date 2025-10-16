import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    console.log('=== TESTING DIRECT AI PROVIDER CREATION ===');
    
    const testConfig = {
      name: 'test_provider_' + Date.now(),
      provider_key: 'test_key',
      api_key: 'test_api_key',
      config: { test: true },
      is_active: true
    };

    console.log('Attempting to insert test config:', testConfig);

    const { data, error } = await supabase
      .from('ai_providers')
      .insert([testConfig])
      .select()
      .single();

    if (error) {
      console.error('Direct insert error:', error);
      return NextResponse.json({
        success: false,
        error: error,
        message: 'Direct insert failed'
      });
    }

    console.log('Direct insert success:', data);
    return NextResponse.json({
      success: true,
      data: data,
      message: 'Direct insert successful'
    });

  } catch (error) {
    console.error('Test endpoint error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}