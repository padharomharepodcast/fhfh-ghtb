import { NextRequest, NextResponse } from 'next/server';
import { getAIProviderConfigs } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    console.log('Getting AI provider configuration...');
    
    // Get the first active OpenAI provider
    const allProviders = await getAIProviderConfigs();
    const provider = allProviders.find(p => p.provider === 'openai' && p.isActive);
    
    if (!provider) {
      return NextResponse.json({
        success: false,
        message: 'No active OpenAI provider found'
      }, { status: 404 });
    }
    
    // Return the configuration
    const config = {
      provider: provider.provider,
      model: provider.model,
      apiKey: provider.apiKey,
      baseURL: provider.baseURL,
      priority: provider.priority
    };
    
    console.log('Found OpenAI provider configuration');
    
    return NextResponse.json({
      success: true,
      data: config
    });
    
  } catch (error) {
    console.error('Error getting AI provider configuration:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get AI provider configuration',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
