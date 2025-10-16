import { NextRequest, NextResponse } from 'next/server';
import { getAIProviderConfigs, createAIProviderConfig, updateAIProviderConfig, deleteAIProviderConfig } from '@/lib/database';
import { AIProviderConfig } from '@/lib/ai/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';
    const includeFullApiKey = searchParams.get('includeFullApiKey') === 'true';
    
    const allProviders = await getAIProviderConfigs();
    let filteredProviders = allProviders;
    
    if (activeOnly) {
      filteredProviders = allProviders.filter(p => p.isActive);
    }
    
    const providers: AIProviderConfig[] = filteredProviders
      .sort((a, b) => (a.priority || 0) - (b.priority || 0))
      .map(provider => ({
        id: provider.id,
        name: provider.name,
        provider: provider.provider,
        apiKey: includeFullApiKey ? provider.apiKey : (provider.apiKey ? '***' + provider.apiKey.slice(-4) : ''), // Mask API key unless requested
        model: provider.model,
        baseUrl: provider.baseUrl,
        isActive: provider.isActive,
        priority: provider.priority,
        usage: provider.usage || { requests: 0, tokens: 0, cost: 0 },
        lastUsed: provider.lastUsed,
        status: provider.status || 'disconnected'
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

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const providerId = searchParams.get('id');
    
    if (!providerId) {
      return NextResponse.json({
        success: false,
        message: 'Provider ID is required'
      }, { status: 400 });
    }
    
    const body = await request.json();
    console.log('Received provider update data:', { ...body, apiKey: body.apiKey ? '***' + body.apiKey.slice(-4) : 'missing' });
    
    const { name, provider, apiKey, model, baseUrl, isActive = true, priority = 1 } = body;
    
    // Validate required fields
    if (!name || !provider || !apiKey || !model) {
      console.log('Validation failed:', { name: !!name, provider: !!provider, apiKey: !!apiKey, model: !!model });
      return NextResponse.json({
        success: false,
        message: 'Name, provider, API key, and model are required'
      }, { status: 400 });
    }
    
    // Test the API connection
    console.log('Testing API connection for update:', { provider, model, baseUrl });
    const testResult = await testAPIConnection(provider, apiKey, model, baseUrl);
    console.log('Test result:', testResult);
    if (!testResult.success) {
      return NextResponse.json({
        success: false,
        message: `API connection test failed: ${testResult.error}`
      }, { status: 400 });
    }
    
    // Update provider config
    const providerConfig = {
      name,
      provider,
      apiKey,
      model,
      baseUrl: baseUrl || null,
      isActive,
      priority,
      status: 'connected',
      updatedAt: new Date()
    };
    
    const result = await updateAIProviderConfig(providerId, providerConfig);
    
    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to update AI provider'
      }, { status: 500 });
    }
    
    return NextResponse.json({
      success: true,
      message: 'AI provider updated successfully',
      data: { id: result.id }
    });
    
  } catch (error) {
    console.error('Error updating AI provider:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to update AI provider'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Received provider data:', { ...body, apiKey: body.apiKey ? '***' + body.apiKey.slice(-4) : 'missing' });
    
    const { name, provider, apiKey, model, baseUrl, isActive = true, priority = 1 } = body;
    
    // Validate required fields
    if (!name || !provider || !apiKey || !model) {
      console.log('Validation failed:', { name: !!name, provider: !!provider, apiKey: !!apiKey, model: !!model });
      return NextResponse.json({
        success: false,
        message: 'Name, provider, API key, and model are required'
      }, { status: 400 });
    }
    
    // Check if provider with same name already exists
    const allProviders = await getAIProviderConfigs();
    const existingProvider = allProviders.find(p => p.name === name);
    
    if (existingProvider) {
      return NextResponse.json({
        success: false,
        message: 'Provider with this name already exists'
      }, { status: 400 });
    }
    
    // Test the API connection
    console.log('Testing API connection for:', { provider, model, baseUrl });
    const testResult = await testAPIConnection(provider, apiKey, model, baseUrl);
    console.log('Test result:', testResult);
    if (!testResult.success) {
      return NextResponse.json({
        success: false,
        message: `API connection test failed: ${testResult.error}`
      }, { status: 400 });
    }
    
    // Create provider config
    const providerConfig = {
      name,
      provider,
      apiKey,
      model,
      baseUrl: baseUrl || null,
      isActive,
      priority,
      usage: { requests: 0, tokens: 0, cost: 0 },
      status: 'connected',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await createAIProviderConfig(providerConfig);
    
    // Handle the result properly based on its type
    if ('id' in result) {
      // Success case - result has id
      return NextResponse.json({
        success: true,
        message: 'AI provider added successfully',
        data: { id: result.id }
      });
    } else {
      // Error case - result has success: false and message
      return NextResponse.json({
        success: false,
        message: result.message || 'Failed to create AI provider'
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Error adding AI provider:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to add AI provider'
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
    
    const result = await deleteAIProviderConfig(id);
    
    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to delete AI provider'
      }, { status: 500 });
    }
    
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
    // For newer Gemini models, try v1beta first, then fallback to v1alpha if needed
    let url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    console.log('Gemini API URL:', url);
    
    let response = await fetch(url, {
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
    
    console.log('Gemini API response status:', response.status);
    
    // If v1beta fails, try v1alpha for newer models
    if (!response.ok && (model.includes('2.5') || model.includes('2.0'))) {
      console.log('Trying v1alpha for newer model...');
      url = `https://generativelanguage.googleapis.com/v1alpha/models/${model}:generateContent?key=${apiKey}`;
      response = await fetch(url, {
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
      console.log('Gemini API v1alpha response status:', response.status);
    }
    
    if (!response.ok) {
      const errorData = await response.json();
      console.log('Gemini API error:', errorData);
      return { success: false, error: errorData.error?.message || 'API request failed' };
    }
    
    return { success: true };
  } catch (error) {
    console.log('Gemini API exception:', error);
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
