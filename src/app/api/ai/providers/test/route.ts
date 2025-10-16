import { NextRequest, NextResponse } from 'next/server';
import { getAIProviderConfigs, updateAIProviderConfig } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({
        success: false,
        message: 'Provider ID is required'
      }, { status: 400 });
    }
    
    // Get provider from database
    const allProviders = await getAIProviderConfigs();
    const providerData = allProviders.find(p => p.id === id);
    
    if (!providerData) {
      return NextResponse.json({
        success: false,
        message: 'Provider not found'
      }, { status: 404 });
    }
    
    // Test the API connection
    const testResult = await testAPIConnection(
      providerData.provider,
      providerData.apiKey,
      providerData.model,
      providerData.baseUrl
    );
    
    // Update provider status using Supabase
    await updateAIProviderConfig(id, {
      status: testResult.success ? 'connected' : 'error',
      lastTested: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    if (testResult.success) {
      return NextResponse.json({
        success: true,
        message: 'Connection test successful'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: testResult.error || 'Connection test failed'
      }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Error testing API connection:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to test connection'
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
