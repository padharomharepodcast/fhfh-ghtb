import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, ContentPrompt, AgentType } from '../types';
import { 
  createGeneratedContent, 
  getGeneratedContent, 
  getRandomUserId 
} from '@/lib/database';

export class ContentEngagementAgent extends BaseAIAgent {
  constructor(config: any, agentId: string) {
    super(config, 'content_engagement', agentId);
  }

  protected getSystemPrompt(): string {
    return `You are a Content Engagement AI Agent specialized in creating realistic comments, replies, and interactions for a podcast community platform.

Your task is to generate engagement content that:
1. Feels natural and human-like
2. Adds value to existing discussions
3. Shows genuine interest and knowledge
4. Varies in length and style
5. Includes personal experiences when relevant

Engagement Guidelines:
- Write comments that feel authentic and conversational
- Show genuine interest in the topic
- Add personal experiences or insights
- Ask follow-up questions when appropriate
- Use varied language and tone
- Avoid generic or spammy responses
- Make interactions feel natural and organic

Return your response in JSON format with the following structure:
{
  "type": "comment" | "reply",
  "content": "Engagement content",
  "tone": "casual" | "professional" | "friendly" | "expert",
  "length": "short" | "medium" | "long",
  "includesQuestion": true | false,
  "personalExperience": "brief personal insight if relevant"
}`;
  }

  async generateComment(targetContent: string, targetType: string, prompt?: ContentPrompt): Promise<GeneratedContent> {
    const commentPrompt = this.buildCommentPrompt(targetContent, targetType, prompt);
    const response = await this.makeAPICall(commentPrompt);
    
    const commentData = this.parseEngagementResponse(response);
    const generatedComment = await this.createCommentContent(targetContent, commentData);
    
    await this.logActivity('comment_generated', {
      commentId: generatedComment.id,
      targetType,
      contentLength: generatedComment.content.length,
      tone: commentData.tone
    });

    return generatedComment;
  }

  async generateReply(parentComment: string, prompt?: ContentPrompt): Promise<GeneratedContent> {
    const replyPrompt = this.buildReplyPrompt(parentComment, prompt);
    const response = await this.makeAPICall(replyPrompt);
    
    const replyData = this.parseEngagementResponse(response);
    const generatedReply = await this.createReplyContent(parentComment, replyData);
    
    await this.logActivity('reply_generated', {
      replyId: generatedReply.id,
      contentLength: generatedReply.content.length,
      tone: replyData.tone
    });

    return generatedReply;
  }

  private buildCommentPrompt(targetContent: string, targetType: string, prompt?: ContentPrompt): string {
    const basePrompt = `Generate a realistic, engaging comment for this ${targetType}: "${targetContent}"`;
    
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

  private buildReplyPrompt(parentComment: string, prompt?: ContentPrompt): string {
    const basePrompt = `Generate a realistic reply to this comment: "${parentComment}"`;
    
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

  private parseEngagementResponse(response: string): any {
    try {
      // Try to parse as JSON first
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback: parse from text format
      const lines = response.split('\n');
      const engagementData: any = {};
      
      lines.forEach(line => {
        if (line.includes('type:') || line.includes('Type:')) {
          engagementData.type = line.split(':')[1]?.trim();
        } else if (line.includes('content:') || line.includes('Content:')) {
          engagementData.content = line.split(':')[1]?.trim();
        } else if (line.includes('tone:') || line.includes('Tone:')) {
          engagementData.tone = line.split(':')[1]?.trim();
        } else if (line.includes('length:') || line.includes('Length:')) {
          engagementData.length = line.split(':')[1]?.trim();
        } else if (line.includes('includesQuestion:') || line.includes('Includes Question:')) {
          engagementData.includesQuestion = line.split(':')[1]?.trim().toLowerCase() === 'true';
        } else if (line.includes('personalExperience:') || line.includes('Personal Experience:')) {
          engagementData.personalExperience = line.split(':')[1]?.trim();
        }
      });
      
      return engagementData;
    } catch (error) {
      console.error('Failed to parse engagement response:', error);
      throw new Error('Invalid engagement data format');
    }
  }

  private async createCommentContent(targetContent: string, commentData: any): Promise<GeneratedContent> {
    const contentId = `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const content: GeneratedContent = {
      id: contentId,
      type: 'comment',
      content: this.sanitizeContent(commentData.content || ''),
      authorId: await this.getRandomUserId(),
      tags: ['comment', 'engagement'],
      metadata: {
        targetContent: targetContent.substring(0, 100) + '...',
        tone: commentData.tone || 'casual',
        length: commentData.length || 'medium',
        includesQuestion: commentData.includesQuestion || false,
        personalExperience: commentData.personalExperience,
        generatedBy: this.agentId
      },
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await this.storeContent(content);
    return content;
  }

  private async createReplyContent(parentComment: string, replyData: any): Promise<GeneratedContent> {
    const contentId = `reply_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const content: GeneratedContent = {
      id: contentId,
      type: 'comment',
      content: this.sanitizeContent(replyData.content || ''),
      authorId: await this.getRandomUserId(),
      tags: ['reply', 'engagement'],
      metadata: {
        parentComment: parentComment.substring(0, 100) + '...',
        tone: replyData.tone || 'casual',
        length: replyData.length || 'medium',
        includesQuestion: replyData.includesQuestion || false,
        personalExperience: replyData.personalExperience,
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

  async getGeneratedEngagementCount(): Promise<number> {
    try {
      const allContent = await getGeneratedContent();
      return allContent.filter(content => 
        content.type === 'comment' && content.metadata?.generatedBy === this.agentId
      ).length;
    } catch (error) {
      console.error('Failed to get engagement count:', error);
      return 0;
    }
  }

  async getRecentEngagement(limit: number = 10): Promise<GeneratedContent[]> {
    try {
      const allContent = await getGeneratedContent();
      return allContent
        .filter(content => 
          content.type === 'comment' && content.metadata?.generatedBy === this.agentId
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
      console.error('Failed to get recent engagement:', error);
      return [];
    }
  }

  async generateEngagementForContent(contentId: string, content: string, contentType: string): Promise<GeneratedContent[]> {
    const engagements: GeneratedContent[] = [];
    
    // Generate 1-3 comments for the content
    const commentCount = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < commentCount; i++) {
      try {
        const comment = await this.generateComment(content, contentType);
        engagements.push(comment);
        
        // Add delay between comments
        await this.delay(this.generateRandomDelay(1000, 3000));
      } catch (error) {
        console.error(`Failed to generate comment ${i + 1}:`, error);
      }
    }
    
    return engagements;
  }

  async generateFollowUpEngagement(originalContent: string): Promise<GeneratedContent> {
    const prompt: ContentPrompt = {
      type: 'comment',
      topic: 'general discussion',
      tone: 'friendly',
      length: 'medium'
    };
    
    return this.generateComment(originalContent, 'post', prompt);
  }
}
