/**
 * Human Behavior Engine
 *
 * Simulates realistic human behavior patterns for content engagement
 * This system creates natural, varied interactions that mimic real user behavior
 */

import { supabase } from '@/lib/supabase';

export interface UserPersonality {
  id: string;
  type: 'lurker' | 'casual' | 'active' | 'enthusiast' | 'expert';
  activityLevel: number; // 1-10
  interests: string[];
  preferredContentTypes: ('question' | 'article' | 'poll')[];
  commentingStyle: 'minimal' | 'thoughtful' | 'detailed' | 'emoji';
  votingTendency: number; // 0-1 probability
  commentTendency: number; // 0-1 probability
}

export interface BehaviorPattern {
  peakHours: number[]; // Hours of day when active (0-23)
  activeDays: number[]; // Days of week when active (0-6)
  sessionDuration: { min: number; max: number }; // minutes
  actionsPerSession: { min: number; max: number };
  responseDelay: { min: number; max: number }; // seconds
}

export interface EngagementMetrics {
  contentId: string;
  contentType: 'question' | 'article' | 'poll';
  views: number;
  likes: number;
  comments: number;
  shares: number;
  qualityScore: number; // 0-100
  engagementRate: number; // 0-100
}

export class HumanBehaviorEngine {
  private static instance: HumanBehaviorEngine;
  private personalities: Map<string, UserPersonality> = new Map();
  private activityLog: Map<string, Date> = new Map();

  private readonly PERSONALITY_DISTRIBUTIONS = {
    lurker: 0.40,      // 40% lurkers - view but rarely interact
    casual: 0.30,      // 30% casual - occasional interactions
    active: 0.20,      // 20% active - regular interactions
    enthusiast: 0.08,  // 8% enthusiasts - frequent interactions
    expert: 0.02       // 2% experts - high quality interactions
  };

  static getInstance(): HumanBehaviorEngine {
    if (!HumanBehaviorEngine.instance) {
      HumanBehaviorEngine.instance = new HumanBehaviorEngine();
    }
    return HumanBehaviorEngine.instance;
  }

  /**
   * Generate a realistic user personality based on distribution patterns
   */
  generateUserPersonality(userId: string): UserPersonality {
    const rand = Math.random();
    let cumulative = 0;
    let type: UserPersonality['type'] = 'lurker';

    for (const [personalityType, distribution] of Object.entries(this.PERSONALITY_DISTRIBUTIONS)) {
      cumulative += distribution;
      if (rand <= cumulative) {
        type = personalityType as UserPersonality['type'];
        break;
      }
    }

    const personality: UserPersonality = {
      id: userId,
      type,
      activityLevel: this.getActivityLevel(type),
      interests: this.generateInterests(),
      preferredContentTypes: this.getPreferredContentTypes(type),
      commentingStyle: this.getCommentingStyle(type),
      votingTendency: this.getVotingTendency(type),
      commentTendency: this.getCommentTendency(type)
    };

    this.personalities.set(userId, personality);
    return personality;
  }

  private getActivityLevel(type: UserPersonality['type']): number {
    switch (type) {
      case 'lurker': return Math.floor(Math.random() * 2) + 1; // 1-2
      case 'casual': return Math.floor(Math.random() * 3) + 3; // 3-5
      case 'active': return Math.floor(Math.random() * 2) + 6; // 6-7
      case 'enthusiast': return Math.floor(Math.random() * 2) + 8; // 8-9
      case 'expert': return 10;
      default: return 5;
    }
  }

  private generateInterests(): string[] {
    const allInterests = [
      'technology', 'business', 'entertainment', 'health', 'sports',
      'science', 'culture', 'education', 'lifestyle', 'news'
    ];

    const interestCount = Math.floor(Math.random() * 4) + 2; // 2-5 interests
    return this.shuffleArray(allInterests).slice(0, interestCount);
  }

  private getPreferredContentTypes(type: UserPersonality['type']): ('question' | 'article' | 'poll')[] {
    switch (type) {
      case 'lurker':
        return ['article', 'poll']; // Passive content
      case 'casual':
        return Math.random() > 0.5 ? ['poll', 'question'] : ['article', 'poll'];
      case 'active':
        return ['question', 'article', 'poll'];
      case 'enthusiast':
        return ['question', 'article', 'poll'];
      case 'expert':
        return ['question', 'article'];
      default:
        return ['article'];
    }
  }

  private getCommentingStyle(type: UserPersonality['type']): UserPersonality['commentingStyle'] {
    switch (type) {
      case 'lurker': return 'minimal';
      case 'casual': return Math.random() > 0.5 ? 'minimal' : 'emoji';
      case 'active': return Math.random() > 0.5 ? 'thoughtful' : 'emoji';
      case 'enthusiast': return 'thoughtful';
      case 'expert': return 'detailed';
      default: return 'minimal';
    }
  }

  private getVotingTendency(type: UserPersonality['type']): number {
    switch (type) {
      case 'lurker': return 0.05;
      case 'casual': return 0.20;
      case 'active': return 0.50;
      case 'enthusiast': return 0.75;
      case 'expert': return 0.60;
      default: return 0.10;
    }
  }

  private getCommentTendency(type: UserPersonality['type']): number {
    switch (type) {
      case 'lurker': return 0.01;
      case 'casual': return 0.10;
      case 'active': return 0.30;
      case 'enthusiast': return 0.50;
      case 'expert': return 0.40;
      default: return 0.05;
    }
  }

  /**
   * Generate realistic behavior pattern for a user
   */
  generateBehaviorPattern(personality: UserPersonality): BehaviorPattern {
    const activityLevel = personality.activityLevel;

    return {
      peakHours: this.generatePeakHours(activityLevel),
      activeDays: this.generateActiveDays(activityLevel),
      sessionDuration: {
        min: Math.floor(activityLevel * 2),
        max: Math.floor(activityLevel * 10)
      },
      actionsPerSession: {
        min: Math.floor(activityLevel * 0.5),
        max: Math.floor(activityLevel * 2)
      },
      responseDelay: {
        min: Math.floor(30 + (10 - activityLevel) * 10),
        max: Math.floor(120 + (10 - activityLevel) * 60)
      }
    };
  }

  private generatePeakHours(activityLevel: number): number[] {
    const allHours = Array.from({ length: 24 }, (_, i) => i);
    const peakCount = Math.max(3, Math.floor(activityLevel * 2.4));

    // More active users have more peak hours
    const peakHours: number[] = [];

    // Morning hours (6-9)
    if (Math.random() > 0.5) {
      peakHours.push(...this.getRandomElements([6, 7, 8, 9], 2));
    }

    // Lunch hours (12-14)
    if (Math.random() > 0.3) {
      peakHours.push(...this.getRandomElements([12, 13, 14], 1));
    }

    // Evening hours (17-23)
    if (Math.random() > 0.2) {
      peakHours.push(...this.getRandomElements([17, 18, 19, 20, 21, 22, 23], 3));
    }

    return [...new Set(peakHours)].slice(0, peakCount);
  }

  private generateActiveDays(activityLevel: number): number[] {
    if (activityLevel >= 8) {
      return [0, 1, 2, 3, 4, 5, 6]; // All days
    } else if (activityLevel >= 6) {
      return [0, 1, 2, 3, 4, 5]; // Weekdays + one weekend
    } else if (activityLevel >= 4) {
      return [1, 2, 3, 4, 5]; // Weekdays only
    } else {
      // Random 2-3 days
      return this.getRandomElements([0, 1, 2, 3, 4, 5, 6], Math.floor(Math.random() * 2) + 2);
    }
  }

  /**
   * Determine if user should be active at current time
   */
  shouldBeActive(userId: string, currentHour: number, currentDay: number): boolean {
    const personality = this.personalities.get(userId);
    if (!personality) return false;

    const pattern = this.generateBehaviorPattern(personality);

    // Check if current time matches activity pattern
    const isActivDay = pattern.activeDays.includes(currentDay);
    const isPeakHour = pattern.peakHours.includes(currentHour);

    if (!isActivDay) {
      return Math.random() < 0.05; // 5% chance on inactive days
    }

    if (isPeakHour) {
      return Math.random() < 0.8; // 80% chance during peak hours
    }

    return Math.random() < 0.3; // 30% chance during off-peak hours
  }

  /**
   * Check if enough time has passed since last activity (cooldown)
   */
  checkCooldown(userId: string, minMinutes: number): boolean {
    const lastActivity = this.activityLog.get(userId);
    if (!lastActivity) return true;

    const now = new Date();
    const diffMinutes = (now.getTime() - lastActivity.getTime()) / (1000 * 60);

    return diffMinutes >= minMinutes;
  }

  /**
   * Update last activity timestamp
   */
  updateActivity(userId: string): void {
    this.activityLog.set(userId, new Date());
  }

  /**
   * Determine if user should engage with specific content
   */
  shouldEngageWithContent(
    userId: string,
    contentType: 'question' | 'article' | 'poll',
    contentTags: string[],
    contentQuality: number
  ): boolean {
    const personality = this.personalities.get(userId);
    if (!personality) return false;

    // Check content type preference
    if (!personality.preferredContentTypes.includes(contentType)) {
      return Math.random() < 0.1; // 10% chance for non-preferred types
    }

    // Check interest overlap
    const interestOverlap = contentTags.filter(tag =>
      personality.interests.includes(tag)
    ).length;

    const interestBonus = interestOverlap * 0.2;

    // Check quality threshold
    const qualityThreshold = (10 - personality.activityLevel) * 5;
    if (contentQuality < qualityThreshold) {
      return false;
    }

    // Calculate engagement probability
    const baseChance = personality.activityLevel / 10;
    const finalChance = Math.min(0.9, baseChance + interestBonus);

    return Math.random() < finalChance;
  }

  /**
   * Decide what action to take on content
   */
  decideAction(userId: string): 'view' | 'like' | 'comment' | 'answer' | 'vote' | null {
    const personality = this.personalities.get(userId);
    if (!personality) return null;

    const rand = Math.random();

    // Everyone can view
    if (rand < 0.95) return 'view';

    // Voting tendency
    if (rand < personality.votingTendency) {
      return Math.random() > 0.5 ? 'like' : 'vote';
    }

    // Commenting tendency
    if (rand < personality.commentTendency) {
      return Math.random() > 0.5 ? 'comment' : 'answer';
    }

    return 'view';
  }

  /**
   * Generate realistic delays between actions
   */
  generateActionDelay(personality: UserPersonality): number {
    const pattern = this.generateBehaviorPattern(personality);
    const min = pattern.responseDelay.min * 1000; // Convert to ms
    const max = pattern.responseDelay.max * 1000;

    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Calculate content quality score based on various factors
   */
  calculateContentQuality(content: any): number {
    let score = 50; // Base score

    // Title quality
    if (content.title) {
      if (content.title.length > 20 && content.title.length < 100) score += 10;
      if (content.title.includes('?')) score += 5;
    }

    // Content length
    const words = content.content?.split(/\s+/).length || 0;
    if (words > 50 && words < 500) score += 15;
    if (words > 500) score += 10;

    // Tags
    if (content.tags && content.tags.length > 0) score += 10;

    // Engagement signals
    if (content.likes > 5) score += 5;
    if (content.comments > 3) score += 5;
    if (content.views > 20) score += 5;

    return Math.min(100, score);
  }

  /**
   * Generate engagement metrics for tracking
   */
  generateEngagementMetrics(contentId: string, contentType: string): EngagementMetrics {
    return {
      contentId,
      contentType: contentType as any,
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      qualityScore: 50,
      engagementRate: 0
    };
  }

  /**
   * Update engagement metrics
   */
  updateEngagementMetrics(
    metrics: EngagementMetrics,
    action: 'view' | 'like' | 'comment' | 'share'
  ): EngagementMetrics {
    const updated = { ...metrics };

    switch (action) {
      case 'view':
        updated.views++;
        break;
      case 'like':
        updated.likes++;
        break;
      case 'comment':
        updated.comments++;
        break;
      case 'share':
        updated.shares++;
        break;
    }

    // Calculate engagement rate
    const totalActions = updated.likes + updated.comments + updated.shares;
    updated.engagementRate = updated.views > 0
      ? Math.round((totalActions / updated.views) * 100)
      : 0;

    return updated;
  }

  // Utility methods
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  private getRandomElements<T>(array: T[], count: number): T[] {
    return this.shuffleArray(array).slice(0, count);
  }

  /**
   * Get personality for user (or generate if not exists)
   */
  getPersonality(userId: string): UserPersonality {
    if (!this.personalities.has(userId)) {
      return this.generateUserPersonality(userId);
    }
    return this.personalities.get(userId)!;
  }

  /**
   * Clear all stored data (useful for testing)
   */
  reset(): void {
    this.personalities.clear();
    this.activityLog.clear();
  }
}
