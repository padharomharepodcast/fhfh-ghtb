import { 
  getAIAgents, 
  getAIAgentById, 
  updateAIAgent, 
  getActiveAIAgents, 
  logAgentActivity, 
  createGeneratedContent, 
  getGeneratedContentById, 
  updateGeneratedContent 
} from '@/lib/database';
import { HumanizerAgent } from './agents/humanizer-agent';
import { SEOAgent } from './agents/seo-agent';
import { GeneratedContent } from './types';
import { AgentCoordinator } from './agent-coordinator';
import { QualityControlSystem } from './quality-control';
import { EnhancedInteractionAgent } from './agents/enhanced-interaction-agent';
import { EnhancedUserManagementAgent } from './agents/enhanced-user-management-agent';
import { ContentArticleAgent } from './agents/content-article-agent';
import { ContentQnAAgent } from './agents/content-qna-agent';
import { ContentPollAgent } from './agents/content-poll-agent';
import { ContentEngagementAgent } from './agents/content-engagement-agent';
import { ManagerAgent } from './agents/manager-agent';

export interface EnhancedAgentRunner {
  runAgent(agentId: string): Promise<void>;
  runAllActiveAgents(): Promise<void>;
  scheduleAgentRuns(): void;
  stopScheduler(): void;
  getQualityReport(): Promise<any>;
  getQueueStatus(): Promise<any>;
}

export class EnhancedAIAgentRunner implements EnhancedAgentRunner {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  private coordinator: AgentCoordinator;
  private qualityControl: QualityControlSystem;

  constructor() {
    this.coordinator = AgentCoordinator.getInstance();
    this.qualityControl = QualityControlSystem.getInstance();
  }

  async runAgent(agentId: string): Promise<void> {
    try {
      console.log(`Running enhanced agent: ${agentId}`);
      
      // Get agent data
      const agentData = await getAIAgentById(agentId);
      if (!agentData) {
        throw new Error('Agent not found');
      }
      
      const agentType = agentData.type;
      
      // Use coordinator to manage agent execution
      await this.coordinator.executeAgent(agentId, agentType, async () => {
        // Update agent status to running
        await updateAIAgent(agentId, {
          status: 'running',
          lastRun: new Date()
        });
        
        // Generate content based on agent type with quality control
        const generatedContent = await this.generateQualityContentForAgent(agentType, 1, agentId);
        
        // Update agent stats
        const newStats = {
          totalRuns: (agentData.stats?.totalRuns || 0) + 1,
          successfulRuns: (agentData.stats?.successfulRuns || 0) + generatedContent.length,
          itemsCreated: (agentData.stats?.itemsCreated || 0) + generatedContent.length,
          lastRun: new Date()
        };
        
        await updateAIAgent(agentId, {
          status: 'idle',
          stats: newStats
        });
        
        await logAgentActivity(agentId, 'agent_completed', {
          contentGenerated: generatedContent.length,
          qualityScores: generatedContent.map(c => c.qualityScore || 0)
        });
      });
      
    } catch (error) {
      console.error(`Error running enhanced agent ${agentId}:`, error);
      
      // Update agent status to idle on error
      await updateAIAgent(agentId, {
        status: 'idle',
        lastError: error instanceof Error ? error.message : 'Unknown error'
      });
      
      await logAgentActivity(agentId, 'agent_failed', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      throw error;
    }
  }

  async runAllActiveAgents(): Promise<void> {
    try {
      console.log('Running all active enhanced agents...');
      
      // Get all active agents
      const activeAgents = await getActiveAIAgents();
      
      if (activeAgents.length === 0) {
        console.log('No active agents found');
        return;
      }
      
      console.log(`Found ${activeAgents.length} active agents`);
      
      // Use coordinator to manage all agents
      const agentPromises = activeAgents.map(agent => 
        this.runAgent(agent.id)
      );
      
      await Promise.all(agentPromises);
      
      console.log('All active enhanced agents completed');
      
    } catch (error) {
      console.error('Error running all active enhanced agents:', error);
    }
  }

  scheduleAgentRuns(): void {
    if (this.isRunning) {
      console.log('Agent scheduler is already running');
      return;
    }
    
    this.isRunning = true;
    console.log('Starting enhanced agent scheduler...');
    
    // Run agents every 5 minutes with coordination
    this.intervalId = setInterval(async () => {
      try {
        await this.runAllActiveAgents();
      } catch (error) {
        console.error('Error in scheduled agent run:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes
  }

  stopScheduler(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('Enhanced agent scheduler stopped');
  }

  private async generateQualityContentForAgent(agentType: string, count: number, agentId: string): Promise<GeneratedContent[]> {
    const generatedContent: GeneratedContent[] = [];
    
    for (let i = 0; i < count; i++) {
      try {
        let content: GeneratedContent | null = null;
        
        // Generate content based on agent type
        switch (agentType) {
          case 'user_management':
            content = await this.generateUserContent(agentId);
            break;
          case 'content_article':
            content = await this.generateArticleContent(agentId);
            break;
          case 'content_qna':
            content = await this.generateQnAContent(agentId);
            break;
          case 'content_poll':
            content = await this.generatePollContent(agentId);
            break;
          case 'content_engagement':
            content = await this.generateEngagementContent(agentId);
            break;
          case 'interaction':
            content = await this.generateInteractionContent(agentId);
            break;
          case 'manager':
            content = await this.generateManagerContent(agentId);
            break;
          case 'seo':
            content = await this.generateSEOContent(agentId);
            break;
          case 'humanizer':
            content = await this.generateHumanizerContent(agentId);
            break;
          default:
            console.warn(`Unknown agent type: ${agentType}`);
            continue;
        }
        
        if (content) {
          // Apply quality control
          const qualityResult = await this.qualityControl.shouldApproveContent(content);
          
          if (qualityResult.approved) {
            content.qualityScore = qualityResult.metrics.overallScore;
            content.qualityMetrics = qualityResult.metrics;
            
            // Store approved content
            const result = await createGeneratedContent(content);
            if (result.success) {
              generatedContent.push(content);
              console.log(`Generated quality content for ${agentType}: ${qualityResult.metrics.overallScore}% quality`);
            }
          } else {
            console.log(`Content rejected for ${agentType}: ${qualityResult.reason}`);
            await logAgentActivity(agentId, 'content_rejected', {
              reason: qualityResult.reason,
              metrics: qualityResult.metrics
            });
          }
        }
        
        // Add delay between content generation
        await this.delay(2000);
        
      } catch (error) {
        console.error(`Error generating content for ${agentType}:`, error);
      }
    }
    
    return generatedContent;
  }

  private async generateUserContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new EnhancedUserManagementAgent({}, agentId);
      const users = await agent.generateRealisticUsers(1);
      
      if (users.length > 0) {
        return {
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'user',
          title: `New User: ${users[0].name}`,
          content: `Created realistic user profile: ${users[0].name} (${users[0].age} years old, ${users[0].profession})`,
          tags: users[0].interests,
          metadata: {
            userProfile: users[0],
            agentType: 'user_management'
          },
          agentId,
          agentType: 'user_management',
          status: 'generated',
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
    } catch (error) {
      console.error('Error generating user content:', error);
    }
    return null;
  }

  private async generateArticleContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new ContentArticleAgent({}, agentId);
      const article = await agent.generateArticle();
      return article;
    } catch (error) {
      console.error('Error generating article content:', error);
    }
    return null;
  }

  private async generateQnAContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new ContentQnAAgent({}, agentId);
      const qna = await agent.generateQnA();
      return qna;
    } catch (error) {
      console.error('Error generating QnA content:', error);
    }
    return null;
  }

  private async generatePollContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new ContentPollAgent({}, agentId);
      const poll = await agent.generatePoll();
      return poll;
    } catch (error) {
      console.error('Error generating poll content:', error);
    }
    return null;
  }

  private async generateEngagementContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new ContentEngagementAgent({}, agentId);
      const engagement = await agent.generateEngagement();
      return engagement;
    } catch (error) {
      console.error('Error generating engagement content:', error);
    }
    return null;
  }

  private async generateInteractionContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new EnhancedInteractionAgent({}, agentId);
      await agent.performIntelligentInteractions();
      
      return {
        id: `interaction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'interaction',
        title: 'Intelligent Interactions Performed',
        content: 'Performed human-like interactions with existing content',
        tags: ['interaction', 'engagement', 'human-like'],
        metadata: {
          agentType: 'interaction',
          interactionType: 'intelligent'
        },
        agentId,
        agentType: 'interaction',
        status: 'generated',
        createdAt: new Date(),
        updatedAt: new Date()
      };
    } catch (error) {
      console.error('Error generating interaction content:', error);
    }
    return null;
  }

  private async generateManagerContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new ManagerAgent({}, agentId);
      await agent.coordinateAgentWorkflow();
      
      return {
        id: `manager_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'management',
        title: 'Agent Workflow Coordinated',
        content: 'Coordinated agent workflow and quality control',
        tags: ['management', 'coordination', 'quality'],
        metadata: {
          agentType: 'manager',
          action: 'workflow_coordination'
        },
        agentId,
        agentType: 'manager',
        status: 'generated',
        createdAt: new Date(),
        updatedAt: new Date()
      };
    } catch (error) {
      console.error('Error generating manager content:', error);
    }
    return null;
  }

  private async generateSEOContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new SEOAgent({}, agentId);
      const seoContent = await agent.optimizeContent();
      return seoContent;
    } catch (error) {
      console.error('Error generating SEO content:', error);
    }
    return null;
  }

  private async generateHumanizerContent(agentId: string): Promise<GeneratedContent | null> {
    try {
      const agent = new HumanizerAgent({}, agentId);
      const humanizedContent = await agent.humanizeContent();
      return humanizedContent;
    } catch (error) {
      console.error('Error generating humanizer content:', error);
    }
    return null;
  }

  async getQualityReport(): Promise<any> {
    return await this.qualityControl.getQualityReport();
  }

  async getQueueStatus(): Promise<any> {
    return await this.coordinator.getQueueStatus();
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const enhancedAgentRunner = new EnhancedAIAgentRunner();
