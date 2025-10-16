/**
 * Master Controller
 *
 * Top-level controller that manages the entire AI system
 * Coordinates all agents, monitors performance, and ensures natural behavior
 */

import { ContentOrchestrator } from './content-orchestrator';
import { HumanBehaviorEngine } from './human-behavior-engine';
import { QualityControlSystem } from './quality-control';
import { ContentScheduler } from './scheduler';
import { supabaseAdmin } from '@/lib/supabase-admin';

export interface SystemConfig {
  autoStart: boolean;
  operatingHours: {
    start: number; // 0-23
    end: number; // 0-23
  };
  contentGeneration: {
    enabled: boolean;
    questionsPerDay: number;
    articlesPerDay: number;
    pollsPerDay: number;
  };
  engagement: {
    enabled: boolean;
    minEngagementPerContent: number;
    maxEngagementPerContent: number;
  };
  userManagement: {
    enabled: boolean;
    minActiveUsers: number;
    maxActiveUsers: number;
    newUsersPerWeek: number;
  };
  quality: {
    minimumScore: number;
    duplicateThreshold: number;
  };
}

export interface SystemStatus {
  isRunning: boolean;
  uptime: number; // seconds
  components: {
    orchestrator: 'running' | 'stopped' | 'error';
    scheduler: 'running' | 'stopped' | 'error';
    behaviorEngine: 'active' | 'inactive';
    qualityControl: 'active' | 'inactive';
  };
  performance: {
    contentGenerated: number;
    engagementActions: number;
    activeUsers: number;
    averageQuality: number;
  };
  health: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
}

export interface ActivityReport {
  period: 'today' | 'week' | 'month';
  content: {
    questions: number;
    articles: number;
    polls: number;
    total: number;
  };
  engagement: {
    likes: number;
    comments: number;
    answers: number;
    votes: number;
    total: number;
  };
  users: {
    new: number;
    active: number;
    total: number;
  };
  quality: {
    averageScore: number;
    rejected: number;
    duplicates: number;
  };
}

export class MasterController {
  private static instance: MasterController;
  private orchestrator: ContentOrchestrator;
  private behaviorEngine: HumanBehaviorEngine;
  private qualityControl: QualityControlSystem;
  private scheduler: ContentScheduler;

  private config: SystemConfig;
  private startTime: Date | null = null;
  private isRunning: boolean = false;
  private monitoringInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.orchestrator = ContentOrchestrator.getInstance();
    this.behaviorEngine = HumanBehaviorEngine.getInstance();
    this.qualityControl = QualityControlSystem.getInstance();
    this.scheduler = ContentScheduler.getInstance();

    this.config = this.getDefaultConfig();
  }

  static getInstance(): MasterController {
    if (!MasterController.instance) {
      MasterController.instance = new MasterController();
    }
    return MasterController.instance;
  }

  /**
   * Initialize the system
   */
  async initialize(): Promise<void> {
    try {
      console.log('Initializing Master Controller...');

      // Load config from database
      await this.loadConfig();

      // Verify AI users exist
      await this.ensureAIUsers();

      // Initialize components
      await this.initializeComponents();

      console.log('Master Controller initialized successfully');

      // Auto-start if configured
      if (this.config.autoStart) {
        await this.start();
      }

    } catch (error) {
      console.error('Failed to initialize Master Controller:', error);
      throw error;
    }
  }

  /**
   * Start the entire system
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('System already running');
      return;
    }

    try {
      console.log('Starting AI System...');

      this.startTime = new Date();
      this.isRunning = true;

      // Start orchestrator
      if (this.config.contentGeneration.enabled) {
        await this.orchestrator.start();
      }

      // Start monitoring
      this.startMonitoring();

      // Log system start
      await this.logSystemEvent('system_started', {
        config: this.config,
        timestamp: new Date()
      });

      console.log('AI System started successfully');

    } catch (error) {
      console.error('Failed to start system:', error);
      this.isRunning = false;
      throw error;
    }
  }

  /**
   * Stop the entire system
   */
  async stop(): Promise<void> {
    if (!this.isRunning) {
      console.log('System already stopped');
      return;
    }

    try {
      console.log('Stopping AI System...');

      this.isRunning = false;

      // Stop orchestrator
      await this.orchestrator.stop();

      // Stop monitoring
      this.stopMonitoring();

      // Log system stop
      await this.logSystemEvent('system_stopped', {
        uptime: this.getUptime(),
        timestamp: new Date()
      });

      this.startTime = null;

      console.log('AI System stopped successfully');

    } catch (error) {
      console.error('Failed to stop system:', error);
      throw error;
    }
  }

  /**
   * Restart the system
   */
  async restart(): Promise<void> {
    console.log('Restarting AI System...');
    await this.stop();
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
    await this.start();
  }

  /**
   * Get current system status
   */
  async getStatus(): Promise<SystemStatus> {
    const orchestratorStats = await this.orchestrator.getStats();
    const qualityReport = await this.qualityControl.getQualityReport();

    return {
      isRunning: this.isRunning,
      uptime: this.getUptime(),
      components: {
        orchestrator: this.orchestrator.isActive() ? 'running' : 'stopped',
        scheduler: this.isRunning ? 'running' : 'stopped',
        behaviorEngine: this.isRunning ? 'active' : 'inactive',
        qualityControl: this.isRunning ? 'active' : 'inactive'
      },
      performance: {
        contentGenerated: this.getTotalContentGenerated(orchestratorStats),
        engagementActions: this.getTotalEngagement(orchestratorStats),
        activeUsers: orchestratorStats.activeUsers,
        averageQuality: qualityReport.averageQuality
      },
      health: this.calculateSystemHealth(orchestratorStats, qualityReport)
    };
  }

  /**
   * Get activity report
   */
  async getActivityReport(period: 'today' | 'week' | 'month' = 'today'): Promise<ActivityReport> {
    try {
      const cutoffDate = this.getCutoffDate(period);

      const [questions, articles, polls, users, engagement] = await Promise.all([
        this.getContentCount('questions', cutoffDate),
        this.getContentCount('articles', cutoffDate),
        this.getContentCount('polls', cutoffDate),
        this.getUserStats(cutoffDate),
        this.getEngagementStats(cutoffDate)
      ]);

      const qualityReport = await this.qualityControl.getQualityReport();

      return {
        period,
        content: {
          questions,
          articles,
          polls,
          total: questions + articles + polls
        },
        engagement: {
          likes: engagement.likes,
          comments: engagement.comments,
          answers: engagement.answers,
          votes: engagement.votes,
          total: engagement.likes + engagement.comments + engagement.answers + engagement.votes
        },
        users: {
          new: users.newUsers,
          active: users.activeUsers,
          total: users.totalUsers
        },
        quality: {
          averageScore: qualityReport.averageQuality,
          rejected: qualityReport.lowQualityCount,
          duplicates: qualityReport.duplicateCount
        }
      };

    } catch (error) {
      console.error('Error generating activity report:', error);
      throw error;
    }
  }

  /**
   * Update system configuration
   */
  async updateConfig(newConfig: Partial<SystemConfig>): Promise<void> {
    try {
      this.config = { ...this.config, ...newConfig };

      // Apply config changes
      if (newConfig.contentGeneration) {
        await this.orchestrator.updateConfig({
          questionsPerDay: newConfig.contentGeneration.questionsPerDay || this.config.contentGeneration.questionsPerDay,
          articlesPerDay: newConfig.contentGeneration.articlesPerDay || this.config.contentGeneration.articlesPerDay,
          pollsPerDay: newConfig.contentGeneration.pollsPerDay || this.config.contentGeneration.pollsPerDay,
          qualityThreshold: this.config.quality.minimumScore,
          engagementRatio: 0.6,
          diversityScore: 80
        });
      }

      // Save config to database
      await this.saveConfig();

      console.log('Configuration updated successfully');

    } catch (error) {
      console.error('Failed to update configuration:', error);
      throw error;
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): SystemConfig {
    return { ...this.config };
  }

  /**
   * Emergency stop - immediately halt all operations
   */
  async emergencyStop(reason: string): Promise<void> {
    console.error(`EMERGENCY STOP: ${reason}`);

    this.isRunning = false;

    await this.orchestrator.stop();
    this.stopMonitoring();

    await this.logSystemEvent('emergency_stop', {
      reason,
      timestamp: new Date()
    });
  }

  /**
   * Perform health check
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    issues: string[];
    recommendations: string[];
  }> {
    const issues: string[] = [];
    const recommendations: string[] = [];

    try {
      // Check if system is running
      if (!this.isRunning) {
        issues.push('System is not running');
        recommendations.push('Start the system to begin content generation');
      }

      // Check AI users
      const aiUsers = await this.getAIUserCount();
      if (aiUsers < this.config.userManagement.minActiveUsers) {
        issues.push(`Only ${aiUsers} AI users available (minimum: ${this.config.userManagement.minActiveUsers})`);
        recommendations.push('Generate more AI users');
      }

      // Check content quality
      const qualityReport = await this.qualityControl.getQualityReport();
      if (qualityReport.averageQuality < this.config.quality.minimumScore) {
        issues.push(`Average quality ${qualityReport.averageQuality}% is below threshold ${this.config.quality.minimumScore}%`);
        recommendations.push('Improve content generation prompts');
      }

      if (qualityReport.duplicateCount > this.config.quality.duplicateThreshold) {
        issues.push(`Too many duplicate content items: ${qualityReport.duplicateCount}`);
        recommendations.push('Increase content diversity settings');
      }

      // Check recent activity
      const recentActivity = await this.getRecentActivityCount();
      if (recentActivity.content === 0 && this.isRunning) {
        issues.push('No content generated recently');
        recommendations.push('Check orchestrator status and configuration');
      }

      // Determine status
      let status: 'healthy' | 'degraded' | 'unhealthy';
      if (issues.length === 0) {
        status = 'healthy';
      } else if (issues.length <= 2) {
        status = 'degraded';
      } else {
        status = 'unhealthy';
      }

      return { status, issues, recommendations };

    } catch (error) {
      console.error('Health check failed:', error);
      return {
        status: 'unhealthy',
        issues: ['Health check failed'],
        recommendations: ['Check system logs for errors']
      };
    }
  }

  // Private methods

  private getDefaultConfig(): SystemConfig {
    return {
      autoStart: false,
      operatingHours: {
        start: 6,
        end: 23
      },
      contentGeneration: {
        enabled: true,
        questionsPerDay: 5,
        articlesPerDay: 3,
        pollsPerDay: 2
      },
      engagement: {
        enabled: true,
        minEngagementPerContent: 1,
        maxEngagementPerContent: 10
      },
      userManagement: {
        enabled: true,
        minActiveUsers: 10,
        maxActiveUsers: 50,
        newUsersPerWeek: 3
      },
      quality: {
        minimumScore: 70,
        duplicateThreshold: 5
      }
    };
  }

  private async loadConfig(): Promise<void> {
    try {
      const { data, error } = await supabaseAdmin
        .from('system_config')
        .select('*')
        .eq('key', 'master_controller')
        .maybeSingle();

      if (error) throw error;

      if (data && data.value) {
        this.config = { ...this.config, ...data.value };
      }
    } catch (error) {
      console.error('Failed to load config:', error);
    }
  }

  private async saveConfig(): Promise<void> {
    try {
      await supabaseAdmin
        .from('system_config')
        .upsert({
          key: 'master_controller',
          value: this.config,
          updated_at: new Date().toISOString()
        });
    } catch (error) {
      console.error('Failed to save config:', error);
    }
  }

  private async ensureAIUsers(): Promise<void> {
    const count = await this.getAIUserCount();
    if (count < this.config.userManagement.minActiveUsers) {
      console.log(`Creating ${this.config.userManagement.minActiveUsers - count} AI users...`);
      // This will be handled by UserManagementAgent
    }
  }

  private async initializeComponents(): Promise<void> {
    // Components are already initialized via getInstance()
    console.log('All components initialized');
  }

  private startMonitoring(): void {
    // Monitor every 5 minutes
    this.monitoringInterval = setInterval(async () => {
      await this.performMonitoring();
    }, 5 * 60 * 1000);
  }

  private stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  private async performMonitoring(): Promise<void> {
    try {
      const health = await this.healthCheck();

      if (health.status === 'unhealthy') {
        console.error('System health is UNHEALTHY:', health.issues);

        await this.logSystemEvent('health_warning', {
          status: health.status,
          issues: health.issues,
          recommendations: health.recommendations
        });
      }

      // Check operating hours
      const currentHour = new Date().getHours();
      if (this.isRunning) {
        if (currentHour < this.config.operatingHours.start || currentHour >= this.config.operatingHours.end) {
          console.log('Outside operating hours, pausing activities');
          // Don't stop completely, just pause
        }
      }

    } catch (error) {
      console.error('Monitoring error:', error);
    }
  }

  private getUptime(): number {
    if (!this.startTime) return 0;
    return Math.floor((Date.now() - this.startTime.getTime()) / 1000);
  }

  private getTotalContentGenerated(stats: any): number {
    return stats.todayGenerated.questions +
           stats.todayGenerated.articles +
           stats.todayGenerated.polls;
  }

  private getTotalEngagement(stats: any): number {
    return stats.todayEngagement.likes +
           stats.todayEngagement.comments +
           stats.todayEngagement.answers +
           stats.todayEngagement.votes;
  }

  private calculateSystemHealth(orchestratorStats: any, qualityReport: any): SystemStatus['health'] {
    const contentQuality = qualityReport.averageQuality;
    const systemHealth = orchestratorStats.systemHealth;

    if (contentQuality > 85 && systemHealth === 'excellent') return 'excellent';
    if (contentQuality > 75 && (systemHealth === 'excellent' || systemHealth === 'good')) return 'good';
    if (contentQuality > 65) return 'fair';
    if (contentQuality > 50) return 'poor';
    return 'critical';
  }

  private getCutoffDate(period: 'today' | 'week' | 'month'): Date {
    const now = new Date();
    switch (period) {
      case 'today':
        now.setHours(0, 0, 0, 0);
        return now;
      case 'week':
        now.setDate(now.getDate() - 7);
        return now;
      case 'month':
        now.setDate(now.getDate() - 30);
        return now;
    }
  }

  private async getContentCount(type: string, since: Date): Promise<number> {
    try {
      const { count, error } = await supabaseAdmin
        .from(type)
        .select('*', { count: 'exact', head: true })
        .gte('created_at', since.toISOString());

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error(`Error getting ${type} count:`, error);
      return 0;
    }
  }

  private async getUserStats(since: Date): Promise<{ newUsers: number; activeUsers: number; totalUsers: number }> {
    try {
      const [newUsers, totalUsers] = await Promise.all([
        supabaseAdmin.from('users').select('*', { count: 'exact', head: true }).gte('created_at', since.toISOString()),
        supabaseAdmin.from('users').select('*', { count: 'exact', head: true })
      ]);

      return {
        newUsers: newUsers.count || 0,
        activeUsers: 0, // TODO: Calculate based on recent activity
        totalUsers: totalUsers.count || 0
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      return { newUsers: 0, activeUsers: 0, totalUsers: 0 };
    }
  }

  private async getEngagementStats(since: Date): Promise<{
    likes: number;
    comments: number;
    answers: number;
    votes: number;
  }> {
    try {
      const [likes, comments, answers, votes] = await Promise.all([
        supabaseAdmin.from('user_votes').select('*', { count: 'exact', head: true }).gte('created_at', since.toISOString()),
        supabaseAdmin.from('article_comments').select('*', { count: 'exact', head: true }).gte('created_at', since.toISOString()),
        supabaseAdmin.from('answers').select('*', { count: 'exact', head: true }).gte('created_at', since.toISOString()),
        supabaseAdmin.from('poll_votes').select('*', { count: 'exact', head: true }).gte('created_at', since.toISOString())
      ]);

      return {
        likes: likes.count || 0,
        comments: comments.count || 0,
        answers: answers.count || 0,
        votes: votes.count || 0
      };
    } catch (error) {
      console.error('Error getting engagement stats:', error);
      return { likes: 0, comments: 0, answers: 0, votes: 0 };
    }
  }

  private async getAIUserCount(): Promise<number> {
    try {
      // TODO: Add is_ai_generated column to users table
      // For now, return total user count as fallback
      const { count, error } = await supabaseAdmin
        .from('users')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Error getting AI user count:', error);
      return 0;
    }
  }

  private async getRecentActivityCount(): Promise<{ content: number; engagement: number }> {
    const oneHourAgo = new Date();
    oneHourAgo.setHours(oneHourAgo.getHours() - 1);

    const [questions, articles, polls, engagement] = await Promise.all([
      this.getContentCount('questions', oneHourAgo),
      this.getContentCount('articles', oneHourAgo),
      this.getContentCount('polls', oneHourAgo),
      this.getEngagementStats(oneHourAgo)
    ]);

    return {
      content: questions + articles + polls,
      engagement: engagement.likes + engagement.comments + engagement.answers + engagement.votes
    };
  }

  private async logSystemEvent(event: string, data: any): Promise<void> {
    try {
      await supabaseAdmin.from('system_logs').insert({
        event,
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to log system event:', error);
    }
  }
}
