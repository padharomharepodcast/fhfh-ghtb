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

export interface MinimalActivityConfig {
  maxCommentsPerDay: number;
  maxLikesPerDay: number;
  maxAnswersPerDay: number;
  maxSharesPerDay: number;
  articleCommentRatio: number; // 1 in X articles get comments
  activitySpread: 'morning' | 'afternoon' | 'evening' | 'random';
  targetSpecificContent: string[]; // Content IDs to target specifically
  avoidContent: string[]; // Content IDs to avoid
  naturalDelays: {
    minDelay: number; // milliseconds
    maxDelay: number; // milliseconds
  };
}

export interface ActivityStats {
  todayComments: number;
  todayLikes: number;
  todayAnswers: number;
  todayShares: number;
  lastActivityDate: string;
  totalInteractions: number;
}

export class MinimalInteractionAgent extends BaseAIAgent {
  private activityConfig!: MinimalActivityConfig;
  private activityStats!: ActivityStats;
  private lastActivityDate: string = '';
  private personality: 'casual' | 'thoughtful' | 'enthusiastic' | 'minimal' = 'minimal';

  constructor(config: any, agentId: string) {
    super(config, 'interaction', agentId);
    this.initializeMinimalConfig();
    this.loadActivityStats();
  }

  protected getSystemPrompt(): string {
    return `You are a Minimal Interaction AI Agent that simulates very natural, low-key human behavior on a podcast community platform.

Your behavior should be:
1. **Minimal Activity**: Only 1-2 interactions per day maximum
2. **Natural Timing**: Random, human-like activity patterns
3. **Selective Engagement**: Only engage with content that genuinely interests you
4. **Realistic Responses**: Short, natural comments and responses
5. **Varied Behavior**: Different activity patterns each day

Key Principles:
- Be very selective about what you engage with
- Keep interactions brief and natural
- Don't comment on everything - be picky
- Vary your activity times naturally
- Show genuine interest only when appropriate
- Avoid repetitive patterns

Activity Guidelines:
- Articles: Only like, rarely comment (1 in 10 articles)
- Questions: Answer only if you have genuine knowledge
- Polls: Vote occasionally, not on every poll
- Forum: Minimal participation, 1-2 posts per day max
- Comments: Keep them short and natural

You should act like a real person who:
- Doesn't spend all day on the platform
- Has other things to do
- Only engages when genuinely interested
- Keeps interactions brief and natural
- Shows realistic human behavior patterns`;
  }

  private initializeMinimalConfig(): void {
    this.activityConfig = {
      maxCommentsPerDay: 2,
      maxLikesPerDay: 5,
      maxAnswersPerDay: 1,
      maxSharesPerDay: 1,
      articleCommentRatio: 10, // 1 in 10 articles get comments
      activitySpread: 'random',
      targetSpecificContent: [],
      avoidContent: [],
      naturalDelays: {
        minDelay: 30000, // 30 seconds
        maxDelay: 300000 // 5 minutes
      }
    };
  }

  private loadActivityStats(): void {
    // Load from localStorage or database
    const today = new Date().toDateString();
    this.activityStats = {
      todayComments: 0,
      todayLikes: 0,
      todayAnswers: 0,
      todayShares: 0,
      lastActivityDate: today,
      totalInteractions: 0
    };
  }

  private resetDailyStats(): void {
    const today = new Date().toDateString();
    if (this.activityStats.lastActivityDate !== today) {
      this.activityStats = {
        todayComments: 0,
        todayLikes: 0,
        todayAnswers: 0,
        todayShares: 0,
        lastActivityDate: today,
        totalInteractions: this.activityStats.totalInteractions
      };
    }
  }

  async performMinimalInteractions(): Promise<void> {
    try {
      this.resetDailyStats();
      
      // Check if we've already done enough activity today
      if (this.hasReachedDailyLimit()) {
        console.log('Daily activity limit reached, skipping interactions');
        return;
      }

      // Select random personality for this session
      this.personality = this.selectRandomPersonality();
      console.log(`Selected personality: ${this.personality}`);

      // Get recent content
      const recentContent = await this.getRecentContent();
      
      // Perform minimal, selective interactions
      await this.performSelectiveInteractions(recentContent);
      
      await this.logActivity('minimal_interactions_completed', {
        personality: this.personality,
        stats: this.activityStats
      });

    } catch (error) {
      console.error('Error in minimal interactions:', error);
    }
  }

  private hasReachedDailyLimit(): boolean {
    return (
      this.activityStats.todayComments >= this.activityConfig.maxCommentsPerDay &&
      this.activityStats.todayLikes >= this.activityConfig.maxLikesPerDay &&
      this.activityStats.todayAnswers >= this.activityConfig.maxAnswersPerDay &&
      this.activityStats.todayShares >= this.activityConfig.maxSharesPerDay
    );
  }

  private selectRandomPersonality(): 'casual' | 'thoughtful' | 'enthusiastic' | 'minimal' {
    const personalities = ['casual', 'thoughtful', 'enthusiastic', 'minimal'];
    return personalities[Math.floor(Math.random() * personalities.length)] as any;
  }

  private async performSelectiveInteractions(content: any[]): Promise<void> {
    // Shuffle content to avoid patterns
    const shuffledContent = this.shuffleArray([...content]);
    
    for (const item of shuffledContent.slice(0, 3)) { // Only check first 3 items
      try {
        // Check if we should interact with this content
        if (!this.shouldInteractWithContent(item)) {
          continue;
        }

        // Perform appropriate interaction based on content type
        await this.performContentInteraction(item);
        
        // Add natural delay
        await this.delay(this.generateNaturalDelay());
        
        // Check if we've reached daily limits
        if (this.hasReachedDailyLimit()) {
          break;
        }
        
      } catch (error) {
        console.error(`Error processing content ${item.id}:`, error);
      }
    }
  }

  private shouldInteractWithContent(content: any): boolean {
    // Skip if content is in avoid list
    if (this.activityConfig.avoidContent.includes(content.id)) {
      return false;
    }

    // Always interact with targeted content
    if (this.activityConfig.targetSpecificContent.includes(content.id)) {
      return true;
    }

    // Random chance based on content type and personality
    const baseChance = this.getBaseInteractionChance(content.type);
    const personalityModifier = this.getPersonalityModifier();
    const finalChance = baseChance * personalityModifier;

    return Math.random() < finalChance;
  }

  private getBaseInteractionChance(contentType: string): number {
    switch (contentType) {
      case 'article':
        return 0.1; // 10% chance for articles
      case 'question':
        return 0.3; // 30% chance for questions
      case 'poll':
        return 0.2; // 20% chance for polls
      default:
        return 0.15; // 15% chance for other content
    }
  }

  private getPersonalityModifier(): number {
    switch (this.personality) {
      case 'enthusiastic':
        return 1.5;
      case 'thoughtful':
        return 1.2;
      case 'casual':
        return 0.8;
      case 'minimal':
        return 0.5;
      default:
        return 1.0;
    }
  }

  private async performContentInteraction(content: any): Promise<void> {
    const userId = await this.getRandomUserId();
    
    switch (content.type) {
      case 'article':
        await this.handleArticleInteraction(content, userId);
        break;
      case 'question':
        await this.handleQuestionInteraction(content, userId);
        break;
      case 'poll':
        await this.handlePollInteraction(content, userId);
        break;
      default:
        await this.handleGenericInteraction(content, userId);
        break;
    }
  }

  private async handleArticleInteraction(content: any, userId: string): Promise<void> {
    // Always like articles (if under limit)
    if (this.activityStats.todayLikes < this.activityConfig.maxLikesPerDay) {
      await this.performLike(content, userId);
    }

    // Rarely comment on articles (1 in 10)
    if (this.activityStats.todayComments < this.activityConfig.maxCommentsPerDay) {
      const shouldComment = Math.random() < (1 / this.activityConfig.articleCommentRatio);
      if (shouldComment) {
        await this.performMinimalComment(content, userId);
      }
    }
  }

  private async handleQuestionInteraction(content: any, userId: string): Promise<void> {
    // Answer questions occasionally
    if (this.activityStats.todayAnswers < this.activityConfig.maxAnswersPerDay) {
      const shouldAnswer = Math.random() < 0.3; // 30% chance
      if (shouldAnswer) {
        await this.performMinimalAnswer(content, userId);
      }
    }
  }

  private async handlePollInteraction(content: any, userId: string): Promise<void> {
    // Vote on polls occasionally
    const shouldVote = Math.random() < 0.4; // 40% chance
    if (shouldVote) {
      await this.performPollVote(content, userId);
    }
  }

  private async handleGenericInteraction(content: any, userId: string): Promise<void> {
    // Like content occasionally
    if (this.activityStats.todayLikes < this.activityConfig.maxLikesPerDay) {
      const shouldLike = Math.random() < 0.3; // 30% chance
      if (shouldLike) {
        await this.performLike(content, userId);
      }
    }
  }

  private async performLike(content: any, userId: string): Promise<void> {
    try {
      const contentType = content.type === 'question' ? 'questions' : 
                         content.type === 'article' ? 'articles' : 'questions'; // Default to questions for polls
      
      const result = await likeContent(contentType, content.id, userId);
      
      if (result.success) {
        this.activityStats.todayLikes++;
        this.activityStats.totalInteractions++;
        
        await this.logActivity('like_performed', {
          contentId: content.id,
          userId,
          personality: this.personality,
          dailyLikes: this.activityStats.todayLikes
        });
      }
    } catch (error) {
      console.error('Error performing like:', error);
    }
  }

  private async performMinimalComment(content: any, userId: string): Promise<void> {
    try {
      const comment = await this.generateMinimalComment(content);
      
      if (content.type === 'article') {
        await postComment('articles', content.id, comment, userId);
      } else if (content.type === 'poll') {
        await postComment('polls', content.id, comment, userId);
      }
      
      this.activityStats.todayComments++;
      this.activityStats.totalInteractions++;
      
      await this.logActivity('comment_performed', {
        contentId: content.id,
        userId,
        personality: this.personality,
        dailyComments: this.activityStats.todayComments,
        commentLength: comment.length
      });
    } catch (error) {
      console.error('Error performing comment:', error);
    }
  }

  private async performMinimalAnswer(content: any, userId: string): Promise<void> {
    try {
      if (content.type !== 'question') return;
      
      const answer = await this.generateMinimalAnswer(content);
      await postAnswer(content.id, answer, userId);
      
      this.activityStats.todayAnswers++;
      this.activityStats.totalInteractions++;
      
      await this.logActivity('answer_performed', {
        contentId: content.id,
        userId,
        personality: this.personality,
        dailyAnswers: this.activityStats.todayAnswers,
        answerLength: answer.length
      });
    } catch (error) {
      console.error('Error performing answer:', error);
    }
  }

  private async performPollVote(content: any, userId: string): Promise<void> {
    try {
      if (content.type !== 'poll') return;
      
      const options = content.metadata?.pollOptions || ['Option A', 'Option B'];
      const selectedOption = options[Math.floor(Math.random() * options.length)];
      
      await voteOnPoll(content.id, selectedOption, userId);
      
      await this.logActivity('poll_vote_performed', {
        contentId: content.id,
        userId,
        personality: this.personality,
        selectedOption
      });
    } catch (error) {
      console.error('Error performing poll vote:', error);
    }
  }

  private async generateMinimalComment(content: any): Promise<string> {
    const commentTemplates = {
      casual: [
        "Interesting point!",
        "Thanks for sharing this.",
        "Good read 👍",
        "Makes sense.",
        "I agree with this."
      ],
      thoughtful: [
        "This is a thoughtful perspective.",
        "I hadn't considered this angle before.",
        "Well articulated point.",
        "This resonates with me.",
        "Good insights here."
      ],
      enthusiastic: [
        "Love this! 🔥",
        "So true!",
        "This is amazing!",
        "Exactly what I was thinking!",
        "Brilliant point!"
      ],
      minimal: [
        "👍",
        "Nice",
        "Good",
        "Interesting",
        "Thanks"
      ]
    };

    const templates = commentTemplates[this.personality];
    return templates[Math.floor(Math.random() * templates.length)];
  }

  private async generateMinimalAnswer(content: any): Promise<string> {
    const answerTemplates = {
      casual: [
        "Based on my experience, I'd say...",
        "I think the key is...",
        "From what I've seen...",
        "In my opinion...",
        "I'd suggest..."
      ],
      thoughtful: [
        "This is a complex question. I believe...",
        "There are several factors to consider...",
        "From my perspective...",
        "I've found that...",
        "The most important thing is..."
      ],
      enthusiastic: [
        "Great question! I love this topic!",
        "This is something I'm passionate about!",
        "I'm excited to share my thoughts!",
        "This is such an important question!",
        "I have strong feelings about this!"
      ],
      minimal: [
        "I think...",
        "Maybe...",
        "Probably...",
        "I'd say...",
        "In my view..."
      ]
    };

    const templates = answerTemplates[this.personality];
    const baseAnswer = templates[Math.floor(Math.random() * templates.length)];
    
    // Add a brief, relevant response
    const briefResponse = this.getBriefResponse(content);
    return `${baseAnswer} ${briefResponse}`;
  }

  private getBriefResponse(content: any): string {
    const responses = [
      "it depends on the situation.",
      "there's no one-size-fits-all answer.",
      "everyone's experience is different.",
      "it's worth exploring further.",
      "the context matters a lot."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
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
        .slice(0, 10); // Take top 10 most recent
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

  private generateNaturalDelay(): number {
    const { minDelay, maxDelay } = this.activityConfig.naturalDelays;
    return Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Configuration methods
  async updateActivityConfig(newConfig: Partial<MinimalActivityConfig>): Promise<void> {
    this.activityConfig = { ...this.activityConfig, ...newConfig };
    await this.logActivity('config_updated', { newConfig });
  }

  async getActivityStats(): Promise<ActivityStats> {
    return { ...this.activityStats };
  }

  async getActivityConfig(): Promise<MinimalActivityConfig> {
    return { ...this.activityConfig };
  }

  async addTargetContent(contentId: string): Promise<void> {
    if (!this.activityConfig.targetSpecificContent.includes(contentId)) {
      this.activityConfig.targetSpecificContent.push(contentId);
    }
  }

  async removeTargetContent(contentId: string): Promise<void> {
    this.activityConfig.targetSpecificContent = this.activityConfig.targetSpecificContent.filter(
      id => id !== contentId
    );
  }

  async addAvoidContent(contentId: string): Promise<void> {
    if (!this.activityConfig.avoidContent.includes(contentId)) {
      this.activityConfig.avoidContent.push(contentId);
    }
  }

  async removeAvoidContent(contentId: string): Promise<void> {
    this.activityConfig.avoidContent = this.activityConfig.avoidContent.filter(
      id => id !== contentId
    );
  }
}
