import { NextRequest, NextResponse } from 'next/server';
import { createAIProviderConfig } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('🧪 Test provider creation (skipping validation):', { ...body, apiKey: body.apiKey ? '***' + body.apiKey.slice(-4) : 'missing' });
    
    const { name, provider, apiKey, model, baseUrl, isActive = true, priority = 1 } = body;
    
    // Validate required fields
    if (!name || !provider || !apiKey || !model) {
      console.log('Validation failed:', { name: !!name, provider: !!provider, apiKey: !!apiKey, model: !!model });
      return NextResponse.json({
        success: false,
        message: 'Name, provider, API key, and model are required'
      }, { status: 400 });
    }
    
    // Create provider config without testing API connection
    const providerConfig = {
      name,
      provider,
      apiKey,
      model,
      baseUrl: baseUrl || null,
      isActive,
      priority,
      usage: { requests: 0, tokens: 0, cost: 0 },
      status: 'untested', // Mark as untested since we're skipping validation
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('Creating provider config:', { ...providerConfig, apiKey: '***' + apiKey.slice(-4) });
    const result = await createAIProviderConfig(providerConfig);
    
    // Handle the result properly based on its type
    if ('id' in result) {
      // Success case - result has id
      console.log('✅ Provider created successfully:', result);
      return NextResponse.json({
        success: true,
        message: 'AI provider added successfully (without API validation)',
        data: { id: result.id }
      });
    } else {
      // Error case - result has success: false and message
      console.error('Database creation failed:', result);
      return NextResponse.json({
        success: false,
        message: result.message || 'Failed to create AI provider',
        details: result
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('💥 Error in test provider creation:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to add AI provider',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Test endpoint to create AI providers without API validation',
    usage: 'POST with { name, provider, apiKey, model, isActive, priority }'
  });
}