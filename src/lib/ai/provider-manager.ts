import { getAIProviderConfigs } from '@/lib/database';
import { AIProviderConfig, FREE_MODELS } from './types';
import { AI_CONFIG } from './config';

export class AIProviderManager {
  private static instance: AIProviderManager;
  private providers: AIProviderConfig[] = [];
  private lastUpdate: Date = new Date(0);

  private constructor() {}

  public static getInstance(): AIProviderManager {
    if (!AIProviderManager.instance) {
      AIProviderManager.instance = new AIProviderManager();
    }
    return AIProviderManager.instance;
  }

  public async getProviders(forceRefresh: boolean = false): Promise<AIProviderConfig[]> {
    const now = new Date();
    const timeSinceLastUpdate = now.getTime() - this.lastUpdate.getTime();
    
    // Refresh if forced or if it's been more than 5 minutes
    if (forceRefresh || timeSinceLastUpdate > 5 * 60 * 1000) {
      await this.refreshProviders();
    }
    
    return this.providers;
  }

  private async refreshProviders(): Promise<void> {
    try {
      this.providers = await getAIProviderConfigs();
      this.lastUpdate = new Date();
    } catch (error) {
      console.error('Failed to refresh providers:', error);
      // No fallback providers - let the system show clear error messages
      this.providers = [];
    }
  }

  private getDefaultFreeProviders(): AIProviderConfig[] {
    return AI_CONFIG.DEFAULT_FREE_MODELS.map(model => ({
      id: model.id,
      name: model.name,
      provider: 'openrouter' as const,
      apiKey: AI_CONFIG.OPENROUTER_API_KEY,
      model: model.model,
      isActive: true,
      priority: model.priority,
      status: 'connected' as const,
      isFreeModel: true,
      backupProvider: false
    }));
  }

  public async getBestProvider(agentType: string, preferFree: boolean = false): Promise<AIProviderConfig | null> {
    const providers = await this.getProviders();
    
    // Filter active providers
    const activeProviders = providers.filter(p => p.isActive && p.status === 'connected');
    
    if (activeProviders.length === 0) {
      console.warn('No active providers available - API configuration required');
      return null;
    }

    // Separate paid and free providers
    const paidProviders = activeProviders.filter(p => !p.isFreeModel);
    const freeProviders = activeProviders.filter(p => p.isFreeModel);

    // Choose provider based on preference
    let selectedProviders: AIProviderConfig[];
    
    if (preferFree && freeProviders.length > 0) {
      selectedProviders = freeProviders;
    } else if (paidProviders.length > 0) {
      selectedProviders = paidProviders;
    } else {
      selectedProviders = freeProviders;
    }

    if (selectedProviders.length === 0) {
      console.warn('No suitable providers found - check API configuration');
      return null;
    }

    // Sort by priority (lower number = higher priority)
    selectedProviders.sort((a, b) => (a.priority || 999) - (b.priority || 999));

    return selectedProviders[0];
  }

  public async getBackupProvider(currentProvider: AIProviderConfig): Promise<AIProviderConfig | null> {
    const providers = await this.getProviders();
    const activeProviders = providers.filter(p => 
      p.isActive && 
      p.status === 'connected' && 
      p.id !== currentProvider.id
    );

    if (activeProviders.length === 0) {
      return null;
    }

    // Prefer free models as backup
    const freeProviders = activeProviders.filter(p => p.isFreeModel);
    const paidProviders = activeProviders.filter(p => !p.isFreeModel);

    const backupProviders = freeProviders.length > 0 ? freeProviders : paidProviders;
    backupProviders.sort((a, b) => (a.priority || 999) - (b.priority || 999));

    return backupProviders[0];
  }

  public async getGeminiFallbackProvider(currentProvider: AIProviderConfig): Promise<AIProviderConfig | null> {
    // Only apply Gemini fallback if current provider is Gemini
    if (currentProvider.provider !== 'gemini') {
      return null;
    }

    const providers = await this.getProviders();
    const geminiProviders = providers.filter(p => 
      p.provider === 'gemini' && 
      p.isActive && 
      p.status === 'connected' && 
      p.id !== currentProvider.id &&
      p.apiKey === currentProvider.apiKey // Same API key
    );

    if (geminiProviders.length === 0) {
      return null;
    }

    // Define Gemini model priority order
    const geminiModelPriority = [
      'gemini-2.5-pro',
      'gemini-2.5-flash',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'gemini-1.0-pro'
    ];

    // Sort by model priority
    geminiProviders.sort((a, b) => {
      const aIndex = geminiModelPriority.indexOf(a.model);
      const bIndex = geminiModelPriority.indexOf(b.model);
      
      // If both models are in priority list, sort by priority
      if (aIndex !== -1 && bIndex !== -1) {
        return aIndex - bIndex;
      }
      
      // If only one is in priority list, prioritize it
      if (aIndex !== -1) return -1;
      if (bIndex !== -1) return 1;
      
      // If neither is in priority list, sort by name
      return a.model.localeCompare(b.model);
    });

    return geminiProviders[0];
  }

  public async updateProviderUsage(providerId: string, tokens: number, cost: number = 0): Promise<void> {
    const providers = await this.getProviders(true); // Force refresh
    const provider = providers.find(p => p.id === providerId);
    
    if (provider) {
      // Update usage in memory (this would typically update the database)
      provider.usage = {
        requests: (provider.usage?.requests || 0) + 1,
        tokens: (provider.usage?.tokens || 0) + tokens,
        cost: (provider.usage?.cost || 0) + cost
      };
      provider.lastUsed = new Date();
    }
  }

  public async getProviderStats(): Promise<{
    totalProviders: number;
    activeProviders: number;
    freeProviders: number;
    paidProviders: number;
    totalUsage: { requests: number; tokens: number; cost: number };
  }> {
    const providers = await this.getProviders();
    
    const activeProviders = providers.filter(p => p.isActive && p.status === 'connected');
    const freeProviders = activeProviders.filter(p => p.isFreeModel);
    const paidProviders = activeProviders.filter(p => !p.isFreeModel);
    
    const totalUsage = providers.reduce((acc, p) => {
      const usage = p.usage || { requests: 0, tokens: 0, cost: 0 };
      return {
        requests: acc.requests + usage.requests,
        tokens: acc.tokens + usage.tokens,
        cost: acc.cost + usage.cost
      };
    }, { requests: 0, tokens: 0, cost: 0 });

    return {
      totalProviders: providers.length,
      activeProviders: activeProviders.length,
      freeProviders: freeProviders.length,
      paidProviders: paidProviders.length,
      totalUsage
    };
  }

  public async testProvider(provider: AIProviderConfig): Promise<{ success: boolean; error?: string }> {
    try {
      const testPrompt = "Hello, this is a test message.";
      
      switch (provider.provider) {
        case 'openrouter':
          return await this.testOpenRouter(provider, testPrompt);
        case 'openai':
          return await this.testOpenAI(provider, testPrompt);
        case 'gemini':
          return await this.testGemini(provider, testPrompt);
        case 'anthropic':
          return await this.testAnthropic(provider, testPrompt);
        default:
          return { success: false, error: 'Unsupported provider' };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  private async testOpenRouter(provider: AIProviderConfig, prompt: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${provider.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://poddB.com',
          'X-Title': 'PodDB AI System',
        },
        body: JSON.stringify({
          model: provider.model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 50
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${errorData.error?.message || response.statusText}` 
        };
      }

      const data = await response.json();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Network error' 
      };
    }
  }

  private async testOpenAI(provider: AIProviderConfig, prompt: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${provider.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: provider.model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 50
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${errorData.error?.message || response.statusText}` 
        };
      }

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Network error' 
      };
    }
  }

  private async testGemini(provider: AIProviderConfig, prompt: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${provider.model}:generateContent?key=${provider.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            maxOutputTokens: 50,
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${errorData.error?.message || response.statusText}` 
        };
      }

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Network error' 
      };
    }
  }

  private async testAnthropic(provider: AIProviderConfig, prompt: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': provider.apiKey,
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: provider.model,
          max_tokens: 50,
          messages: [{ role: 'user', content: prompt }]
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${errorData.error?.message || response.statusText}` 
        };
      }

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Network error' 
      };
    }
  }
}
