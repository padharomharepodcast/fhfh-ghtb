// Smart Content Generator that integrates intent recognition and vocabulary enhancement
import { SmartIntentRecognizer, IntentMatch } from './smart-intent-recognizer';
import { VocabularyEnhancer, TextEnhancement } from './vocabulary-enhancer';
import { BaseAIAgent } from './base-agent';
import { AIProviderConfig } from './types';

export interface SmartContentRequest {
  userInput: string;
  contentType?: string;
  targetAudience?: string;
  tone?: string;
  length?: string;
  enhanceVocabulary?: boolean;
  useIntentRecognition?: boolean;
}

export interface SmartContentResponse {
  content: any;
  intent: IntentMatch | null;
  topics: string[];
  vocabularyEnhancement: TextEnhancement | null;
  metadata: {
    processingTime: number;
    confidence: number;
    suggestions: string[];
    language: string;
  };
}

export class SmartContentGenerator extends BaseAIAgent {
  private intentRecognizer: SmartIntentRecognizer;
  private vocabularyEnhancer: VocabularyEnhancer;

  constructor(config: AIProviderConfig, agentId: string) {
    super(config, agentId);
    this.intentRecognizer = new SmartIntentRecognizer();
    this.vocabularyEnhancer = new VocabularyEnhancer();
  }

  /**
   * Generate smart content with intent recognition and vocabulary enhancement
   */
  public async generateSmartContent(request: SmartContentRequest): Promise<SmartContentResponse> {
    const startTime = Date.now();
    
    try {
      // Step 1: Intent Recognition
      const intent = request.useIntentRecognition !== false 
        ? this.intentRecognizer.recognizeIntent(request.userInput)
        : null;

      // Step 2: Topic Extraction
      const topics = this.intentRecognizer.extractTopics(request.userInput);

      // Step 3: Determine Content Type
      const contentType = request.contentType || 
        this.intentRecognizer.determineContentType(request.userInput);

      // Step 4: Check if it's a content generation request
      const isContentRequest = this.intentRecognizer.isContentGenerationRequest(request.userInput);

      let content: any = null;
      let vocabularyEnhancement: TextEnhancement | null = null;

      if (isContentRequest) {
        // Step 5: Generate AI Content
        content = await this.generateAIContent(request, contentType, topics);

        // Step 6: Vocabulary Enhancement (if requested)
        if (request.enhanceVocabulary !== false && content) {
          vocabularyEnhancement = await this.enhanceContentVocabulary(content);
        }
      } else if (intent) {
        // Step 5: Handle Intent-based Response
        content = await this.handleIntentResponse(intent, topics);
      } else {
        // Step 5: Default Response
        content = await this.generateDefaultResponse(request.userInput, topics);
      }

      const processingTime = Date.now() - startTime;

      return {
        content: content,
        intent: intent,
        topics: topics,
        vocabularyEnhancement: vocabularyEnhancement,
        metadata: {
          processingTime: processingTime,
          confidence: intent?.confidence || 0.5,
          suggestions: this.generateSuggestions(topics, contentType),
          language: this.detectLanguage(request.userInput)
        }
      };

    } catch (error) {
      console.error('Smart content generation error:', error);
      throw error;
    }
  }

  /**
   * Generate AI-powered content
   */
  private async generateAIContent(
    request: SmartContentRequest, 
    contentType: string, 
    topics: string[]
  ): Promise<any> {
    const enhancedPrompt = this.buildEnhancedPrompt(request, topics);
    
    try {
      const response = await this.makeAPICall(enhancedPrompt, {
        maxTokens: this.getMaxTokens(request.length),
        temperature: this.getTemperature(request.tone)
      });

      return this.parseAIResponse(response, contentType);
    } catch (error) {
      console.error('AI content generation failed:', error);
      throw error;
    }
  }

  /**
   * Handle intent-based responses
   */
  private async handleIntentResponse(intent: IntentMatch, topics: string[]): Promise<any> {
    let response = intent.response;

    // Add topic-specific context
    if (topics.length > 0) {
      response = this.intentRecognizer.generateContextualResponse(intent, topics);
    }

    return {
      type: 'intent_response',
      content: response,
      intent: intent.tag,
      confidence: intent.confidence,
      topics: topics
    };
  }

  /**
   * Generate default response when no intent is recognized
   */
  private async generateDefaultResponse(userInput: string, topics: string[]): Promise<any> {
    const topicContext = topics.length > 0 
      ? ` I notice you're interested in: ${topics.join(', ')}.`
      : '';

    return {
      type: 'default_response',
      content: `I understand you're asking about "${userInput}".${topicContext} I can help you with content generation, answer questions, or provide information about podcasting and related topics. What would you like me to help you with?`,
      topics: topics,
      suggestions: [
        'Generate an article about podcasting',
        'Create a poll for the community',
        'Ask a question about podcasting',
        'Get help with content creation'
      ]
    };
  }

  /**
   * Enhance content vocabulary
   */
  private async enhanceContentVocabulary(content: any): Promise<TextEnhancement> {
    let textToEnhance = '';

    if (typeof content === 'string') {
      textToEnhance = content;
    } else if (content.content) {
      textToEnhance = content.content;
    } else if (content.title) {
      textToEnhance = content.title;
    }

    if (textToEnhance) {
      return this.vocabularyEnhancer.enhanceText(textToEnhance);
    }

    return {
      originalText: '',
      enhancedText: '',
      improvements: [],
      vocabularyScore: 0,
      readabilityScore: 0
    };
  }

  /**
   * Build enhanced prompt with context
   */
  private buildEnhancedPrompt(request: SmartContentRequest, topics: string[]): string {
    const topicContext = topics.length > 0 
      ? `\n\nContext: The user is interested in these topics: ${topics.join(', ')}.`
      : '';

    const audienceContext = request.targetAudience 
      ? `\n\nTarget Audience: ${request.targetAudience}.`
      : '';

    const toneContext = request.tone 
      ? `\n\nTone: ${request.tone}.`
      : '';

    return `Generate a comprehensive ${request.contentType || 'article'} about: "${request.userInput}"${topicContext}${audienceContext}${toneContext}

Please provide:
1. A compelling title
2. Well-structured content with clear sections
3. Engaging and informative writing
4. Relevant examples and insights
5. Actionable advice or takeaways

Make sure the content is:
- Original and valuable
- Well-organized and easy to read
- Engaging for the target audience
- Optimized for the podcast community`;
  }

  /**
   * Parse AI response based on content type
   */
  private parseAIResponse(response: string, contentType: string): any {
    try {
      // Try to parse as JSON first
      const parsed = JSON.parse(response);
      return {
        type: contentType,
        ...parsed
      };
    } catch {
      // If not JSON, treat as plain text
      return {
        type: contentType,
        content: response,
        title: this.extractTitle(response),
        metadata: {
          generatedBy: 'ai',
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  /**
   * Extract title from content
   */
  private extractTitle(content: string): string {
    const lines = content.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length > 10 && trimmed.length < 100) {
        return trimmed;
      }
    }
    return 'Generated Content';
  }

  /**
   * Generate suggestions based on topics and content type
   */
  private generateSuggestions(topics: string[], contentType: string): string[] {
    const suggestions: string[] = [];

    if (topics.includes('podcasting')) {
      suggestions.push('Learn more about podcast monetization');
      suggestions.push('Discover podcast hosting platforms');
      suggestions.push('Get tips for podcast promotion');
    }

    if (topics.includes('technology')) {
      suggestions.push('Explore podcasting software');
      suggestions.push('Learn about audio editing tools');
      suggestions.push('Discover podcast analytics');
    }

    if (contentType === 'article') {
      suggestions.push('Create a related poll');
      suggestions.push('Ask a question about this topic');
    }

    return suggestions.slice(0, 3);
  }

  /**
   * Detect language of input
   */
  private detectLanguage(text: string): string {
    const hindiWords = ['है', 'की', 'के', 'में', 'पर', 'से', 'को', 'का', 'हैं', 'था', 'थी', 'थे'];
    const hasHindi = hindiWords.some(word => text.includes(word));
    
    if (hasHindi) return 'hinglish';
    return 'english';
  }

  /**
   * Get max tokens based on length preference
   */
  private getMaxTokens(length?: string): number {
    switch (length) {
      case 'short': return 500;
      case 'medium': return 1000;
      case 'long': return 2000;
      default: return 1000;
    }
  }

  /**
   * Get temperature based on tone preference
   */
  private getTemperature(tone?: string): number {
    switch (tone) {
      case 'creative': return 0.9;
      case 'professional': return 0.3;
      case 'casual': return 0.7;
      case 'formal': return 0.2;
      default: return 0.7;
    }
  }

  protected getSystemPrompt(): string {
    return `You are an advanced AI content generation assistant specialized in creating high-quality content for podcast communities. You excel at:

1. Creating engaging articles, polls, and questions
2. Understanding podcasting terminology and concepts
3. Providing valuable insights and actionable advice
4. Writing in various tones and styles
5. Structuring content for maximum readability and engagement

Always provide original, well-researched, and valuable content that serves the podcast community.`;
  }
}
