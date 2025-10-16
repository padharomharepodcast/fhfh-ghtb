import { AIProvider, AIProviderConfig, AgentActivity, AgentType } from './types';
import { AIProviderManager } from './provider-manager';
import { AI_CONFIG } from './config';

export abstract class BaseAIAgent {
  protected config: AIProviderConfig;
  protected agentType: AgentType;
  protected agentId: string;

  constructor(config: AIProviderConfig, agentType: AgentType, agentId: string) {
    this.config = config;
    this.agentType = agentType;
    this.agentId = agentId;
  }

  protected async makeAPICall(prompt: string, options: any = {}): Promise<string> {
    console.log(`--- API CALL for ${this.agentType} ---`);
    console.log('Config check:', {
      hasConfig: !!this.config,
      hasApiKey: !!this.config?.apiKey,
      apiKeyValue: this.config?.apiKey,
      provider: this.config?.provider,
      model: this.config?.model
    });
    
      // Check if API key is provided
    if (!this.config || !this.config.apiKey || this.config.apiKey === 'SIMULATED_API_KEY') {
      console.log(`--- NO API KEY for ${this.agentType} ---`);
      throw new Error(`❌ API Configuration Error: No valid API key provided for ${this.agentType}. Please configure your API keys in the admin panel.`);
    }

    try {
      const startTime = Date.now();
      
      let response: string;
      
      switch (this.config.provider) {
        case 'openai':
          response = await this.callOpenAI(prompt, options);
          break;
        case 'gemini':
          response = await this.callGemini(prompt, options);
          break;
        case 'openrouter':
          response = await this.callOpenRouter(prompt, options);
          break;
        case 'grok':
          response = await this.callGrok(prompt, options);
          break;
        case 'anthropic':
          response = await this.callAnthropic(prompt, options);
          break;
        default:
          // Throw error for unsupported providers
          throw new Error(`Unsupported AI provider: ${this.config.provider}`);
      }

      const responseTime = Date.now() - startTime;
      
      // Log activity
      await this.logActivity('api_call', {
        prompt: prompt.substring(0, 100) + '...',
        responseTime,
        success: true,
        provider: this.config?.provider || 'unknown',
        model: this.config?.model || 'unknown'
      });

      return response;
    } catch (error) {
      console.error(`--- API CALL ERROR for ${this.agentType} ---`);
      console.error('Error details:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        provider: this.config?.provider,
        model: this.config?.model
      });
      
      // Check if it's a rate limit or service unavailable error
      const isRateLimit = error instanceof Error && (
        error.message.includes('Too Many Requests') ||
        error.message.includes('rate limit') ||
        error.message.includes('quota exceeded') ||
        error.message.includes('429') ||
        error.message.includes('Service Unavailable') ||
        error.message.includes('503') ||
        error.message.includes('502') ||
        error.message.includes('500')
      );
      
      if (isRateLimit) {
        console.log(`--- API FAILURE DETECTED for ${this.agentType} ---`);
        throw new Error(`❌ API Service Unavailable: The AI service is currently experiencing issues (${error.message}). Please try again later or contact support.`);
      }
      
      await this.logActivity('api_call', {
        prompt: prompt.substring(0, 100) + '...',
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false,
        provider: this.config?.provider || 'unknown',
        model: this.config?.model || 'unknown'
      });
      
      // Throw clear error message
      console.log(`--- API CALL FAILED for ${this.agentType} ---`);
      throw new Error(`❌ AI Service Error: Unable to process your request. ${error instanceof Error ? error.message : 'Unknown error occurred'}. Please try again later.`);
    }
  }

  private async callOpenAI(prompt: string, options: any): Promise<string> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          { role: 'system', content: this.getSystemPrompt() },
          { role: 'user', content: prompt }
        ],
        max_tokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
        ...options
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  private async callGemini(prompt: string, options: any): Promise<string> {
    // Add delay to prevent rate limiting
    const delay = AI_CONFIG.DELAYS.PAID_MODEL + Math.random() * 1000;
    await new Promise(resolve => setTimeout(resolve, delay));
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${this.config.model}:generateContent?key=${this.config.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${this.getSystemPrompt()}\n\n${prompt}`
          }]
        }],
        generationConfig: {
          temperature: options.temperature || 0.7,
          maxOutputTokens: options.maxTokens || 1000,
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Log the full response for debugging
    console.log('Gemini API Response:', JSON.stringify(data, null, 2));
    
    // Check if response has candidates
    if (!data.candidates || data.candidates.length === 0) {
      console.error('No candidates in Gemini response:', data);
      throw new Error('No candidates returned from Gemini API');
    }
    
    // Check if candidate has content
    if (!data.candidates[0].content || !data.candidates[0].content.parts || data.candidates[0].content.parts.length === 0) {
      console.error('No content parts in Gemini response:', data.candidates[0]);
      throw new Error('No content parts returned from Gemini API');
    }
    
    // Check if the text content exists
    const textContent = data.candidates[0].content.parts[0].text;
    if (!textContent || textContent.trim().length === 0) {
      console.error('Empty text content in Gemini response:', data.candidates[0].content.parts[0]);
      throw new Error('Empty content returned from Gemini API');
    }
    
    return textContent;
  }

  private async callOpenRouter(prompt: string, options: any): Promise<string> {
    console.log('--- OpenRouter API Call ---');
    console.log('Model:', this.config.model);
    console.log('API Key length:', this.config.apiKey?.length);
    console.log('API Key preview:', this.config.apiKey?.substring(0, 10) + '...');
    console.log('Prompt length:', prompt.length);
    
    // Add delay based on model type
    const baseDelay = this.config.isFreeModel ? AI_CONFIG.DELAYS.FREE_MODEL : AI_CONFIG.DELAYS.PAID_MODEL;
    const delay = baseDelay + Math.random() * 500;
    await new Promise(resolve => setTimeout(resolve, delay));
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://poddB.com',
        'X-Title': 'PodDB AI System',
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          { role: 'system', content: this.getSystemPrompt() },
          { role: 'user', content: prompt }
        ],
        max_tokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
        ...options
      }),
    });

    console.log('OpenRouter response status:', response.status);
    console.log('OpenRouter response ok:', response.ok);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenRouter error data:', errorData);
      throw new Error(`OpenRouter API error: HTTP ${response.status}: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    console.log('OpenRouter response data:', {
      hasChoices: !!data.choices,
      choicesLength: data.choices?.length,
      hasMessage: !!data.choices?.[0]?.message,
      hasContent: !!data.choices?.[0]?.message?.content
    });
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content) {
      console.error('Invalid OpenRouter response structure:', data);
      throw new Error('Invalid response structure from OpenRouter API');
    }
    
    return data.choices[0].message.content;
  }

  private async callGrok(prompt: string, options: any): Promise<string> {
    // Grok API implementation (when available)
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          { role: 'system', content: this.getSystemPrompt() },
          { role: 'user', content: prompt }
        ],
        max_tokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
        ...options
      }),
    });

    if (!response.ok) {
      throw new Error(`Grok API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  private async callAnthropic(prompt: string, options: any): Promise<string> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': this.config.apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.config.model,
        max_tokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
        messages: [
          { role: 'user', content: `${this.getSystemPrompt()}\n\n${prompt}` }
        ],
        ...options
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.content[0].text;
  }

  protected abstract getSystemPrompt(): string;

  // REMOVED: getSimulatedResponse method - no more fallback content generation
  private getSimulatedResponse(prompt: string): string {
    throw new Error('Simulated responses are disabled. Please configure valid API keys.');
    if (this.agentType === 'seo') {
      return JSON.stringify({
        "title": "The Ultimate Guide to Podcast Monetization in 2025",
        "description": "Discover the latest strategies for monetizing your podcast in 2025. From dynamic ad insertion to premium content, we cover everything you need to know to turn your passion into a profitable business.",
        "keywords": ["podcast monetization", "make money podcasting", "podcast advertising", "premium podcasts", "2025 podcasting trends"],
        "longTailKeywords": ["how to monetize a podcast with a small audience", "best podcast monetization platforms 2025", "strategies for podcast advertising revenue"],
        "semanticKeywords": ["audio content revenue", "creator economy", "digital content monetization", "audience engagement"],
        "canonicalUrl": "https://poddB.com/articles/podcast-monetization-2025",
        "schemaMarkup": {
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": "The Ultimate Guide to Podcast Monetization in 2025",
          "description": "A comprehensive guide to the latest and most effective podcast monetization strategies for 2025.",
          "author": {
            "@type": "Organization",
            "name": "PodDB"
          },
          "publisher": {
            "@type": "Organization",
            "name": "PodDB",
            "logo": {
              "@type": "ImageObject",
              "url": "https://poddB.com/logo.png"
            }
          },
          "datePublished": new Date().toISOString(),
          "dateModified": new Date().toISOString()
        },
        "metaTags": {
          "og:title": "The Ultimate Guide to Podcast Monetization in 2025",
          "og:description": "Turn your podcast into a profitable business with these expert strategies for 2025.",
          "og:type": "article",
          "twitter:card": "summary_large_image"
        },
        "longFormSEO": "In this extensive guide, we delve deep into the world of podcast monetization, exploring the myriad ways creators can generate revenue from their audio content in 2025. We begin by examining the traditional methods, such as programmatic advertising and host-read ads, and discuss how they have evolved with the advent of new technologies. We then explore the burgeoning field of premium content, including subscription models, exclusive episodes, and early access. Furthermore, we analyze the role of community-building in monetization, from Patreon and other membership platforms to merchandise and live events. Finally, we look to the future, discussing emerging trends like micropayments and dynamic content insertion. This guide is your one-stop-shop for all things podcast monetization.",
        "optimizationSuggestions": ["Include a call-to-action for your premium content in the first 5 minutes of your show.", "Use dynamic ad insertion to target specific listener demographics.", "Create a tiered membership program to cater to different levels of listener support."]
      });
    }

    if (this.agentType === 'humanizer') {
      return JSON.stringify({
        "rewritten_content": "So, you wanna make money from your podcast in 2025? It's not as hard as you think. Forget all the complicated jargon—let's break it down. From ads that actually make sense for your listeners to creating cool bonus content that people will happily pay for, there are tons of ways to turn your passion project into a real-deal business. We'll even get into how to build a community of fans who are excited to support you. Ready to dive in?"
      });
    }

    // Generate a more specific simulated response based on the prompt
    if (this.agentType === 'content_article') {
      const topicMatch = prompt.match(/topic[:\s]+([^,\.]+)/i);
      const topic = topicMatch?.[1]?.trim() || 'podcasting';
      
      return JSON.stringify({
        "title": `Comprehensive Guide: ${topic}`,
        "content": `# ${topic}: A Complete Guide for Podcast Creators

## Introduction

${topic} represents a significant opportunity in the podcasting landscape. This comprehensive guide will help you understand the key aspects, benefits, and practical applications of ${topic} in the podcasting industry.

## What is ${topic}?

${topic} is an essential concept in modern podcasting that can significantly impact your show's success. Understanding its fundamentals is crucial for both new and experienced podcast creators.

## Key Benefits

### 1. Enhanced Audience Engagement
- Improved listener retention
- Better community interaction
- Increased social media engagement

### 2. Monetization Opportunities
- Premium content potential
- Sponsorship possibilities
- Community-driven revenue

### 3. Content Differentiation
- Unique market positioning
- Reduced competition
- Authentic storytelling

## Best Practices

### Content Strategy
- Focus on authentic experiences
- Include practical advice
- Maintain consistent schedule
- Engage with feedback

### Technical Implementation
- Invest in quality equipment
- Optimize for platforms
- Implement SEO strategies
- Track performance metrics

### Community Building
- Create interactive content
- Establish social presence
- Develop email marketing
- Foster listener community

## Common Challenges

### Challenge 1: Getting Started
**Solution**: Start with pilot episodes and gather feedback from your target audience.

### Challenge 2: Maintaining Consistency
**Solution**: Develop a content calendar and batch recording sessions.

### Challenge 3: Growing Audience
**Solution**: Implement cross-promotion and collaborate with other creators.

## Future Trends

The future of ${topic} in podcasting includes:
- AI-powered content optimization
- Interactive listener engagement
- Multi-platform distribution
- Innovative monetization models

## Action Steps

1. **Research**: Study successful podcasts in your niche
2. **Plan**: Develop content strategy and technical setup
3. **Launch**: Start with pilot episodes
4. **Grow**: Scale content and expand reach
5. **Optimize**: Continuously improve based on data

## Conclusion

${topic} offers tremendous potential for podcast creators. By following the strategies outlined in this guide and staying adaptable to industry changes, you can build successful, engaging content that resonates with your audience.

Remember, success in podcasting requires authenticity, consistency, and genuine passion for your subject matter.`,
        "excerpt": `A comprehensive guide to ${topic} for podcast creators, covering benefits, best practices, and implementation strategies.`,
        "tags": ["podcast", "guide", topic.toLowerCase()],
        "category": "podcasting",
        "readingTime": "8 min read",
        "keywords": ["podcast", "podcasting", topic.toLowerCase(), "guide", "tutorial"],
        "research_sources": ["Industry reports", "Expert interviews", "Case studies"],
        "global_perspective": "International podcasting trends",
        "industry_focus": "Content creation and audience engagement",
        "tone": "professional"
      });
    }
    
    return "This is a simulated response from the AI agent.";
  }

  protected async logActivity(action: string, details: any): Promise<void> {
    const activity: AgentActivity = {
      id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      agentId: this.agentId,
      agentType: this.agentType,
      action,
      status: details.success ? 'success' : 'failed',
      details,
      timestamp: new Date(),
      error: details.error || null
    };

    // Store activity in database
    try {
      const { logAgentActivity } = await import('@/lib/database');
      await logAgentActivity(activity);
    } catch (error) {
      console.error('Failed to log agent activity:', error);
    }
  }

  protected generateRandomDelay(min: number = 1000, max: number = 5000): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  protected async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected sanitizeContent(content: string): string {
    // Remove any potentially harmful content
    return content
      .replace(/[<>]/g, '') // Remove HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: links
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  }

  protected generateRealisticTimestamp(): Date {
    // Generate a realistic timestamp within the last 30 days
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
    const randomTime = new Date(thirtyDaysAgo.getTime() + Math.random() * (now.getTime() - thirtyDaysAgo.getTime()));
    return randomTime;
  }
}
