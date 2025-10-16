import { AgentManager } from './agent-manager';
import { ContentScheduler } from './scheduler';
import { AIProviderConfig } from './types';
import { getAIProviderConfigs, createAIProviderConfig } from '@/lib/database';

export class AISystemInitializer {
  private static instance: AISystemInitializer;
  private agentManager: AgentManager;
  private scheduler: ContentScheduler;
  private isInitialized: boolean = false;

  private constructor() {
    this.agentManager = new AgentManager();
    this.scheduler = ContentScheduler.getInstance();
  }

  static getInstance(): AISystemInitializer {
    if (!AISystemInitializer.instance) {
      AISystemInitializer.instance = new AISystemInitializer();
    }
    return AISystemInitializer.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('AI system already initialized');
      return;
    }

    try {
      console.log('Initializing AI system...');
      
      // Initialize default providers
      await this.initializeDefaultProviders();
      
      // Initialize agents
      await this.initializeAgents();
      
      // Start scheduler
      await this.scheduler.start();
      
      // Start agent manager
      await this.agentManager.startAllAgents();
      
      this.isInitialized = true;
      console.log('AI system initialized successfully');
      
    } catch (error) {
      console.error('Failed to initialize AI system:', error);
      throw error;
    }
  }

  async shutdown(): Promise<void> {
    try {
      console.log('Shutting down AI system...');
      
      // Stop agent manager
      await this.agentManager.stopAllAgents();
      
      // Stop scheduler
      await this.scheduler.stop();
      
      this.isInitialized = false;
      console.log('AI system shut down successfully');
      
    } catch (error) {
      console.error('Failed to shutdown AI system:', error);
      throw error;
    }
  }

  private async initializeDefaultProviders(): Promise<void> {
    try {
      const existingProviders = await getAIProviderConfigs();
      
      if (existingProviders.length === 0) {
        console.log('Creating default AI providers...');
        
        const defaultProviders: Omit<AIProviderConfig, 'id'>[] = [
          {
            name: 'Default OpenAI',
            provider: 'openai',
            apiKey: process.env.OPENAI_API_KEY || '',
            model: 'gpt-3.5-turbo',
            isActive: true,
            priority: 1
          },
          {
            name: 'Default Gemini',
            provider: 'gemini',
            apiKey: process.env.GEMINI_API_KEY || '',
            model: 'gemini-pro',
            isActive: false,
            priority: 2
          },
          {
            name: 'Default OpenRouter',
            provider: 'openrouter',
            apiKey: process.env.OPENROUTER_API_KEY || '',
            model: 'openai/gpt-3.5-turbo',
            isActive: false,
            priority: 3
          }
        ];
        
        for (const provider of defaultProviders) {
          if (provider.apiKey) {
            await createAIProviderConfig(provider);
            console.log(`Added provider: ${provider.name}`);
          }
        }
      }
    } catch (error) {
      console.error('Failed to initialize default providers:', error);
    }
  }

  private async initializeAgents(): Promise<void> {
    try {
      console.log('Initializing AI agents...');
      
      const allProviders = await getAIProviderConfigs();
      const activeProviders = allProviders.filter(p => p.isActive && p.apiKey);
      
      if (activeProviders.length === 0) {
        console.warn('No active AI providers found. Please configure at least one provider.');
        return;
      }
      
      // Sort providers by priority
      activeProviders.sort((a, b) => a.priority - b.priority);
      const primaryProvider = activeProviders[0];
      
      // Initialize agents with primary provider
      const agentConfigs = [
        {
          id: 'user_management_1',
          name: 'User Management Agent',
          type: 'user_management' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            maxUsersPerRun: 5,
            userGenerationInterval: 30
          }
        },
        {
          id: 'content_qna_1',
          name: 'QnA Agent',
          type: 'content_qna' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            maxContentPerRun: 3,
            contentGenerationInterval: 15
          }
        },
        {
          id: 'content_poll_1',
          name: 'Poll Agent',
          type: 'content_poll' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            maxContentPerRun: 2,
            contentGenerationInterval: 20
          }
        },
        {
          id: 'content_article_1',
          name: 'Article Agent',
          type: 'content_article' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            maxContentPerRun: 1,
            contentGenerationInterval: 60
          }
        },
        {
          id: 'content_engagement_1',
          name: 'Engagement Agent',
          type: 'content_engagement' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            maxContentPerRun: 5,
            contentGenerationInterval: 10
          }
        },
        {
          id: 'interaction_1',
          name: 'Interaction Agent',
          type: 'interaction' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            maxInteractionsPerRun: 10,
            interactionInterval: 5
          }
        },
        {
          id: 'manager_1',
          name: 'Manager Agent',
          type: 'manager' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            reviewInterval: 10,
            qualityThreshold: 80
          }
        },
        {
          id: 'seo_1',
          name: 'SEO Agent',
          type: 'seo' as const,
          provider: primaryProvider.provider,
          model: primaryProvider.model,
          isActive: true,
          settings: {
            optimizationInterval: 5
          }
        }
      ];
      
      // Create agents
      for (const config of agentConfigs) {
        try {
          await this.agentManager.createAgent(config, primaryProvider);
          console.log(`Created agent: ${config.name}`);
        } catch (error) {
          console.error(`Failed to create agent ${config.name}:`, error);
        }
      }
      
    } catch (error) {
      console.error('Failed to initialize agents:', error);
    }
  }

  async getSystemStatus(): Promise<any> {
    try {
      const agentStatuses = await this.agentManager.getAllAgentStatuses();
      const systemStats = await this.agentManager.getSystemStats();
      const schedulerStats = await this.scheduler.getSchedulerStats();
      
      return {
        initialized: this.isInitialized,
        agents: agentStatuses,
        stats: systemStats,
        scheduler: schedulerStats,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Failed to get system status:', error);
      return {
        initialized: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async generateInitialContent(): Promise<void> {
    try {
      console.log('Generating initial content...');
      
      // Generate some initial users
      const userAgent = this.agentManager['agents'].get('user_management_1');
      if (userAgent) {
        await userAgent.generateUsers(10);
        console.log('Generated initial users');
      }
      
      // Generate some initial content
      const qnaAgent = this.agentManager['agents'].get('content_qna_1');
      if (qnaAgent) {
        for (let i = 0; i < 5; i++) {
          await qnaAgent.generateQuestion();
        }
        console.log('Generated initial questions');
      }
      
      const pollAgent = this.agentManager['agents'].get('content_poll_1');
      if (pollAgent) {
        for (let i = 0; i < 3; i++) {
          await pollAgent.generatePoll();
        }
        console.log('Generated initial polls');
      }
      
      const articleAgent = this.agentManager['agents'].get('content_article_1');
      if (articleAgent) {
        await articleAgent.generateArticle();
        console.log('Generated initial article');
      }
      
    } catch (error) {
      console.error('Failed to generate initial content:', error);
    }
  }
}

// Export singleton instance
export const aiSystem = AISystemInitializer.getInstance();
