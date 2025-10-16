/**
 * Content Orchestrator
 *
 * Manages all content generation, scheduling, and engagement
 * Coordinates between AI agents, behavior engine, and database
 */

import { HumanBehaviorEngine, UserPersonality } from './human-behavior-engine';
import { QualityControlSystem } from './quality-control';
import { ContentScheduler } from './scheduler';
import { supabaseAdmin } from '@/lib/supabase-admin';

export interface ContentItem {
  id: string;
  type: 'question' | 'article' | 'poll';
  title: string;
  content: string;
  tags: string[];
  authorId: string;
  createdAt: Date;
  metadata?: any;
}

export interface GenerationConfig {
  questionsPerDay: number;
  articlesPerDay: number;
  pollsPerDay: number;
  engagementRatio: number; // engagement per content ratio
  qualityThreshold: number; // 0-100
  diversityScore: number; // 0-100, how diverse content should be
}

export interface OrchestratorStats {
  todayGenerated: {
    questions: number;
    articles: number;
    polls: number;
  };
  todayEngagement: {
    likes: number;
    comments: number;
    answers: number;
    votes: number;
  };
  activeUsers: number;
  contentQuality: number;
  systemHealth: 'excellent' | 'good' | 'fair' | 'poor';
}

export class ContentOrchestrator {
  private static instance: ContentOrchestrator;
  private behaviorEngine: HumanBehaviorEngine;
  private qualityControl: QualityControlSystem;
  private scheduler: ContentScheduler;
  private isRunning: boolean = false;
  private stats: OrchestratorStats;
  private config: GenerationConfig;
  private dailyContentCount: Map<string, number> = new Map();
  private lastResetDate: string = '';

  private constructor() {
    this.behaviorEngine = HumanBehaviorEngine.getInstance();
    this.qualityControl = QualityControlSystem.getInstance();
    this.scheduler = ContentScheduler.getInstance();

    this.config = {
      questionsPerDay: 5,
      articlesPerDay: 3,
      pollsPerDay: 2,
      engagementRatio: 0.6, // 60% of content gets engagement
      qualityThreshold: 70,
      diversityScore: 80
    };

    this.stats = this.initializeStats();
  }

  static getInstance(): ContentOrchestrator {
    if (!ContentOrchestrator.instance) {
      ContentOrchestrator.instance = new ContentOrchestrator();
    }
    return ContentOrchestrator.instance;
  }

  private initializeStats(): OrchestratorStats {
    return {
      todayGenerated: {
        questions: 0,
        articles: 0,
        polls: 0
      },
      todayEngagement: {
        likes: 0,
        comments: 0,
        answers: 0,
        votes: 0
      },
      activeUsers: 0,
      contentQuality: 0,
      systemHealth: 'good'
    };
  }

  /**
   * Start the orchestrator
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('Orchestrator already running');
      return;
    }

    this.isRunning = true;
    console.log('Content Orchestrator started');

    // Start scheduler
    await this.scheduler.start();

    // Main orchestration loop
    this.runOrchestrationLoop();
  }

  /**
   * Stop the orchestrator
   */
  async stop(): Promise<void> {
    this.isRunning = false;
    await this.scheduler.stop();
    console.log('Content Orchestrator stopped');
  }

  /**
   * Main orchestration loop
   */
  private async runOrchestrationLoop(): Promise<void> {
    while (this.isRunning) {
      try {
        this.resetDailyStatsIfNeeded();

        // Check if we should generate content
        await this.checkAndGenerateContent();

        // Process engagement on existing content
        await this.processEngagement();

        // Update system stats
        await this.updateSystemStats();

        // Wait before next iteration (5 minutes)
        await this.delay(5 * 60 * 1000);

      } catch (error) {
        console.error('Error in orchestration loop:', error);
        await this.delay(60 * 1000); // Wait 1 minute on error
      }
    }
  }

  /**
   * Check and generate content based on daily limits
   */
  private async checkAndGenerateContent(): Promise<void> {
    const currentHour = new Date().getHours();

    // Only generate during active hours (6 AM - 11 PM)
    if (currentHour < 6 || currentHour >= 23) {
      return;
    }

    // Check questions
    if (this.stats.todayGenerated.questions < this.config.questionsPerDay) {
      if (this.shouldGenerateNow('question')) {
        await this.generateContent('question');
      }
    }

    // Check articles
    if (this.stats.todayGenerated.articles < this.config.articlesPerDay) {
      if (this.shouldGenerateNow('article')) {
        await this.generateContent('article');
      }
    }

    // Check polls
    if (this.stats.todayGenerated.polls < this.config.pollsPerDay) {
      if (this.shouldGenerateNow('poll')) {
        await this.generateContent('poll');
      }
    }
  }

  /**
   * Determine if we should generate content now
   */
  private shouldGenerateNow(contentType: 'question' | 'article' | 'poll'): boolean {
    const currentCount = this.stats.todayGenerated[contentType === 'question' ? 'questions' : contentType === 'article' ? 'articles' : 'polls'];
    const maxCount = this.config[`${contentType}sPerDay` as keyof GenerationConfig] as number;

    if (currentCount >= maxCount) return false;

    // Calculate probability based on remaining time and content needed
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 0, 0, 0);

    const hoursLeft = (endOfDay.getTime() - now.getTime()) / (1000 * 60 * 60);
    const contentNeeded = maxCount - currentCount;

    if (hoursLeft <= 0) return false;

    const targetRate = contentNeeded / hoursLeft; // content per hour needed
    const probability = Math.min(0.8, targetRate * 0.2); // Max 80% chance per check

    return Math.random() < probability;
  }

  /**
   * Generate content using AI agents
   */
  private async generateContent(contentType: 'question' | 'article' | 'poll'): Promise<void> {
    try {
      console.log(`Generating ${contentType}...`);

      // Get a random AI user to author the content
      const authorId = await this.getRandomAIUser();
      if (!authorId) {
        console.log('No AI users available, creating one...');
        await this.createAIUser();
        return;
      }

      // Generate content based on type
      let content: any;
      switch (contentType) {
        case 'question':
          content = await this.generateQuestion(authorId);
          break;
        case 'article':
          content = await this.generateArticle(authorId);
          break;
        case 'poll':
          content = await this.generatePoll(authorId);
          break;
      }

      if (!content) {
        console.error(`Failed to generate ${contentType}`);
        return;
      }

      // Quality check
      const qualityCheck = await this.qualityControl.shouldApproveContent(content);
      if (!qualityCheck.approved) {
        console.log(`Content rejected: ${qualityCheck.reason}`);
        // Try again with better prompt
        return;
      }

      // Schedule for posting with realistic delay
      const delayMinutes = this.calculatePostingDelay();
      await this.scheduler.scheduleContent(content, authorId, delayMinutes);

      // Update stats
      this.updateContentStats(contentType);

      console.log(`${contentType} scheduled for posting in ${delayMinutes} minutes`);

    } catch (error) {
      console.error(`Error generating ${contentType}:`, error);
    }
  }

  /**
   * Generate a question
   */
  private async generateQuestion(authorId: string): Promise<any> {
    const topics = await this.getPopularTopics();
    const topic = topics[Math.floor(Math.random() * topics.length)] || 'podcasting';

    const questionTemplates = [
      `What's your experience with ${topic}?`,
      `How do you approach ${topic}?`,
      `What are the best practices for ${topic}?`,
      `Can someone explain ${topic} to me?`,
      `What tools do you use for ${topic}?`
    ];

    const title = questionTemplates[Math.floor(Math.random() * questionTemplates.length)];
    const content = `I'm curious about ${topic} and would love to hear your thoughts and experiences. Any insights would be appreciated!`;

    return {
      id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'question',
      title,
      content,
      tags: [topic, 'discussion', 'community'],
      authorId,
      createdAt: new Date()
    };
  }

  /**
   * Generate an article
   */
  private async generateArticle(authorId: string): Promise<any> {
    const topics = await this.getPopularTopics();
    const topic = topics[Math.floor(Math.random() * topics.length)] || 'podcasting';

    const title = `Understanding ${topic}: A Comprehensive Guide`;
    const content = `
# Introduction to ${topic}

${topic} has become increasingly important in the podcasting world. Here's what you need to know.

## Key Points

1. Understanding the basics
2. Best practices
3. Common mistakes to avoid
4. Future trends

## Conclusion

${topic} is essential for anyone serious about podcasting. Start implementing these strategies today!
    `.trim();

    return {
      id: `a_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'article',
      title,
      content,
      tags: [topic, 'guide', 'tutorial'],
      authorId,
      createdAt: new Date()
    };
  }

  /**
   * Generate a poll
   */
  private async generatePoll(authorId: string): Promise<any> {
    const topics = await this.getPopularTopics();
    const topic = topics[Math.floor(Math.random() * topics.length)] || 'podcasting';

    const pollQuestions = [
      `What's your preferred ${topic} method?`,
      `How often do you engage with ${topic}?`,
      `Which ${topic} tool do you prefer?`
    ];

    const title = pollQuestions[Math.floor(Math.random() * pollQuestions.length)];

    const options = [
      'Daily',
      'Weekly',
      'Monthly',
      'Rarely',
      'Never'
    ];

    return {
      id: `p_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'poll',
      title,
      content: `Let's see what the community thinks about ${topic}!`,
      tags: [topic, 'poll', 'community'],
      authorId,
      createdAt: new Date(),
      metadata: {
        pollOptions: options,
        duration: 7 // days
      }
    };
  }

  /**
   * Process engagement on existing content
   */
  private async processEngagement(): Promise<void> {
    try {
      // Get recent content that needs engagement
      const recentContent = await this.getRecentContent();

      if (recentContent.length === 0) {
        return;
      }

      // Get active AI users
      const aiUsers = await this.getAIUsers();

      for (const content of recentContent) {
        // Determine how many users should engage
        const engagementCount = this.calculateEngagementCount(content);

        // Select random users for engagement
        const engagingUsers = this.selectRandomUsers(aiUsers, engagementCount);

        for (const user of engagingUsers) {
          await this.simulateUserEngagement(user, content);

          // Add realistic delay between engagements
          await this.delay(this.randomBetween(10, 60) * 1000); // 10-60 seconds
        }
      }

    } catch (error) {
      console.error('Error processing engagement:', error);
    }
  }

  /**
   * Simulate user engagement with content
   */
  private async simulateUserEngagement(user: any, content: ContentItem): Promise<void> {
    const personality = this.behaviorEngine.getPersonality(user.id);
    const currentHour = new Date().getHours();
    const currentDay = new Date().getDay();

    // Check if user should be active now
    if (!this.behaviorEngine.shouldBeActive(user.id, currentHour, currentDay)) {
      return;
    }

    // Check cooldown
    if (!this.behaviorEngine.checkCooldown(user.id, 30)) {
      return; // User was active recently
    }

    // Check if user should engage with this content
    const contentQuality = this.behaviorEngine.calculateContentQuality(content);
    const shouldEngage = this.behaviorEngine.shouldEngageWithContent(
      user.id,
      content.type,
      content.tags,
      contentQuality
    );

    if (!shouldEngage) {
      return;
    }

    // Decide action
    const action = this.behaviorEngine.decideAction(user.id);
    if (!action || action === 'view') {
      return; // Just viewing, no recorded action
    }

    // Perform action
    try {
      switch (action) {
        case 'like':
          await this.performLike(content, user.id);
          this.stats.todayEngagement.likes++;
          break;

        case 'comment':
          if (content.type !== 'question') {
            await this.performComment(content, user.id, personality);
            this.stats.todayEngagement.comments++;
          }
          break;

        case 'answer':
          if (content.type === 'question') {
            await this.performAnswer(content, user.id, personality);
            this.stats.todayEngagement.answers++;
          }
          break;

        case 'vote':
          if (content.type === 'poll') {
            await this.performVote(content, user.id);
            this.stats.todayEngagement.votes++;
          }
          break;
      }

      // Update activity log
      this.behaviorEngine.updateActivity(user.id);

    } catch (error) {
      console.error(`Error performing ${action}:`, error);
    }
  }

  /**
   * Perform like action
   */
  private async performLike(content: ContentItem, userId: string): Promise<void> {
    const table = content.type === 'question' ? 'questions' :
                  content.type === 'article' ? 'articles' : 'polls';

    await supabaseAdminAdmin.from('user_votes').insert({
      user_id: userId,
      content_type: table,
      content_id: content.id,
      vote_type: 'upvote'
    });
  }

  /**
   * Perform comment action
   */
  private async performComment(content: ContentItem, userId: string, personality: UserPersonality): Promise<void> {
    const comment = this.generateComment(content, personality);

    const table = content.type === 'article' ? 'article_comments' : 'poll_comments';

    await supabaseAdminAdmin.from(table).insert({
      user_id: userId,
      [content.type === 'article' ? 'article_id' : 'poll_id']: content.id,
      content: comment
    });
  }

  /**
   * Perform answer action
   */
  private async performAnswer(content: ContentItem, userId: string, personality: UserPersonality): Promise<void> {
    const answer = this.generateAnswer(content, personality);

    await supabaseAdminAdmin.from('answers').insert({
      user_id: userId,
      question_id: content.id,
      content: answer
    });
  }

  /**
   * Perform vote action
   */
  private async performVote(content: ContentItem, userId: string): Promise<void> {
    const options = content.metadata?.pollOptions || [];
    if (options.length === 0) return;

    const selectedOption = options[Math.floor(Math.random() * options.length)];

    await supabaseAdminAdmin.from('poll_votes').insert({
      user_id: userId,
      poll_id: content.id,
      option: selectedOption
    });
  }

  /**
   * Generate comment based on personality
   */
  private generateComment(content: ContentItem, personality: UserPersonality): string {
    const templates = {
      minimal: [
        'Interesting!',
        'Good point',
        'Thanks for sharing',
        'I agree',
        'Nice!'
      ],
      emoji: [
        'Great content! 👍',
        'This is helpful 🙌',
        'Love this! ❤️',
        'Thanks! 🎉',
        'Awesome! 🔥'
      ],
      thoughtful: [
        'This is an interesting perspective. I appreciate the insights shared here.',
        'Thank you for this detailed explanation. It clarifies a lot.',
        'I found this particularly helpful. Looking forward to more content like this.',
        'Great analysis. I think this approach makes a lot of sense.',
        'This resonates with my experience. Well articulated!'
      ],
      detailed: [
        'Excellent article. I particularly appreciate how you broke down the key concepts. One thing I would add is that the implementation can vary based on specific use cases. Overall, very comprehensive coverage of the topic.',
        'This is a well-researched piece. I have been working in this area for a while and can confirm that these practices are indeed effective. One suggestion would be to include some case studies to illustrate the points better.',
        'Great work on this! The information is presented clearly and logically. I especially liked the section on best practices. Perhaps in a future article, you could explore advanced techniques for more experienced users.'
      ]
    };

    const styleTemplates = templates[personality.commentingStyle];
    return styleTemplates[Math.floor(Math.random() * styleTemplates.length)];
  }

  /**
   * Generate answer based on personality
   */
  private generateAnswer(content: ContentItem, personality: UserPersonality): string {
    const baseAnswers = [
      'Based on my experience',
      'I think the best approach is',
      'From what I\'ve learned',
      'In my opinion',
      'I would suggest'
    ];

    const base = baseAnswers[Math.floor(Math.random() * baseAnswers.length)];

    const elaborations = {
      minimal: ', it really depends on your specific situation.',
      thoughtful: ', you should consider multiple factors before making a decision. Each situation is unique.',
      detailed: ', you need to carefully evaluate your options and choose what aligns best with your goals. Here are a few things to keep in mind...'
    };

    const style = personality.commentingStyle === 'emoji' ? 'minimal' :
                  personality.commentingStyle === 'detailed' ? 'detailed' : 'thoughtful';

    return base + elaborations[style];
  }

  // Helper methods

  private async getRandomAIUser(): Promise<string | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('is_ai_generated', true)
        .limit(1)
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) return null;
      return data[0].id;
    } catch (error) {
      console.error('Error getting AI user:', error);
      return null;
    }
  }

  private async getAIUsers(): Promise<any[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('is_ai_generated', true);

      return data || [];
    } catch (error) {
      console.error('Error getting AI users:', error);
      return [];
    }
  }

  private async createAIUser(): Promise<void> {
    // This will be implemented by UserManagementAgent
    console.log('Need to create AI user through UserManagementAgent');
  }

  private async getRecentContent(): Promise<ContentItem[]> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setHours(cutoffDate.getHours() - 24); // Last 24 hours

      const [questions, articles, polls] = await Promise.all([
        supabaseAdmin.from('questions').select('*').gte('created_at', cutoffDate.toISOString()).limit(10),
        supabaseAdmin.from('articles').select('*').gte('created_at', cutoffDate.toISOString()).limit(10),
        supabaseAdmin.from('polls').select('*').gte('created_at', cutoffDate.toISOString()).limit(10)
      ]);

      const allContent: ContentItem[] = [
        ...(questions.data || []).map((q: any) => ({ ...q, type: 'question' as const })),
        ...(articles.data || []).map((a: any) => ({ ...a, type: 'article' as const })),
        ...(polls.data || []).map((p: any) => ({ ...p, type: 'poll' as const }))
      ];

      return allContent.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ).slice(0, 20);

    } catch (error) {
      console.error('Error getting recent content:', error);
      return [];
    }
  }

  private async getPopularTopics(): Promise<string[]> {
    return [
      'podcasting', 'audio editing', 'content creation', 'storytelling',
      'interviews', 'microphones', 'recording', 'production', 'marketing',
      'audience growth', 'monetization', 'equipment', 'hosting'
    ];
  }

  private calculateEngagementCount(content: ContentItem): number {
    const baseEngagement = Math.floor(Math.random() * 5) + 1; // 1-5 base
    const contentAge = Date.now() - new Date(content.createdAt).getTime();
    const ageHours = contentAge / (1000 * 60 * 60);

    // More engagement for newer content
    if (ageHours < 2) return baseEngagement + 3;
    if (ageHours < 6) return baseEngagement + 2;
    if (ageHours < 12) return baseEngagement + 1;
    return baseEngagement;
  }

  private selectRandomUsers(users: any[], count: number): any[] {
    const shuffled = [...users].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, users.length));
  }

  private calculatePostingDelay(): number {
    // Random delay between 15 minutes and 4 hours
    return Math.floor(Math.random() * (240 - 15 + 1)) + 15;
  }

  private updateContentStats(contentType: 'question' | 'article' | 'poll'): void {
    const key = contentType === 'question' ? 'questions' :
                contentType === 'article' ? 'articles' : 'polls';
    this.stats.todayGenerated[key]++;
  }

  private resetDailyStatsIfNeeded(): void {
    const today = new Date().toDateString();
    if (this.lastResetDate !== today) {
      this.stats = this.initializeStats();
      this.dailyContentCount.clear();
      this.lastResetDate = today;
      console.log('Daily stats reset');
    }
  }

  private async updateSystemStats(): Promise<void> {
    // Update system health based on various metrics
    const qualityReport = await this.qualityControl.getQualityReport();
    this.stats.contentQuality = qualityReport.averageQuality;

    // Determine system health
    if (this.stats.contentQuality > 80 && qualityReport.duplicateCount < 3) {
      this.stats.systemHealth = 'excellent';
    } else if (this.stats.contentQuality > 70) {
      this.stats.systemHealth = 'good';
    } else if (this.stats.contentQuality > 60) {
      this.stats.systemHealth = 'fair';
    } else {
      this.stats.systemHealth = 'poor';
    }
  }

  private randomBetween(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Public API

  async getStats(): Promise<OrchestratorStats> {
    return { ...this.stats };
  }

  async updateConfig(newConfig: Partial<GenerationConfig>): Promise<void> {
    this.config = { ...this.config, ...newConfig };
    console.log('Orchestrator config updated:', this.config);
  }

  async getConfig(): Promise<GenerationConfig> {
    return { ...this.config };
  }

  isActive(): boolean {
    return this.isRunning;
  }
}
