import { UserManagementAgent } from './agents/user-management-agent';
import { ContentQnAAgent } from './agents/content-qna-agent';
import { ContentPollAgent } from './agents/content-poll-agent';
import { ContentArticleAgent } from './agents/content-article-agent';
import { ContentEngagementAgent } from './agents/content-engagement-agent';
import { InteractionAgent } from './agents/interaction-agent';
import { ManagerAgent } from './agents/manager-agent';
import { SEOAgent } from './agents/seo-agent';
import { AIProviderConfig, AgentConfig, GeneratedContent, AgentActivity } from './types';

export class AgentManager {
  private agents: Map<string, any> = new Map();
  private configs: Map<string, AgentConfig> = new Map();
  private isRunning: boolean = false;
  private intervalId: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeAgents();
  }

  private initializeAgents(): void {
    // Initialize with default configurations
    const defaultConfigs: AgentConfig[] = [
      {
        id: 'user_management_1',
        name: 'User Management Agent',
        type: 'user_management',
        provider: 'openai',
        model: 'gpt-3.5-turbo',
        isActive: true,
        settings: {
          maxUsersPerRun: 5,
          userGenerationInterval: 30 // minutes
        }
      },
      {
        id: 'content_qna_1',
        name: 'QnA Agent',
        type: 'content_qna',
        provider: 'openai',
        model: 'gpt-3.5-turbo',
        isActive: true,
        settings: {
          maxContentPerRun: 3,
          contentGenerationInterval: 15 // minutes
        }
      },
      {
        id: 'content_poll_1',
        name: 'Poll Agent',
        type: 'content_poll',
        provider: 'openai',
        model: 'gpt-3.5-turbo',
        isActive: true,
        settings: {
          maxContentPerRun: 2,
          contentGenerationInterval: 20 // minutes
        }
      },
      {
        id: 'content_article_1',
        name: 'Article Agent',
        type: 'content_article',
        provider: 'openai',
        model: 'gpt-4',
        isActive: true,
        settings: {
          maxContentPerRun: 1,
          contentGenerationInterval: 60 // minutes
        }
      },
      {
        id: 'content_engagement_1',
        name: 'Engagement Agent',
        type: 'content_engagement',
        provider: 'openai',
        model: 'gpt-3.5-turbo',
        isActive: true,
        settings: {
          maxContentPerRun: 5,
          contentGenerationInterval: 10 // minutes
        }
      },
      {
        id: 'interaction_1',
        name: 'Interaction Agent',
        type: 'interaction',
        provider: 'openai',
        model: 'gpt-3.5-turbo',
        isActive: true,
        settings: {
          maxInteractionsPerRun: 10,
          interactionInterval: 5 // minutes
        }
      },
      {
        id: 'manager_1',
        name: 'Manager Agent',
        type: 'manager',
        provider: 'openai',
        model: 'gpt-4',
        isActive: true,
        settings: {
          reviewInterval: 10, // minutes
          qualityThreshold: 80
        }
      },
      {
        id: 'seo_1',
        name: 'SEO Agent',
        type: 'seo',
        provider: 'openai',
        model: 'gpt-3.5-turbo',
        isActive: true,
        settings: {
          optimizationInterval: 5 // minutes
        }
      }
    ];

    defaultConfigs.forEach(config => {
      this.configs.set(config.id, config);
    });
  }

  async createAgent(config: AgentConfig, providerConfig: AIProviderConfig): Promise<any> {
    let agent: any;

    switch (config.type) {
      case 'user_management':
        agent = new UserManagementAgent(providerConfig, config.id);
        break;
      case 'content_qna':
        agent = new ContentQnAAgent(providerConfig, config.id);
        break;
      case 'content_poll':
        agent = new ContentPollAgent(providerConfig, config.id);
        break;
      case 'content_article':
        agent = new ContentArticleAgent(providerConfig, config.id);
        break;
      case 'content_engagement':
        agent = new ContentEngagementAgent(providerConfig, config.id);
        break;
      case 'interaction':
        agent = new InteractionAgent(providerConfig, config.id);
        break;
      case 'manager':
        agent = new ManagerAgent(providerConfig, config.id);
        break;
      case 'seo':
        agent = new SEOAgent(providerConfig, config.id);
        break;
      default:
        throw new Error(`Unknown agent type: ${config.type}`);
    }

    this.agents.set(config.id, agent);
    this.configs.set(config.id, config);
    
    return agent;
  }

  async startAgent(agentId: string): Promise<void> {
    const config = this.configs.get(agentId);
    if (!config) {
      throw new Error(`Agent config not found: ${agentId}`);
    }

    config.isActive = true;
    this.configs.set(agentId, config);

    // Start the agent's workflow
    await this.runAgentWorkflow(agentId);
  }

  async stopAgent(agentId: string): Promise<void> {
    const config = this.configs.get(agentId);
    if (!config) {
      throw new Error(`Agent config not found: ${agentId}`);
    }

    config.isActive = false;
    this.configs.set(agentId, config);
  }

  async startAllAgents(): Promise<void> {
    this.isRunning = true;
    
    // Start the main scheduler
    this.intervalId = setInterval(async () => {
      await this.runScheduler();
    }, 60000); // Run every minute

    // Start all active agents
    for (const [agentId, config] of this.configs) {
      if (config.isActive) {
        await this.startAgent(agentId);
      }
    }
  }

  async stopAllAgents(): Promise<void> {
    this.isRunning = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    // Stop all agents
    for (const [agentId] of this.configs) {
      await this.stopAgent(agentId);
    }
  }

  private async runScheduler(): Promise<void> {
    if (!this.isRunning) return;

    try {
      // Check each agent's schedule
      for (const [agentId, config] of this.configs) {
        if (!config.isActive) continue;

        const agent = this.agents.get(agentId);
        if (!agent) continue;

        // Check if it's time to run this agent
        if (this.shouldRunAgent(agentId, config)) {
          await this.runAgentWorkflow(agentId);
        }
      }

      // Run interaction agent for scheduled content
      const interactionAgent = this.agents.get('interaction_1');
      if (interactionAgent) {
        await interactionAgent.executeScheduledContent();
      }

    } catch (error) {
      console.error('Scheduler error:', error);
    }
  }

  private shouldRunAgent(agentId: string, config: AgentConfig): boolean {
    // Simple time-based scheduling
    const now = new Date();
    const lastRun = this.getLastRunTime(agentId);
    
    if (!lastRun) return true;

    const interval = config.settings?.contentGenerationInterval || 
                    config.settings?.userGenerationInterval || 
                    config.settings?.interactionInterval || 
                    config.settings?.reviewInterval || 
                    config.settings?.optimizationInterval || 30;

    const timeSinceLastRun = (now.getTime() - lastRun.getTime()) / (1000 * 60); // minutes
    return timeSinceLastRun >= interval;
  }

  private getLastRunTime(agentId: string): Date | null {
    // This would typically be stored in the database
    // For now, return null to always run
    return null;
  }

  private async runAgentWorkflow(agentId: string): Promise<void> {
    const agent = this.agents.get(agentId);
    const config = this.configs.get(agentId);
    
    if (!agent || !config) return;

    try {
      switch (config.type) {
        case 'user_management':
          await this.runUserManagementWorkflow(agent);
          break;
        case 'content_qna':
          await this.runContentQnAWorkflow(agent);
          break;
        case 'content_poll':
          await this.runContentPollWorkflow(agent);
          break;
        case 'content_article':
          await this.runContentArticleWorkflow(agent);
          break;
        case 'content_engagement':
          await this.runContentEngagementWorkflow(agent);
          break;
        case 'interaction':
          await this.runInteractionWorkflow(agent);
          break;
        case 'manager':
          await this.runManagerWorkflow(agent);
          break;
        case 'seo':
          await this.runSEOWorkflow(agent);
          break;
      }
    } catch (error) {
      console.error(`Error running agent ${agentId}:`, error);
    }
  }

  private async runUserManagementWorkflow(agent: UserManagementAgent): Promise<void> {
    // Generate 1-3 new users
    const userCount = Math.floor(Math.random() * 3) + 1;
    await agent.generateUsers(userCount);
  }

  private async runContentQnAWorkflow(agent: ContentQnAAgent): Promise<void> {
    // Generate 1-2 questions
    const questionCount = Math.floor(Math.random() * 2) + 1;
    for (let i = 0; i < questionCount; i++) {
      await agent.generateQuestion();
    }
  }

  private async runContentPollWorkflow(agent: ContentPollAgent): Promise<void> {
    // Generate 1 poll
    await agent.generatePoll();
  }

  private async runContentArticleWorkflow(agent: ContentArticleAgent): Promise<void> {
    // Generate 1 article
    await agent.generateArticle();
  }

  private async runContentEngagementWorkflow(agent: ContentEngagementAgent): Promise<void> {
    // Generate 2-5 comments
    const commentCount = Math.floor(Math.random() * 4) + 2;
    for (let i = 0; i < commentCount; i++) {
      // This would need existing content to comment on
      // For now, generate a generic comment
      await agent.generateComment('Sample content', 'post');
    }
  }

  private async runInteractionWorkflow(agent: InteractionAgent): Promise<void> {
    // Perform various interactions
    // This would need existing content and users
    // For now, just log the activity
    console.log('Interaction agent running...');
  }

  private async runManagerWorkflow(agent: ManagerAgent): Promise<void> {
    // Review recent content and generate system report
    await agent.coordinateAgentWorkflow();
  }

  private async runSEOWorkflow(agent: SEOAgent): Promise<void> {
    // Optimize recent content
    // This would need existing content to optimize
    console.log('SEO agent running...');
  }

  async getAgentStatus(agentId: string): Promise<any> {
    const config = this.configs.get(agentId);
    const agent = this.agents.get(agentId);
    
    if (!config) {
      throw new Error(`Agent not found: ${agentId}`);
    }

    return {
      id: agentId,
      name: config.name,
      type: config.type,
      isActive: config.isActive,
      isRunning: agent ? true : false,
      lastRun: this.getLastRunTime(agentId),
      nextRun: this.getNextRunTime(agentId, config)
    };
  }

  private getNextRunTime(agentId: string, config: AgentConfig): Date {
    const now = new Date();
    const interval = config.settings?.contentGenerationInterval || 
                    config.settings?.userGenerationInterval || 
                    config.settings?.interactionInterval || 
                    config.settings?.reviewInterval || 
                    config.settings?.optimizationInterval || 30;
    
    return new Date(now.getTime() + (interval * 60 * 1000));
  }

  async getAllAgentStatuses(): Promise<any[]> {
    const statuses: any[] = [];
    
    for (const [agentId, config] of this.configs) {
      statuses.push(await this.getAgentStatus(agentId));
    }
    
    return statuses;
  }

  async getSystemStats(): Promise<any> {
    const stats = {
      totalAgents: this.configs.size,
      activeAgents: 0,
      totalContent: 0,
      totalUsers: 0,
      totalInteractions: 0,
      systemHealth: 'healthy'
    };

    for (const [agentId, config] of this.configs) {
      if (config.isActive) {
        stats.activeAgents++;
      }
    }

    // Get actual counts from database
    try {
      const { getGeneratedContent, getAllUsers, getInteractions } = await import('@/lib/database');
      
      const [allContent, allUsers, allInteractions] = await Promise.all([
        getGeneratedContent(),
        getAllUsers(),
        getInteractions()
      ]);
      
      stats.totalContent = allContent.length;
      stats.totalUsers = allUsers.length;
      stats.totalInteractions = allInteractions.length;
    } catch (error) {
      console.error('Failed to get system stats:', error);
    }

    return stats;
  }
}
