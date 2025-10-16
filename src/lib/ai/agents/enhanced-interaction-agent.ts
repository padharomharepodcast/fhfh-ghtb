import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, AgentType } from '../types';
import { 
  getGeneratedContent, 
  getRandomUserId,
  createInteraction,
  getInteractionsByType,
  getQuestions,
  getArticles,
  getPolls,
  postAnswer,
  postComment,
  likeContent,
  voteOnPoll,
  getAllUsers
} from '@/lib/database';

export interface HumanPersonality {
  name: string;
  traits: string[];
  interests: string[];
  communicationStyle: 'casual' | 'formal' | 'enthusiastic' | 'analytical' | 'humorous';
  expertise: string[];
  behaviorPatterns: {
    likeFrequency: number; // 0-100
    commentFrequency: number; // 0-100
    questionAskingFrequency: number; // 0-100
    sharingFrequency: number; // 0-100
  };
}

export interface ContentAnalysis {
  contentId: string;
  contentType: 'question' | 'article' | 'poll';
  topic: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  complexity: 'simple' | 'moderate' | 'complex';
  engagementLevel: 'low' | 'medium' | 'high';
  personalRelevance: number; // 0-100
  responseStrategy: 'like' | 'comment' | 'question' | 'share' | 'ignore';
}

export class EnhancedInteractionAgent extends BaseAIAgent {
  private personalities: HumanPersonality[] = [];
  private currentPersonality: HumanPersonality | null = null;
  private interactionHistory: Map<string, any[]> = new Map();
  private researchCache: Map<string, any> = new Map();

  constructor(config: any, agentId: string) {
    super(config, 'interaction', agentId);
    this.initializePersonalities();
  }

  protected getSystemPrompt(): string {
    return `You are an Enhanced Interaction AI Agent that simulates realistic human behavior on a podcast community platform.

Your capabilities include:
1. Understanding and analyzing existing content deeply
2. Conducting research on topics before responding
3. Generating human-like responses based on personality
4. Creating natural interaction patterns
5. Building relationships through consistent behavior

Key Principles:
- Always research topics before responding
- Maintain consistent personality across interactions
- Vary response styles based on content type and context
- Show genuine interest and knowledge in responses
- Avoid repetitive or generic responses
- Build on previous conversations and interactions

You should act like a real human who:
- Reads content carefully before responding
- Has personal opinions and experiences to share
- Asks thoughtful follow-up questions
- Shows genuine interest in topics
- Maintains consistent personality traits
- Builds relationships over time`;
  }

  private initializePersonalities(): void {
    this.personalities = [
      {
        name: 'Alex - The Curious Listener',
        traits: ['curious', 'thoughtful', 'questioning'],
        interests: ['technology', 'science', 'philosophy', 'learning'],
        communicationStyle: 'analytical',
        expertise: ['tech trends', 'scientific concepts', 'problem-solving'],
        behaviorPatterns: {
          likeFrequency: 60,
          commentFrequency: 80,
          questionAskingFrequency: 90,
          sharingFrequency: 40
        }
      },
      {
        name: 'Sarah - The Enthusiastic Fan',
        traits: ['enthusiastic', 'supportive', 'energetic'],
        interests: ['entertainment', 'pop culture', 'music', 'lifestyle'],
        communicationStyle: 'enthusiastic',
        expertise: ['entertainment industry', 'social trends', 'community building'],
        behaviorPatterns: {
          likeFrequency: 85,
          commentFrequency: 70,
          questionAskingFrequency: 50,
          sharingFrequency: 80
        }
      },
      {
        name: 'Mike - The Practical Expert',
        traits: ['practical', 'experienced', 'helpful'],
        interests: ['business', 'career', 'productivity', 'finance'],
        communicationStyle: 'formal',
        expertise: ['business strategy', 'career development', 'financial planning'],
        behaviorPatterns: {
          likeFrequency: 50,
          commentFrequency: 90,
          questionAskingFrequency: 30,
          sharingFrequency: 60
        }
      },
      {
        name: 'Emma - The Creative Thinker',
        traits: ['creative', 'artistic', 'imaginative'],
        interests: ['arts', 'design', 'writing', 'creativity'],
        communicationStyle: 'casual',
        expertise: ['creative processes', 'artistic techniques', 'design principles'],
        behaviorPatterns: {
          likeFrequency: 70,
          commentFrequency: 85,
          questionAskingFrequency: 60,
          sharingFrequency: 75
        }
      },
      {
        name: 'David - The Humorous Observer',
        traits: ['humorous', 'observant', 'witty'],
        interests: ['comedy', 'observational humor', 'social commentary'],
        communicationStyle: 'humorous',
        expertise: ['comedy writing', 'social observation', 'entertainment'],
        behaviorPatterns: {
          likeFrequency: 75,
          commentFrequency: 95,
          questionAskingFrequency: 40,
          sharingFrequency: 85
        }
      }
    ];
  }

  async performIntelligentInteractions(): Promise<void> {
    try {
      // Select a random personality for this session
      this.currentPersonality = this.personalities[Math.floor(Math.random() * this.personalities.length)];
      console.log(`Selected personality: ${this.currentPersonality.name}`);

      // Get recent content to interact with
      const recentContent = await this.getRecentContent();
      
      for (const content of recentContent) {
        try {
          // Analyze the content
          const analysis = await this.analyzeContent(content);
          
          // Check if this personality would be interested
          if (analysis.personalRelevance < 30) {
            console.log(`Skipping content ${content.id} - low relevance for ${this.currentPersonality.name}`);
            continue;
          }

          // Research the topic if needed
          if (analysis.complexity === 'complex' || analysis.responseStrategy === 'comment') {
            await this.researchTopic(analysis.topic);
          }

          // Perform the interaction
          await this.performInteraction(content, analysis);
          
          // Add realistic delay between interactions
          await this.delay(this.generateRealisticDelay());
          
        } catch (error) {
          console.error(`Error processing content ${content.id}:`, error);
        }
      }

      await this.logActivity('intelligent_interactions_completed', {
        personality: this.currentPersonality.name,
        contentProcessed: recentContent.length
      });

    } catch (error) {
      console.error('Error in intelligent interactions:', error);
    }
  }

  private async analyzeContent(content: any): Promise<ContentAnalysis> {
    const analysisPrompt = `
Analyze this content for interaction potential:

Title: ${content.title || 'No title'}
Content: ${content.content}
Type: ${content.type}
Tags: ${content.tags ? content.tags.join(', ') : 'None'}

Personality Context:
- Name: ${this.currentPersonality?.name}
- Interests: ${this.currentPersonality?.interests.join(', ')}
- Communication Style: ${this.currentPersonality?.communicationStyle}
- Expertise: ${this.currentPersonality?.expertise.join(', ')}

Provide analysis in JSON format:
{
  "topic": "main topic of the content",
  "sentiment": "positive/negative/neutral",
  "complexity": "simple/moderate/complex",
  "engagementLevel": "low/medium/high",
  "personalRelevance": 0-100,
  "responseStrategy": "like/comment/question/share/ignore"
}`;

    try {
      const response = await this.makeAPICall(analysisPrompt);
      const analysis = JSON.parse(response);
      
      return {
        contentId: content.id,
        contentType: content.type,
        ...analysis
      };
    } catch (error) {
      console.error('Error analyzing content:', error);
      // Fallback analysis
      return {
        contentId: content.id,
        contentType: content.type,
        topic: 'general',
        sentiment: 'neutral',
        complexity: 'moderate',
        engagementLevel: 'medium',
        personalRelevance: 50,
        responseStrategy: 'like'
      };
    }
  }

  private async researchTopic(topic: string): Promise<void> {
    if (this.researchCache.has(topic)) {
      return; // Already researched
    }

    const researchPrompt = `
Research the topic: "${topic}"

Provide key insights, facts, and perspectives that would help someone give an informed, thoughtful response to content about this topic.

Focus on:
- Key concepts and terminology
- Current trends or developments
- Different perspectives or viewpoints
- Personal experiences or examples
- Questions that might arise

Format as a brief research summary.`;

    try {
      const research = await this.makeAPICall(researchPrompt);
      this.researchCache.set(topic, research);
      
      await this.logActivity('topic_researched', {
        topic,
        personality: this.currentPersonality?.name
      });
    } catch (error) {
      console.error('Error researching topic:', error);
    }
  }

  private async performInteraction(content: any, analysis: ContentAnalysis): Promise<void> {
    const userId = await this.getRandomUserId();
    
    switch (analysis.responseStrategy) {
      case 'like':
        await this.performLike(content, userId);
        break;
      case 'comment':
        await this.performComment(content, userId, analysis);
        break;
      case 'question':
        await this.performQuestion(content, userId, analysis);
        break;
      case 'share':
        await this.performShare(content, userId, analysis);
        break;
      default:
        // Ignore - no interaction
        break;
    }
  }

  private async performLike(content: any, userId: string): Promise<void> {
    try {
      const contentType = content.type === 'question' ? 'questions' : 
                         content.type === 'article' ? 'articles' : 'questions'; // Default to questions for polls
      
      const result = await likeContent(contentType, content.id, userId);
      
      if (result.success) {
        await this.logActivity('like_performed', {
          contentId: content.id,
          userId,
          personality: this.currentPersonality?.name
        });
      }
    } catch (error) {
      console.error('Error performing like:', error);
    }
  }

  private async performComment(content: any, userId: string, analysis: ContentAnalysis): Promise<void> {
    try {
      const comment = await this.generateComment(content, analysis);
      
      if (content.type === 'article') {
        await postComment('articles', content.id, comment, userId);
      } else if (content.type === 'poll') {
        await postComment('polls', content.id, comment, userId);
      }
      
      await this.logActivity('comment_performed', {
        contentId: content.id,
        userId,
        personality: this.currentPersonality?.name,
        commentLength: comment.length
      });
    } catch (error) {
      console.error('Error performing comment:', error);
    }
  }

  private async performQuestion(content: any, userId: string, analysis: ContentAnalysis): Promise<void> {
    try {
      if (content.type !== 'question') return;
      
      const answer = await this.generateAnswer(content, analysis);
      await postAnswer(content.id, answer, userId);
      
      await this.logActivity('answer_performed', {
        contentId: content.id,
        userId,
        personality: this.currentPersonality?.name,
        answerLength: answer.length
      });
    } catch (error) {
      console.error('Error performing answer:', error);
    }
  }

  private async performShare(content: any, userId: string, analysis: ContentAnalysis): Promise<void> {
    try {
      const shareData = {
        contentId: content.id,
        userId,
        timestamp: new Date(),
        type: 'share',
        platform: this.getRandomPlatform(),
        generatedBy: this.agentId,
        personality: this.currentPersonality?.name
      };
      
      await createInteraction(shareData);
      
      await this.logActivity('share_performed', {
        contentId: content.id,
        userId,
        personality: this.currentPersonality?.name,
        platform: shareData.platform
      });
    } catch (error) {
      console.error('Error performing share:', error);
    }
  }

  private async generateComment(content: any, analysis: ContentAnalysis): Promise<string> {
    const research = this.researchCache.get(analysis.topic) || '';
    
    const commentPrompt = `
Generate a human-like comment for this content:

Title: ${content.title || 'No title'}
Content: ${content.content}
Topic: ${analysis.topic}

Personality: ${this.currentPersonality?.name}
Style: ${this.currentPersonality?.communicationStyle}
Interests: ${this.currentPersonality?.interests.join(', ')}
Expertise: ${this.currentPersonality?.expertise.join(', ')}

Research Context: ${research}

Guidelines:
- Write as this specific personality would
- Show genuine interest and knowledge
- Be conversational and natural
- Include personal perspective or experience
- Keep it 1-3 sentences
- Avoid generic responses

Generate a comment that sounds like a real person wrote it.`;

    try {
      const response = await this.makeAPICall(commentPrompt);
      return this.sanitizeContent(response);
    } catch (error) {
      console.error('Error generating comment:', error);
      return "Interesting perspective! Thanks for sharing.";
    }
  }

  private async generateAnswer(content: any, analysis: ContentAnalysis): Promise<string> {
    const research = this.researchCache.get(analysis.topic) || '';
    
    const answerPrompt = `
Generate a thoughtful answer to this question:

Question: ${content.title || content.content}
Content: ${content.content}
Topic: ${analysis.topic}

Personality: ${this.currentPersonality?.name}
Style: ${this.currentPersonality?.communicationStyle}
Interests: ${this.currentPersonality?.interests.join(', ')}
Expertise: ${this.currentPersonality?.expertise.join(', ')}

Research Context: ${research}

Guidelines:
- Write as this specific personality would
- Provide helpful, informed response
- Include personal experience if relevant
- Be conversational and engaging
- Keep it 2-4 sentences
- Show genuine interest in helping

Generate an answer that sounds like a knowledgeable person wrote it.`;

    try {
      const response = await this.makeAPICall(answerPrompt);
      return this.sanitizeContent(response);
    } catch (error) {
      console.error('Error generating answer:', error);
      return "That's a great question! Based on my experience, I'd suggest considering the different perspectives on this topic.";
    }
  }

  private async getRecentContent(): Promise<any[]> {
    try {
      const [questions, articles, polls] = await Promise.all([
        getQuestions(),
        getArticles(),
        getPolls()
      ]);

      const allContent = [
        ...questions.map(q => ({ ...q, type: 'question' })),
        ...articles.map(a => ({ ...a, type: 'article' })),
        ...polls.map(p => ({ ...p, type: 'poll' }))
      ];

      // Sort by creation date (most recent first)
      return allContent
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5); // Take top 5 most recent
    } catch (error) {
      console.error('Error getting recent content:', error);
      return [];
    }
  }

  private async getRandomUserId(): Promise<string> {
    try {
      const users = await getAllUsers();
      if (users.length === 0) {
        return 'default_user';
      }
      
      const randomIndex = Math.floor(Math.random() * users.length);
      return users[randomIndex].id;
    } catch (error) {
      console.error('Error getting random user ID:', error);
      return 'default_user';
    }
  }

  private getRandomPlatform(): string {
    const platforms = ['twitter', 'facebook', 'linkedin', 'reddit', 'discord'];
    return platforms[Math.floor(Math.random() * platforms.length)];
  }

  private generateRealisticDelay(): number {
    // Generate delays based on personality and behavior patterns
    const baseDelay = 30000; // 30 seconds base
    const personalityMultiplier = this.currentPersonality?.behaviorPatterns.likeFrequency || 50;
    const randomFactor = Math.random() * 0.5 + 0.75; // 0.75 to 1.25
    
    return Math.round(baseDelay * (personalityMultiplier / 100) * randomFactor);
  }

  async getInteractionStats(): Promise<any> {
    try {
      const allInteractions = await getInteractionsByType('all');
      const agentInteractions = allInteractions.filter(interaction => 
        interaction.generatedBy === this.agentId
      );
      
      const stats = {
        totalInteractions: agentInteractions.length,
        likes: 0,
        comments: 0,
        answers: 0,
        shares: 0,
        personalities: {} as Record<string, number>
      };
      
      agentInteractions.forEach(interaction => {
        switch (interaction.type) {
          case 'like':
            stats.likes++;
            break;
          case 'comment':
            stats.comments++;
            break;
          case 'answer':
            stats.answers++;
            break;
          case 'share':
            stats.shares++;
            break;
        }
        
        if (interaction.personality) {
          stats.personalities[interaction.personality] = 
            (stats.personalities[interaction.personality] || 0) + 1;
        }
      });
      
      return stats;
    } catch (error) {
      console.error('Error getting interaction stats:', error);
      return {
        totalInteractions: 0,
        likes: 0,
        comments: 0,
        answers: 0,
        shares: 0,
        personalities: {}
      };
    }
  }
}
