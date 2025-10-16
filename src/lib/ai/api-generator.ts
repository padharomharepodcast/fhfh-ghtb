// API Key Generator and Management Utilities

export interface APIKeyTemplate {
  provider: string;
  name: string;
  model: string;
  apiKey: string;
  priority: number;
  isActive: boolean;
}

export class APIKeyGenerator {
  static generateMultipleKeys(
    provider: string,
    model: string,
    count: number,
    baseName?: string
  ): APIKeyTemplate[] {
    const templates: APIKeyTemplate[] = [];
    
    for (let i = 1; i <= count; i++) {
      const name = baseName 
        ? `${baseName} ${i}`
        : `${provider} ${model} ${i}`;
      
      templates.push({
        provider,
        name,
        model,
        apiKey: '', // User needs to fill this
        priority: i,
        isActive: true
      });
    }
    
    return templates;
  }

  static generateProviderSet(provider: string): APIKeyTemplate[] {
    const providerConfigs = {
      openai: [
        { model: 'gpt-4', priority: 1 },
        { model: 'gpt-4-turbo', priority: 2 },
        { model: 'gpt-3.5-turbo', priority: 3 },
        { model: 'gpt-3.5-turbo-16k', priority: 4 }
      ],
      gemini: [
        { model: 'gemini-2.5-pro', priority: 1 },
        { model: 'gemini-2.5-flash', priority: 2 },
        { model: 'gemini-2.5-flash-lite', priority: 3 },
        { model: 'gemini-1.5-pro', priority: 4 },
        { model: 'gemini-1.5-flash', priority: 5 },
        { model: 'gemini-1.0-pro', priority: 6 }
      ],
      openrouter: [
        { model: 'openai/gpt-4', priority: 1 },
        { model: 'openai/gpt-3.5-turbo', priority: 2 },
        { model: 'anthropic/claude-3', priority: 3 },
        { model: 'meta-llama/llama-2-70b', priority: 4 }
      ],
      grok: [
        { model: 'grok-beta', priority: 1 },
        { model: 'grok-2', priority: 2 }
      ],
      anthropic: [
        { model: 'claude-3-opus', priority: 1 },
        { model: 'claude-3-sonnet', priority: 2 },
        { model: 'claude-3-haiku', priority: 3 }
      ]
    };

    const configs = providerConfigs[provider as keyof typeof providerConfigs] || [];
    
    return configs.map(config => ({
      provider,
      name: `${provider} ${config.model}`,
      model: config.model,
      apiKey: '',
      priority: config.priority,
      isActive: true
    }));
  }

  static generateLoadBalancedSet(
    provider: string,
    model: string,
    keyCount: number
  ): APIKeyTemplate[] {
    const templates: APIKeyTemplate[] = [];
    
    for (let i = 1; i <= keyCount; i++) {
      templates.push({
        provider,
        name: `${provider} ${model} Key ${i}`,
        model,
        apiKey: '',
        priority: i,
        isActive: true
      });
    }
    
    return templates;
  }

  static generateBackupSet(
    primaryProvider: string,
    primaryModel: string,
    backupProviders: string[]
  ): APIKeyTemplate[] {
    const templates: APIKeyTemplate[] = [];
    
    // Primary provider
    templates.push({
      provider: primaryProvider,
      name: `${primaryProvider} ${primaryModel} Primary`,
      model: primaryModel,
      apiKey: '',
      priority: 1,
      isActive: true
    });
    
    // Backup providers
    backupProviders.forEach((provider, index) => {
      templates.push({
        provider,
        name: `${provider} ${primaryModel} Backup ${index + 1}`,
        model: primaryModel,
        apiKey: '',
        priority: index + 2,
        isActive: true
      });
    });
    
    return templates;
  }

  static exportToJSON(templates: APIKeyTemplate[]): string {
    return JSON.stringify(templates, null, 2);
  }

  static importFromJSON(jsonString: string): APIKeyTemplate[] {
    try {
      const data = JSON.parse(jsonString);
      if (!Array.isArray(data)) {
        throw new Error('JSON must be an array of provider objects');
      }
      return data;
    } catch (error) {
      throw new Error('Invalid JSON format');
    }
  }

  static validateTemplate(template: APIKeyTemplate): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!template.provider) {
      errors.push('Provider is required');
    }
    
    if (!template.model) {
      errors.push('Model is required');
    }
    
    if (!template.name) {
      errors.push('Name is required');
    }
    
    if (!template.apiKey) {
      errors.push('API key is required');
    }
    
    if (template.priority < 1 || template.priority > 10) {
      errors.push('Priority must be between 1 and 10');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  static validateTemplates(templates: APIKeyTemplate[]): { valid: boolean; errors: string[] } {
    const allErrors: string[] = [];
    
    templates.forEach((template, index) => {
      const validation = this.validateTemplate(template);
      if (!validation.valid) {
        validation.errors.forEach(error => {
          allErrors.push(`Template ${index + 1}: ${error}`);
        });
      }
    });
    
    return {
      valid: allErrors.length === 0,
      errors: allErrors
    };
  }
}
