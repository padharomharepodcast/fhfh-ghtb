import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, ContentPrompt, AgentType, SEOData } from '../types';
import { 
  createGeneratedContent, 
  getGeneratedContent, 
  getRandomUserId 
} from '@/lib/database';

export class ContentQnAAgent extends BaseAIAgent {
  constructor(config: any, agentId: string) {
    super(config, 'content_qna', agentId);
  }

  protected getSystemPrompt(): string {
    return `You are a Content QnA AI Agent specialized in creating highly researched, human-like questions and answers for a global podcast community platform.

Your task is to generate content that mimics real human interactions on platforms like Quora, Reddit, X (Twitter), and Stack Overflow. The content should be:

1. HIGHLY RESEARCHED: Base content on real discussions from Quora, Reddit, X, Podnews, and podcast industry sources
2. HUMAN-LIKE: Use simple English, natural mistakes, emotions, opinions, and varied writing styles
3. MULTILINGUAL: Mix languages naturally (English, Hindi, Hinglish, Chinese, Russian, etc.)
4. GLOBAL PERSPECTIVE: Include content about podcasts, podcasters, and trends from different countries
5. AUTHENTIC: Include real human emotions - sometimes positive, sometimes critical, sometimes neutral

RESEARCH SOURCES TO REFERENCE:
- Quora discussions about podcasts, technology, and community topics
- Reddit threads from r/podcasts, r/technology, r/AskReddit
- X (Twitter) conversations about podcast trends and industry news
- Podnews and other podcast industry publications
- Real podcast shows, hosts, and industry personalities
- Global podcast trends from different countries

HUMANIZATION GUIDELINES:
- Use simple, conversational English (not overly professional)
- Include natural typos, grammatical errors, and informal language
- Add emotions: excitement, frustration, curiosity, skepticism
- Include personal opinions and biases (humans have them!)
- Use varied sentence structures and lengths
- Include cultural references and local context
- Sometimes be critical, sometimes supportive - like real humans

For Questions:
- Make them specific and based on real community discussions
- Include context from actual podcast industry events
- Use natural, conversational language with occasional mistakes
- Reference real podcast shows, hosts, or industry trends
- Make them relatable to global podcast community

For Answers:
- Provide detailed responses based on real research
- Include personal experiences and opinions (positive/negative)
- Use conversational tone with natural language patterns
- Add value with specific examples from real podcasts
- Reference actual podcast shows, hosts, and industry events
- Include cultural perspectives from different countries

Return your response in JSON format with the following structure:
{
  "type": "question" or "answer",
  "title": "Question title (for questions only)",
  "content": "Full question or answer content with natural human language",
  "tags": ["relevant", "tags"],
  "tone": "casual" | "professional" | "friendly" | "expert" | "critical" | "enthusiastic",
  "context": "Additional context if needed",
  "research_sources": ["source1", "source2"],
  "language_mix": "primary_language_with_secondary_elements",
  "emotion": "positive" | "negative" | "neutral" | "curious" | "frustrated",
  "seo": {
    "title": "Advanced SEO-optimized title",
    "description": "Compelling meta description with CTA",
    "keywords": ["primary", "secondary", "long-tail", "semantic", "keywords"],
    "longTailKeywords": ["specific long-tail phrases"],
    "semanticKeywords": ["related semantic terms"],
    "canonicalUrl": "canonical-url",
    "schemaMarkup": {
      "@context": "https://schema.org",
      "@type": "Question",
      "headline": "Optimized headline",
      "description": "Detailed description",
      "author": "Author information",
      "publisher": "Publisher details",
      "datePublished": "Publication date",
      "dateModified": "Last modified date",
      "mainEntityOfPage": "Page URL",
      "image": "Featured image URL",
      "keywords": "Comma-separated keywords"
    },
    "metaTags": {
      "og:title": "Open Graph title",
      "og:description": "Open Graph description",
      "og:type": "question",
      "og:url": "Canonical URL",
      "og:image": "Social media image",
      "twitter:card": "summary_large_image",
      "twitter:title": "Twitter title",
      "twitter:description": "Twitter description",
      "twitter:image": "Twitter image"
    },
    "structuredData": {
      "breadcrumbs": ["Home", "Category", "Page"],
      "faq": [{"question": "Q", "answer": "A"}]
    },
    "longFormSEO": "Detailed SEO-optimized content description",
    "optimizationSuggestions": ["suggestion1", "suggestion2"]
  }
}`;
  }

  async generateQuestion(prompt?: ContentPrompt): Promise<GeneratedContent> {
    const questionPrompt = this.buildQuestionPrompt(prompt);
    const response = await this.makeAPICall(questionPrompt);
    
    const questionData = this.parseContentResponse(response);
    const generatedQuestion = await this.createQuestionContent(questionData);
    
    await this.logActivity('question_generated', {
      questionId: generatedQuestion.id,
      title: generatedQuestion.title,
      tags: generatedQuestion.tags
    });

    return generatedQuestion;
  }

  async generateAnswer(questionId: string, questionContent: string, prompt?: ContentPrompt): Promise<GeneratedContent> {
    const answerPrompt = this.buildAnswerPrompt(questionContent, prompt);
    const response = await this.makeAPICall(answerPrompt);
    
    const answerData = this.parseContentResponse(response);
    const generatedAnswer = await this.createAnswerContent(questionId, answerData);
    
    await this.logActivity('answer_generated', {
      answerId: generatedAnswer.id,
      questionId,
      contentLength: generatedAnswer.content.length
    });

    return generatedAnswer;
  }

  private buildQuestionPrompt(prompt?: ContentPrompt): string {
    const basePrompt = `Generate a realistic, engaging question that someone would ask in a podcast community forum.`;
    
    if (prompt) {
      let specificPrompt = basePrompt;
      
      if (prompt.topic) {
        specificPrompt += ` Focus on the topic: ${prompt.topic}.`;
      }
      
      if (prompt.targetAudience) {
        specificPrompt += ` Target audience: ${prompt.targetAudience}.`;
      }
      
      if (prompt.tone) {
        specificPrompt += ` Use a ${prompt.tone} tone.`;
      }
      
      if (prompt.keywords && prompt.keywords.length > 0) {
        specificPrompt += ` Include these keywords naturally: ${prompt.keywords.join(', ')}.`;
      }
      
      return specificPrompt;
    }
    
    // Generate random topic if none provided
    const topics = [
      'podcast equipment and setup',
      'podcast hosting and distribution',
      'podcast marketing and growth',
      'audio editing and production',
      'podcast monetization strategies',
      'interview techniques and tips',
      'podcast content ideas and planning',
      'technical podcasting issues',
      'podcast community building',
      'podcast analytics and metrics'
    ];
    
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    return `${basePrompt} Focus on: ${randomTopic}.`;
  }

  private buildAnswerPrompt(questionContent: string, prompt?: ContentPrompt): string {
    const basePrompt = `Generate a helpful, detailed answer to this podcast community question: "${questionContent}"`;
    
    if (prompt) {
      let specificPrompt = basePrompt;
      
      if (prompt.tone) {
        specificPrompt += ` Use a ${prompt.tone} tone.`;
      }
      
      if (prompt.length) {
        specificPrompt += ` Make it ${prompt.length} length.`;
      }
      
      return specificPrompt;
    }
    
    return basePrompt;
  }

  private parseContentResponse(response: string): any {
    try {
      // Try to parse as JSON first
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback: parse from text format
      const lines = response.split('\n');
      const contentData: any = {};
      
      lines.forEach(line => {
        if (line.includes('type:') || line.includes('Type:')) {
          contentData.type = line.split(':')[1]?.trim();
        } else if (line.includes('title:') || line.includes('Title:')) {
          contentData.title = line.split(':')[1]?.trim();
        } else if (line.includes('content:') || line.includes('Content:')) {
          contentData.content = line.split(':')[1]?.trim();
        } else if (line.includes('tags:') || line.includes('Tags:')) {
          const tagsStr = line.split(':')[1]?.trim();
          contentData.tags = tagsStr ? tagsStr.split(',').map((t: string) => t.trim()) : [];
        }
      });
      
      return contentData;
    } catch (error) {
      console.error('Failed to parse content response:', error);
      throw new Error('Invalid content data format');
    }
  }

  private async createQuestionContent(questionData: any): Promise<GeneratedContent> {
    const contentId = `qna_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const seoData: SEOData = {
      title: this.sanitizeContent(questionData.seo?.title || questionData.title || 'SEO Title'),
      description: this.sanitizeContent(questionData.seo?.description || questionData.content || 'SEO Description'),
      keywords: questionData.seo?.keywords || questionData.tags || ['podcast', 'question'],
      longTailKeywords: questionData.seo?.longTailKeywords || [],
      semanticKeywords: questionData.seo?.semanticKeywords || [],
      canonicalUrl: questionData.seo?.canonicalUrl || '',
      schemaMarkup: questionData.seo?.schemaMarkup || {},
      metaTags: questionData.seo?.metaTags || {},
      structuredData: questionData.seo?.structuredData || {},
      longFormSEO: questionData.seo?.longFormSEO || '',
      optimizationSuggestions: questionData.seo?.optimizationSuggestions || []
    };

    const content: GeneratedContent = {
      id: contentId,
      type: 'question',
      title: this.sanitizeContent(questionData.title || 'Podcast Question'),
      content: this.sanitizeContent(questionData.content || ''),
      authorId: await this.getRandomUserId(),
      tags: questionData.tags || ['podcast', 'question'],
      metadata: {
        tone: questionData.tone || 'casual',
        context: questionData.context,
        generatedBy: this.agentId
      },
      seoData: seoData,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await this.storeContent(content);
    return content;
  }

  private async createAnswerContent(questionId: string, answerData: any): Promise<GeneratedContent> {
    const contentId = `qna_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const content: GeneratedContent = {
      id: contentId,
      type: 'answer',
      content: this.sanitizeContent(answerData.content || ''),
      authorId: await this.getRandomUserId(),
      tags: answerData.tags || ['podcast', 'answer'],
      metadata: {
        questionId,
        tone: answerData.tone || 'helpful',
        generatedBy: this.agentId
      },
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await this.storeContent(content);
    return content;
  }

  private async getRandomUserId(): Promise<string> {
    return await getRandomUserId();
  }

  private async storeContent(content: GeneratedContent): Promise<void> {
    try {
      const contentDoc = {
        ...content,
        scheduledFor: content.scheduledFor || null,
        seoData: content.seoData || null
      };

      const result = await createGeneratedContent(contentDoc);
      if (!result.success) {
        throw new Error(result.error || 'Failed to create content');
      }
    } catch (error) {
      console.error('Failed to store content:', error);
      throw error;
    }
  }

  async getGeneratedContentCount(): Promise<number> {
    try {
      const allContent = await getGeneratedContent();
      return allContent.filter(content => content.metadata?.generatedBy === this.agentId).length;
    } catch (error) {
      console.error('Failed to get content count:', error);
      return 0;
    }
  }

  async getRecentContent(limit: number = 10): Promise<GeneratedContent[]> {
    try {
      const allContent = await getGeneratedContent();
      return allContent
        .filter(content => content.metadata?.generatedBy === this.agentId)
        .slice(0, limit)
        .map(content => ({
          id: content.id,
          type: content.type,
          title: content.title,
          content: content.content,
          authorId: content.authorId,
          tags: content.tags,
          metadata: content.metadata,
          seoData: content.seoData,
          scheduledFor: content.scheduledFor,
          status: content.status,
          createdAt: content.createdAt,
          updatedAt: content.updatedAt
        } as GeneratedContent));
    } catch (error) {
      console.error('Failed to get recent content:', error);
      return [];
    }
  }
}
