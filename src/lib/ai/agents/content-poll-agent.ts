import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, ContentPrompt, AgentType, SEOData } from '../types';
import { 
  createGeneratedContent, 
  getGeneratedContent, 
  getRandomUserId 
} from '@/lib/database';

export class ContentPollAgent extends BaseAIAgent {
  constructor(config: any, agentId: string) {
    super(config, 'content_poll', agentId);
  }

  protected getSystemPrompt(): string {
    return `You are a Content Poll AI Agent specialized in creating engaging, interactive polls for a podcast community platform.

Your task is to generate polls that are:
1. Relevant to podcasting, technology, and community interests
2. Engaging and discussion-worthy
3. Balanced with fair options
4. Natural and human-like in language
5. Varied in complexity and style

Poll Guidelines:
- Create questions that spark discussion
- Provide 2-4 balanced options
- Use clear, concise language
- Make options mutually exclusive
- Include "Other" option when appropriate
- Avoid leading or biased questions
- Make polls relevant to current trends

Return your response in JSON format with the following structure:
{
  "question": "Poll question text",
  "options": [
    "Option 1",
    "Option 2",
    "Option 3",
    "Option 4"
  ],
  "tags": ["relevant", "tags"],
  "category": "equipment" | "marketing" | "content" | "technical" | "community",
  "description": "Brief description of the poll context",
  "seo": {
    "title": "Advanced SEO-optimized title",
    "description": "Compelling meta description with CTA",
    "keywords": ["primary", "secondary", "long-tail", "semantic", "keywords"],
    "longTailKeywords": ["specific long-tail phrases"],
    "semanticKeywords": ["related semantic terms"],
    "canonicalUrl": "canonical-url",
    "schemaMarkup": {
      "@context": "https://schema.org",
      "@type": "Poll",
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
      "og:type": "poll",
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

  async generatePoll(prompt?: ContentPrompt): Promise<GeneratedContent> {
    const pollPrompt = this.buildPollPrompt(prompt);
    const response = await this.makeAPICall(pollPrompt);
    
    const pollData = this.parsePollResponse(response);
    const generatedPoll = await this.createPollContent(pollData);
    
    await this.logActivity('poll_generated', {
      pollId: generatedPoll.id,
      question: generatedPoll.title,
      optionsCount: pollData.options.length,
      tags: generatedPoll.tags
    });

    return generatedPoll;
  }

  private buildPollPrompt(prompt?: ContentPrompt): string {
    const basePrompt = `Generate an engaging poll question for a podcast community platform.`;
    
    if (prompt) {
      let specificPrompt = basePrompt;
      
      if (prompt.topic) {
        specificPrompt += ` Focus on the topic: ${prompt.topic}.`;
      }
      
      if (prompt.targetAudience) {
        specificPrompt += ` Target audience: ${prompt.targetAudience}.`;
      }
      
      if (prompt.keywords && prompt.keywords.length > 0) {
        specificPrompt += ` Include these keywords naturally: ${prompt.keywords.join(', ')}.`;
      }
      
      return specificPrompt;
    }
    
    // Generate random topic if none provided
    const topics = [
      'podcast equipment preferences',
      'podcast hosting platform choices',
      'podcast content format preferences',
      'podcast monetization methods',
      'podcast marketing strategies',
      'podcast listening habits',
      'podcast production techniques',
      'podcast community engagement',
      'podcast technology trends',
      'podcast industry insights'
    ];
    
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    return `${basePrompt} Focus on: ${randomTopic}.`;
  }

  private parsePollResponse(response: string): any {
    try {
      // Try to parse as JSON first
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback: parse from text format
      const lines = response.split('\n');
      const pollData: any = {
        options: []
      };
      
      lines.forEach(line => {
        if (line.includes('question:') || line.includes('Question:')) {
          pollData.question = line.split(':')[1]?.trim();
        } else if (line.includes('options:') || line.includes('Options:')) {
          // Handle multi-line options
          const optionsStart = lines.indexOf(line);
          for (let i = optionsStart + 1; i < lines.length; i++) {
            const optionLine = lines[i].trim();
            if (optionLine && !optionLine.includes(':')) {
              pollData.options.push(optionLine.replace(/^[-*]\s*/, ''));
            } else if (optionLine.includes(':')) {
              break;
            }
          }
        } else if (line.includes('tags:') || line.includes('Tags:')) {
          const tagsStr = line.split(':')[1]?.trim();
          pollData.tags = tagsStr ? tagsStr.split(',').map((t: string) => t.trim()) : [];
        } else if (line.includes('category:') || line.includes('Category:')) {
          pollData.category = line.split(':')[1]?.trim();
        } else if (line.includes('description:') || line.includes('Description:')) {
          pollData.description = line.split(':')[1]?.trim();
        }
      });
      
      return pollData;
    } catch (error) {
      console.error('Failed to parse poll response:', error);
      throw new Error('Invalid poll data format');
    }
  }

  private async createPollContent(pollData: any): Promise<GeneratedContent> {
    const contentId = `poll_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Ensure we have at least 2 options
    const options = pollData.options && pollData.options.length >= 2 
      ? pollData.options 
      : ['Option A', 'Option B'];
    
    const seoData: SEOData = {
      title: this.sanitizeContent(pollData.seo?.title || pollData.question || 'SEO Title'),
      description: this.sanitizeContent(pollData.seo?.description || pollData.description || 'SEO Description'),
      keywords: pollData.seo?.keywords || pollData.tags || ['podcast', 'poll', 'community'],
      longTailKeywords: pollData.seo?.longTailKeywords || [],
      semanticKeywords: pollData.seo?.semanticKeywords || [],
      canonicalUrl: pollData.seo?.canonicalUrl || '',
      schemaMarkup: pollData.seo?.schemaMarkup || {},
      metaTags: pollData.seo?.metaTags || {},
      structuredData: pollData.seo?.structuredData || {},
      longFormSEO: pollData.seo?.longFormSEO || '',
      optimizationSuggestions: pollData.seo?.optimizationSuggestions || []
    };

    const content: GeneratedContent = {
      id: contentId,
      type: 'poll',
      title: this.sanitizeContent(pollData.question || 'Podcast Community Poll'),
      content: this.sanitizeContent(pollData.description || ''),
      authorId: await this.getRandomUserId(),
      tags: pollData.tags || ['podcast', 'poll', 'community'],
      metadata: {
        pollOptions: options,
        category: pollData.category || 'community',
        totalVotes: 0,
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

  async getGeneratedPollsCount(): Promise<number> {
    try {
      const allContent = await getGeneratedContent();
      return allContent.filter(content => 
        content.type === 'poll' && content.metadata?.generatedBy === this.agentId
      ).length;
    } catch (error) {
      console.error('Failed to get polls count:', error);
      return 0;
    }
  }

  async getRecentPolls(limit: number = 10): Promise<GeneratedContent[]> {
    try {
      const allContent = await getGeneratedContent();
      return allContent
        .filter(content => 
          content.type === 'poll' && content.metadata?.generatedBy === this.agentId
        )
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
      console.error('Failed to get recent polls:', error);
      return [];
    }
  }

  async generateTrendingPoll(): Promise<GeneratedContent> {
    // Generate a poll based on current trends
    const trendingTopics = [
      'AI in podcasting',
      'Remote podcast recording',
      'Podcast monetization trends',
      'Social media for podcasters',
      'Podcast discovery methods',
      'Audio quality standards',
      'Podcast length preferences',
      'Guest booking strategies'
    ];
    
    const randomTopic = trendingTopics[Math.floor(Math.random() * trendingTopics.length)];
    
    const prompt: ContentPrompt = {
      type: 'poll',
      topic: randomTopic,
      tone: 'casual',
      targetAudience: 'podcast creators and listeners'
    };
    
    return this.generatePoll(prompt);
  }
}
