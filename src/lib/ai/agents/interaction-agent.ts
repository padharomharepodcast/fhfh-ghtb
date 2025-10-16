import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, InteractionPattern, AgentType, ContentScheduler } from '../types';
import { 
  createGeneratedContent, 
  getGeneratedContent, 
  getRandomUserId,
  scheduleContentInDB,
  getDueScheduledContent,
  updateSchedulerStatus,
  createInteraction,
  getInteractionsByType,
  publishScheduledContent
} from '@/lib/database';

export class InteractionAgent extends BaseAIAgent {
  constructor(config: any, agentId: string) {
    super(config, 'interaction', agentId);
  }

  protected getSystemPrompt(): string {
    return `You are an Interaction AI Agent specialized in performing realistic human-like interactions on a podcast community platform.

Your task is to simulate authentic user behavior including:
1. Liking and reacting to content
2. Following other users
3. Sharing content
4. Voting on polls
5. Scheduling posts at realistic intervals
6. Creating natural interaction patterns

Interaction Guidelines:
- Vary interaction timing to avoid patterns
- Use realistic user behavior patterns
- Distribute interactions across different time periods
- Avoid spam-like behavior
- Create organic engagement patterns
- Respect rate limits and natural pauses

You don't need to generate content, just perform interactions with existing content and users.`;
  }

  async scheduleContentPosting(content: GeneratedContent[], patterns: InteractionPattern[]): Promise<ContentScheduler[]> {
    const schedulers: ContentScheduler[] = [];
    
    for (const item of content) {
      try {
        const scheduledTime = this.generateRealisticScheduleTime();
        const userId = await this.getRandomUserId();
        
        const scheduler: ContentScheduler = {
          id: `scheduler_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          contentId: item.id,
          userId,
          scheduledFor: scheduledTime,
          status: 'pending',
          retryCount: 0,
          maxRetries: 3
        };
        
        await this.storeScheduler(scheduler);
        schedulers.push(scheduler);
        
        await this.logActivity('content_scheduled', {
          schedulerId: scheduler.id,
          contentId: item.id,
          userId,
          scheduledFor: scheduledTime,
          contentType: item.type
        });
        
      } catch (error) {
        console.error('Failed to schedule content:', error);
      }
    }
    
    return schedulers;
  }

  async performLikes(contentIds: string[], userIds: string[]): Promise<void> {
    for (const contentId of contentIds) {
      try {
        const userId = userIds[Math.floor(Math.random() * userIds.length)];
        const likeData = {
          contentId,
          userId,
          timestamp: new Date(),
          type: 'like',
          generatedBy: this.agentId
        };
        
        const result = await createInteraction(likeData);
        if (!result.success) {
          console.error('Failed to create like interaction:', result.error);
        }
        
        await this.logActivity('like_performed', {
          contentId,
          userId,
          timestamp: new Date()
        });
        
        // Add realistic delay between likes
        await this.delay(this.generateRandomDelay(500, 2000));
        
      } catch (error) {
        console.error('Failed to perform like:', error);
      }
    }
  }

  async performFollows(followerIds: string[], targetUserIds: string[]): Promise<void> {
    for (const followerId of followerIds) {
      try {
        const targetUserId = targetUserIds[Math.floor(Math.random() * targetUserIds.length)];
        
        // Avoid self-following
        if (followerId === targetUserId) continue;
        
        const followData = {
          followerId,
          targetUserId,
          timestamp: new Date(),
          type: 'follow',
          generatedBy: this.agentId
        };
        
        const result = await createInteraction(followData);
        if (!result.success) {
          console.error('Failed to create follow interaction:', result.error);
        }
        
        await this.logActivity('follow_performed', {
          followerId,
          targetUserId,
          timestamp: new Date()
        });
        
        // Add realistic delay between follows
        await this.delay(this.generateRandomDelay(1000, 5000));
        
      } catch (error) {
        console.error('Failed to perform follow:', error);
      }
    }
  }

  async performPollVotes(pollIds: string[], userIds: string[]): Promise<void> {
    for (const pollId of pollIds) {
      try {
        const userId = userIds[Math.floor(Math.random() * userIds.length)];
        
        // Get poll options
        const allContent = await getGeneratedContent();
        const pollData = allContent.find(content => content.id === pollId);
        
        if (!pollData) continue;
        const options = pollData.metadata?.pollOptions || ['Option A', 'Option B'];
        const selectedOption = options[Math.floor(Math.random() * options.length)];
        
        const voteData = {
          pollId,
          userId,
          selectedOption,
          timestamp: new Date(),
          type: 'poll_vote',
          generatedBy: this.agentId
        };
        
        const result = await createInteraction(voteData);
        if (!result.success) {
          console.error('Failed to create poll vote interaction:', result.error);
        }
        
        await this.logActivity('poll_vote_performed', {
          pollId,
          userId,
          selectedOption,
          timestamp: new Date()
        });
        
        // Add realistic delay between votes
        await this.delay(this.generateRandomDelay(2000, 8000));
        
      } catch (error) {
        console.error('Failed to perform poll vote:', error);
      }
    }
  }

  async performShares(contentIds: string[], userIds: string[]): Promise<void> {
    for (const contentId of contentIds) {
      try {
        const userId = userIds[Math.floor(Math.random() * userIds.length)];
        
        const shareData = {
          contentId,
          userId,
          timestamp: new Date(),
          type: 'share',
          platform: this.getRandomPlatform(),
          generatedBy: this.agentId
        };
        
        const result = await createInteraction(shareData);
        if (!result.success) {
          console.error('Failed to create share interaction:', result.error);
        }
        
        await this.logActivity('share_performed', {
          contentId,
          userId,
          platform: shareData.platform,
          timestamp: new Date()
        });
        
        // Add realistic delay between shares
        await this.delay(this.generateRandomDelay(3000, 10000));
        
      } catch (error) {
        console.error('Failed to perform share:', error);
      }
    }
  }

  async executeScheduledContent(): Promise<void> {
    try {
      const scheduledContent = await getDueScheduledContent(10);
      
      for (const scheduler of scheduledContent) {
        try {
          await this.publishContent(scheduler);
          
          // Update scheduler status
          await updateSchedulerStatus(scheduler.id, 'completed', {
            completedAt: new Date()
          });
          
          await this.logActivity('content_published', {
            schedulerId: scheduler.id,
            contentId: scheduler.contentId,
            userId: scheduler.userId
          });
          
        } catch (error) {
          console.error('Failed to publish content:', error);
          
          // Update retry count
          const newRetryCount = scheduler.retryCount + 1;
          if (newRetryCount >= scheduler.maxRetries) {
            await updateSchedulerStatus(scheduler.id, 'failed', {
              error: error instanceof Error ? error.message : 'Unknown error'
            });
          } else {
            await updateSchedulerStatus(scheduler.id, 'pending', {
              retryCount: newRetryCount,
              scheduledFor: new Date(Date.now() + (newRetryCount * 60000)) // Retry in 1, 2, 3 minutes
            });
          }
        }
        
        // Add delay between publications
        await this.delay(this.generateRandomDelay(2000, 10000));
      }
      
    } catch (error) {
      console.error('Failed to execute scheduled content:', error);
    }
  }

  private async publishContent(scheduler: ContentScheduler): Promise<void> {
    await publishScheduledContent(scheduler);
  }

  private generateRealisticScheduleTime(): Date {
    const now = new Date();
    const intervals = [
      2 * 60 * 1000,      // 2 minutes
      5 * 60 * 1000,      // 5 minutes
      10 * 60 * 1000,     // 10 minutes
      30 * 60 * 1000,     // 30 minutes
      60 * 60 * 1000,     // 1 hour
      2 * 60 * 60 * 1000, // 2 hours
      6 * 60 * 60 * 1000, // 6 hours
      12 * 60 * 60 * 1000, // 12 hours
      24 * 60 * 60 * 1000  // 24 hours
    ];
    
    const randomInterval = intervals[Math.floor(Math.random() * intervals.length)];
    return new Date(now.getTime() + randomInterval);
  }

  private getRandomPlatform(): string {
    const platforms = ['twitter', 'facebook', 'linkedin', 'reddit', 'discord'];
    return platforms[Math.floor(Math.random() * platforms.length)];
  }

  private async getRandomUserId(): Promise<string> {
    try {
      const usersQuery = query(collection(db, 'users'), limit(50));
      const snapshot = await getDocs(usersQuery);
      
      if (snapshot.empty) {
        return 'default_user';
      }
      
      const randomIndex = Math.floor(Math.random() * snapshot.docs.length);
      return snapshot.docs[randomIndex].id;
    } catch (error) {
      console.error('Failed to get random user ID:', error);
      return 'default_user';
    }
  }

  private async storeScheduler(scheduler: ContentScheduler): Promise<void> {
    try {
      await addDoc(collection(db, 'content_schedulers'), scheduler);
    } catch (error) {
      console.error('Failed to store scheduler:', error);
      throw error;
    }
  }

  async getInteractionStats(): Promise<any> {
    try {
      const allInteractions = await getInteractionsByType('all');
      const agentInteractions = allInteractions.filter(interaction => interaction.generatedBy === this.agentId);
      
      const stats = {
        totalInteractions: agentInteractions.length,
        likes: 0,
        follows: 0,
        shares: 0,
        pollVotes: 0
      };
      
      agentInteractions.forEach(interaction => {
        switch (interaction.type) {
          case 'like':
            stats.likes++;
            break;
          case 'follow':
            stats.follows++;
            break;
          case 'share':
            stats.shares++;
            break;
          case 'poll_vote':
            stats.pollVotes++;
            break;
        }
      });
      
      return stats;
    } catch (error) {
      console.error('Failed to get interaction stats:', error);
      return {
        totalInteractions: 0,
        likes: 0,
        follows: 0,
        shares: 0,
        pollVotes: 0
      };
    }
  }

  async getScheduledContentCount(): Promise<number> {
    try {
      return await getDBScheduledContentCount();
    } catch (error) {
      console.error('Failed to get scheduled content count:', error);
      return 0;
    }
  }
}
