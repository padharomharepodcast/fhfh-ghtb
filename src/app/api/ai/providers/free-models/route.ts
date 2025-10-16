import { NextRequest, NextResponse } from 'next/server';
import { getAIProviderConfigs, createAIProviderConfig } from '@/lib/database';
import { FREE_MODELS } from '@/lib/ai/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { openrouterApiKey } = body;
    
    if (!openrouterApiKey) {
      return NextResponse.json({
        success: false,
        message: 'OpenRouter API key is required'
      }, { status: 400 });
    }
    
    // Check if free models are already configured
    const existingProviders = await getAIProviderConfigs();
    const existingFreeModels = existingProviders.filter(p => p.provider === 'openrouter' && p.isFreeModel);
    
    if (existingFreeModels.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'Free models are already configured. Please delete existing ones first.'
      }, { status: 400 });
    }
    
    // Create providers for each free model
    const createdProviders = [];
    
    for (let i = 0; i < FREE_MODELS.length; i++) {
      const model = FREE_MODELS[i];
      const providerConfig = {
        name: `Free Model: ${model}`,
        provider: 'openrouter' as const,
        apiKey: openrouterApiKey,
        model: model,
        baseUrl: 'https://openrouter.ai/api/v1',
        isActive: true,
        priority: 100 + i, // Lower priority than paid models
        isFreeModel: true,
        backupProvider: true,
        usage: { requests: 0, tokens: 0, cost: 0 },
        status: 'connected',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const result = await createAIProviderConfig(providerConfig);
      
      if (result.success) {
        createdProviders.push({
          id: result.id,
          model: model,
          name: providerConfig.name
        });
      } else {
        console.error(`Failed to create provider for ${model}:`, result.error);
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Successfully configured ${createdProviders.length} free models`,
      data: {
        createdProviders,
        totalModels: FREE_MODELS.length
      }
    });
    
  } catch (error) {
    console.error('Error configuring free models:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to configure free models'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const providers = await getAIProviderConfigs();
    const freeModels = providers.filter(p => p.provider === 'openrouter' && p.isFreeModel);
    
    return NextResponse.json({
      success: true,
      data: {
        freeModels: freeModels.map(p => ({
          id: p.id,
          name: p.name,
          model: p.model,
          isActive: p.isActive,
          status: p.status,
          usage: p.usage,
          lastUsed: p.lastUsed
        })),
        availableModels: FREE_MODELS,
        totalConfigured: freeModels.length,
        totalAvailable: FREE_MODELS.length
      }
    });
    
  } catch (error) {
    console.error('Error getting free models:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get free models'
    }, { status: 500 });
  }
}
