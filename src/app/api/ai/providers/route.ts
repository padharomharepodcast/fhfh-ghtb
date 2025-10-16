import { NextRequest, NextResponse } from 'next/server';
import { getAIProviderConfigs, createAIProviderConfig, updateAIProviderConfig } from '@/lib/database';
import { AIProviderConfig } from '@/lib/ai/types';

export async function GET(request: NextRequest) {
  try {
    const allProviders = await getAIProviderConfigs();
    
    const providers: AIProviderConfig[] = allProviders.map(provider => ({
      id: provider.id,
      name: provider.name,
      provider: provider.provider,
      apiKey: provider.apiKey ? '***' + provider.apiKey.slice(-4) : '', // Mask API key
      model: provider.model,
      baseUrl: provider.baseUrl,
      isActive: provider.isActive,
      priority: provider.priority
    }));
    
    return NextResponse.json({
      success: true,
      data: providers
    });
  } catch (error) {
    console.error('Error getting AI providers:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get AI providers'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, provider, apiKey, model, baseUrl, isActive = true, priority = 1 } = body;
    
    // Validate required fields
    if (!name || !provider || !apiKey || !model) {
      return NextResponse.json({
        success: false,
        message: 'Name, provider, API key, and model are required'
      }, { status: 400 });
    }
    
    // Check if provider already exists
    const allProviders = await getAIProviderConfigs();
    const existingProvider = allProviders.find(p => p.provider === provider && p.model === model);
    
    if (existingProvider) {
      return NextResponse.json({
        success: false,
        message: 'Provider with this model already exists'
      }, { status: 400 });
    }
    
    // Test the API connection
    const testResult = await testAPIConnection(provider, apiKey, model, baseUrl);
    if (!testResult.success) {
      return NextResponse.json({
        success: false,
        message: `API connection test failed: ${testResult.error}`
      }, { status: 400 });
    }
    
    // Create provider config
    const providerConfig: AIProviderConfig = {
      id: `provider_${Date.now()}`,
      name,
      provider,
      apiKey,
      model,
      baseUrl,
      isActive,
      priority
    };
    
    const result = await createAIProviderConfig(providerConfig);
    
    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to create AI provider'
      }, { status: 500 });
    }
    
    return NextResponse.json({
      success: true,
      message: 'AI provider added successfully',
      data: { id: result.id }
    });
    
  } catch (error) {
    console.error('Error adding AI provider:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to add AI provider'
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, provider, apiKey, model, baseUrl, isActive, priority } = body;
    
    if (!id) {
      return NextResponse.json({
        success: false,
        message: 'Provider ID is required'
      }, { status: 400 });
    }
    
    // Test API connection if API key is provided
    if (apiKey) {
      const testResult = await testAPIConnection(provider, apiKey, model, baseUrl);
      if (!testResult.success) {
        return NextResponse.json({
          success: false,
          message: `API connection test failed: ${testResult.error}`
        }, { status: 400 });
      }
    }
    
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (provider !== undefined) updateData.provider = provider;
    if (apiKey !== undefined) updateData.apiKey = apiKey;
    if (model !== undefined) updateData.model = model;
    if (baseUrl !== undefined) updateData.baseUrl = baseUrl;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (priority !== undefined) updateData.priority = priority;
    
    const result = await updateAIProviderConfig(id, updateData);
    
    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to update AI provider'
      }, { status: 500 });
    }
    
    return NextResponse.json({
      success: true,
      message: 'AI provider updated successfully'
    });
    
  } catch (error) {
    console.error('Error updating AI provider:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to update AI provider'
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({
        success: false,
        message: 'Provider ID is required'
      }, { status: 400 });
    }
    
    await deleteDoc(doc(db, 'ai_providers', id));
    
    return NextResponse.json({
      success: true,
      message: 'AI provider deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting AI provider:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to delete AI provider'
    }, { status: 500 });
  }
}

async function testAPIConnection(provider: string, apiKey: string, model: string, baseUrl?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const testPrompt = 'Hello, this is a test message. Please respond with "API connection successful."';
    
    switch (provider) {
      case 'openai':
        return await testOpenAI(apiKey, model, testPrompt);
      case 'gemini':
        return await testGemini(apiKey, model, testPrompt);
      case 'openrouter':
        return await testOpenRouter(apiKey, model, testPrompt);
      case 'grok':
        return await testGrok(apiKey, model, testPrompt);
      case 'anthropic':
        return await testAnthropic(apiKey, model, testPrompt);
      default:
        return { success: false, error: 'Unsupported provider' };
    }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

async function testOpenAI(apiKey: string, model: string, testPrompt: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: testPrompt }],
        max_tokens: 50
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error?.message || 'API request failed' };
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Connection failed' };
  }
}

async function testGemini(apiKey: string, model: string, testPrompt: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: testPrompt }]
        }],
        generationConfig: {
          maxOutputTokens: 50
        }
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error?.message || 'API request failed' };
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Connection failed' };
  }
}

async function testOpenRouter(apiKey: string, model: string, testPrompt: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://your-app.com',
        'X-Title': 'Your App Name',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: testPrompt }],
        max_tokens: 50
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error?.message || 'API request failed' };
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Connection failed' };
  }
}

async function testGrok(apiKey: string, model: string, testPrompt: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: testPrompt }],
        max_tokens: 50
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error?.message || 'API request failed' };
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Connection failed' };
  }
}

async function testAnthropic(apiKey: string, model: string, testPrompt: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 50,
        messages: [{ role: 'user', content: testPrompt }]
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error?.message || 'API request failed' };
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Connection failed' };
  }
}
