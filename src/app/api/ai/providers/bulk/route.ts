import { NextRequest, NextResponse } from 'next/server';
import { getAIProviderConfigs, createAIProviderConfig, updateAIProviderConfig } from '@/lib/database';

interface BulkResult {
  successful: Array<{
    id: string;
    name: string;
    provider: string;
    model: string;
  }>;
  failed: Array<{
    provider: string;
    reason: string;
  }>;
  skipped: Array<{
    provider: string;
    reason: string;
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { providers, options = {} } = body;
    
    if (!providers || !Array.isArray(providers) || providers.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Providers array is required'
      }, { status: 400 });
    }
    
    const { testConnections = true, skipDuplicates = true } = options;
    const results: BulkResult = {
      successful: [],
      failed: [],
      skipped: []
    };
    
    // Check for duplicates if skipDuplicates is enabled
    if (skipDuplicates) {
      const allProviders = await getAIProviderConfigs();
      const existingProviders = new Set();
      
      allProviders.forEach(provider => {
        existingProviders.add(`${provider.provider}-${provider.model}-${provider.apiKey.slice(-4)}`);
      });
      
      // Filter out duplicates
      const uniqueProviders = providers.filter(provider => {
        const key = `${provider.provider}-${provider.model}-${provider.apiKey.slice(-4)}`;
        if (existingProviders.has(key)) {
          results.skipped.push({
            provider: provider.name || `${provider.provider} ${provider.model}`,
            reason: 'Duplicate provider found'
          });
          return false;
        }
        return true;
      });
      
      providers.splice(0, providers.length, ...uniqueProviders);
    }
    
    // Test connections if enabled
    if (testConnections) {
      const testPromises = providers.map(async (provider, index) => {
        try {
          const testResult = await testAPIConnection(
            provider.provider,
            provider.apiKey,
            provider.model,
            provider.baseUrl
          );
          
          if (!testResult.success) {
            results.failed.push({
              provider: provider.name || `${provider.provider} ${provider.model}`,
              reason: testResult.error || 'Connection test failed'
            });
            return null;
          }
          
          return provider;
        } catch (error) {
          results.failed.push({
            provider: provider.name || `${provider.provider} ${provider.model}`,
            reason: error instanceof Error ? error.message : 'Unknown error'
          });
          return null;
        }
      });
      
      const testedProviders = await Promise.all(testPromises);
      const validProviders = testedProviders.filter(p => p !== null);
      
      if (validProviders.length === 0) {
        return NextResponse.json({
          success: false,
          message: 'No valid providers found',
          data: results
        }, { status: 400 });
      }
      
      // Add valid providers to database
      for (const provider of validProviders) {
        const providerConfig = {
          name: provider.name || `${provider.provider} ${provider.model}`,
          provider: provider.provider,
          apiKey: provider.apiKey,
          model: provider.model,
          baseUrl: provider.baseUrl || null,
          isActive: provider.isActive !== undefined ? provider.isActive : true,
          priority: provider.priority || 1,
          usage: { requests: 0, tokens: 0, cost: 0 },
          status: 'connected'
        };
        
        const result = await createAIProviderConfig(providerConfig);
        if (result.success) {
          results.successful.push({
            id: result.id,
            name: providerConfig.name,
            provider: providerConfig.provider,
            model: providerConfig.model
          });
        } else {
          results.failed.push({
            provider: provider.name || `${provider.provider} ${provider.model}`,
            reason: result.error || 'Failed to create provider'
          });
        }
      }
      
    } else {
      // Add providers without testing connections
      for (const provider of providers) {
        const providerConfig = {
          name: provider.name || `${provider.provider} ${provider.model}`,
          provider: provider.provider,
          apiKey: provider.apiKey,
          model: provider.model,
          baseUrl: provider.baseUrl || null,
          isActive: provider.isActive !== undefined ? provider.isActive : true,
          priority: provider.priority || 1,
          usage: { requests: 0, tokens: 0, cost: 0 },
          status: 'disconnected'
        };
        
        const result = await createAIProviderConfig(providerConfig);
        if (result.success) {
          results.successful.push({
            id: result.id,
            name: providerConfig.name,
            provider: providerConfig.provider,
            model: providerConfig.model
          });
        } else {
          results.failed.push({
            provider: provider.name || `${provider.provider} ${provider.model}`,
            reason: result.error || 'Failed to create provider'
          });
        }
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Successfully processed ${results.successful.length} providers`,
      data: results
    });
    
  } catch (error) {
    console.error('Error in bulk provider operation:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to process providers',
      error: error instanceof Error ? error.message : 'Unknown error'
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
