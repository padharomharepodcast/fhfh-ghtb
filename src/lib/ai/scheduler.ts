import { 
    logAgentActivity, 
    createGeneratedContent, 
    updateGeneratedContent, 
    getGeneratedContent, 
    getAIProviderConfigs,
    scheduleContentInDB,
    getDueScheduledContent,
    updateSchedulerStatus,
    publishScheduledContent,
    getDBScheduledContentCount,
    getDBScheduledContent,
    getDBSchedulerStats,
    cancelDBScheduledContent,
    rescheduleDBScheduledContent
} from '@/lib/database';
import { GeneratedContent, ContentScheduler as ContentSchedulerType } from './types';

export class ContentScheduler {
  private static instance: ContentScheduler;
  private isRunning: boolean = false;
  private intervalId: NodeJS.Timeout | null = null;

  private constructor() {}

  static getInstance(): ContentScheduler {
    if (!ContentScheduler.instance) {
      ContentScheduler.instance = new ContentScheduler();
    }
    return ContentScheduler.instance;
  }

  async start(): Promise<void> {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('Content scheduler started');
    
    // Run every minute
    this.intervalId = setInterval(async () => {
      await this.processScheduledContent();
    }, 60000);
    
    // Process immediately
    await this.processScheduledContent();
  }

  async stop(): Promise<void> {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    
    console.log('Content scheduler stopped');
  }

  async scheduleContent(content: GeneratedContent, userId: string, delayMinutes?: number): Promise<string> {
    try {
      const scheduledTime = this.calculateScheduledTime(delayMinutes);
      
      const scheduler: ContentSchedulerType = {
        id: `scheduler_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        contentId: content.id,
        userId,
        scheduledFor: scheduledTime,
        status: 'pending',
        retryCount: 0,
        maxRetries: 3
      };

      const schedulerId = await scheduleContentInDB(scheduler);

      console.log(`Content scheduled for ${scheduledTime.toISOString()}`);
      return schedulerId;
    } catch (error) {
      console.error('Failed to schedule content:', error);
      throw error;
    }
  }

  async scheduleBulkContent(contentList: GeneratedContent[], userIds: string[], options?: {
    minDelayMinutes?: number;
    maxDelayMinutes?: number;
    spreadHours?: number;
  }): Promise<string[]> {
    const scheduledIds: string[] = [];
    const { minDelayMinutes = 2, maxDelayMinutes = 120, spreadHours = 24 } = options || {};
    
    for (let i = 0; i < contentList.length; i++) {
      const content = contentList[i];
      const userId = userIds[i % userIds.length];
      
      // Calculate delay with some randomness
      const baseDelay = minDelayMinutes + (i * (maxDelayMinutes - minDelayMinutes) / contentList.length);
      const randomDelay = baseDelay + (Math.random() - 0.5) * (maxDelayMinutes - minDelayMinutes) * 0.2;
      const delayMinutes = Math.max(minDelayMinutes, Math.min(maxDelayMinutes, randomDelay));
      
      try {
        const schedulerId = await this.scheduleContent(content, userId, delayMinutes);
        scheduledIds.push(schedulerId);
      } catch (error) {
        console.error(`Failed to schedule content ${i}:`, error);
      }
    }
    
    return scheduledIds;
  }

  private async processScheduledContent(): Promise<void> {
    try {
      const dueContent = await getDueScheduledContent(10);
      
      for (const scheduler of dueContent) {
        try {
          await publishScheduledContent(scheduler);
          
          await updateSchedulerStatus(scheduler.id, 'completed', { completedAt: new Date() });
          
          console.log(`Content published: ${scheduler.contentId}`);
          
        } catch (error) {
          console.error('Failed to publish content:', error);
          
          const newRetryCount = scheduler.retryCount + 1;
          if (newRetryCount >= scheduler.maxRetries) {
            await updateSchedulerStatus(scheduler.id, 'failed', { 
              error: error instanceof Error ? error.message : 'Unknown error',
              failedAt: new Date()
            });
          } else {
            const retryDelay = newRetryCount * 5;
            const retryTime = new Date(Date.now() + (retryDelay * 60 * 1000));
            
            await updateSchedulerStatus(scheduler.id, 'pending', {
              retryCount: newRetryCount,
              scheduledFor: retryTime
            });
          }
        }
        
        await this.delay(1000);
      }
      
    } catch (error) {
      console.error('Error processing scheduled content:', error);
    }
  }


  private calculateScheduledTime(delayMinutes?: number): Date {
    const now = new Date();
    
    if (delayMinutes) {
      return new Date(now.getTime() + (delayMinutes * 60 * 1000));
    }
    
    // Random delay between 2 minutes and 2 hours
    const minDelay = 2 * 60 * 1000; // 2 minutes
    const maxDelay = 2 * 60 * 60 * 1000; // 2 hours
    const randomDelay = minDelay + Math.random() * (maxDelay - minDelay);
    
    return new Date(now.getTime() + randomDelay);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getScheduledContentCount(): Promise<number> {
    try {
      return await getDBScheduledContentCount();
    } catch (error) {
      console.error('Failed to get scheduled content count:', error);
      return 0;
    }
  }

  async getScheduledContent(limit: number = 20): Promise<any[]> {
    try {
      return await getDBScheduledContent(limit);
    } catch (error) {
      console.error('Failed to get scheduled content:', error);
      return [];
    }
  }

  async getSchedulerStats(): Promise<any> {
    try {
      return await getDBSchedulerStats();
    } catch (error) {
      console.error('Failed to get scheduler stats:', error);
      return {
        pending: 0,
        completed: 0,
        failed: 0,
        total: 0
      };
    }
  }

  async cancelScheduledContent(schedulerId: string): Promise<void> {
    try {
      await cancelDBScheduledContent(schedulerId);
    } catch (error) {
      console.error('Failed to cancel scheduled content:', error);
      throw error;
    }
  }

  async rescheduleContent(schedulerId: string, newDelayMinutes: number): Promise<void> {
    try {
      const newScheduledTime = new Date(Date.now() + (newDelayMinutes * 60 * 1000));
      await rescheduleDBScheduledContent(schedulerId, newScheduledTime);
    } catch (error) {
      console.error('Failed to reschedule content:', error);
      throw error;
    }
  }
}
