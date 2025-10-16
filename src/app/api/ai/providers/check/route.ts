import { NextRequest, NextResponse } from 'next/server';
import { getAIProviderConfigs } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    console.log('Checking AI providers...');
    
    // Get all providers
    const allProviders = await getAIProviderConfigs();
    
    const providers = allProviders.map(provider => ({
      id: provider.id,
      provider: provider.provider,
      model: provider.model,
      status: provider.isActive ? 'active' : 'inactive',
      hasApiKey: !!provider.apiKey,
      apiKeyLength: provider.apiKey ? provider.apiKey.length : 0
    }));
    
    console.log(`Found ${providers.length} providers:`, providers);
    
    // Check for active OpenAI providers
    const activeOpenAI = providers.filter(p => p.provider === 'openai' && p.status === 'active');
    
    return NextResponse.json({
      success: true,
      data: {
        totalProviders: providers.length,
        activeOpenAI: activeOpenAI.length,
        providers: providers,
        hasActiveOpenAI: activeOpenAI.length > 0,
        message: activeOpenAI.length > 0 ? 
          `Found ${activeOpenAI.length} active OpenAI provider(s)` : 
          'No active OpenAI providers found'
      }
    });
    
  } catch (error) {
    console.error('Error checking AI providers:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to check AI providers',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
