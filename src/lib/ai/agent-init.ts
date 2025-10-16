import { getAIAgents, createAIAgent } from '@/lib/database';

export interface AgentConfig {
  name: string;
  type: 'user_management' | 'content_qna' | 'content_poll' | 'content_article' | 'content_engagement' | 'interaction' | 'manager' | 'seo';
  description: string;
  config: {
    interval: number;
    batchSize: number;
    enabledFeatures: string[];
  };
}

const defaultAgents: AgentConfig[] = [
  {
    name: 'User Management Agent',
    type: 'user_management',
    description: 'Creates realistic user profiles with authentic names, bios, and profile pictures from global communities',
    config: {
      interval: 15, // 15 minutes for quality user creation
      batchSize: 1, // One high-quality user at a time
      enabledFeatures: ['create_users', 'generate_avatars', 'assign_interests', 'multilingual_profiles']
    }
  },
  {
    name: 'QnA Content Agent',
    type: 'content_qna',
    description: 'Generates highly researched forum-style questions and answers based on real Quora, Reddit, and X discussions',
    config: {
      interval: 20, // 20 minutes for thorough research
      batchSize: 1, // One highly researched content at a time
      enabledFeatures: ['generate_questions', 'generate_answers', 'add_tags', 'research_sources', 'humanize_content']
    }
  },
  {
    name: 'Poll Content Agent',
    type: 'content_poll',
    description: 'Creates engaging polls based on real podcast industry trends and community interests',
    config: {
      interval: 15, // 15 minutes for research
      batchSize: 1, // One well-researched poll at a time
      enabledFeatures: ['generate_polls', 'add_options', 'schedule_polls', 'trend_research']
    }
  },
  {
    name: 'Article Content Agent',
    type: 'content_article',
    description: 'Writes detailed long-form articles about podcast news, industry trends, and community updates with extensive research',
    config: {
      interval: 30, // 30 minutes for comprehensive articles
      batchSize: 1, // One detailed article at a time
      enabledFeatures: ['write_articles', 'add_metadata', 'optimize_seo', 'industry_research', 'detailed_analysis']
    }
  },
  {
    name: 'Engagement Agent',
    type: 'content_engagement',
    description: 'Generates human-like comments, replies, and expands existing content with real opinions and emotions',
    config: {
      interval: 10, // 10 minutes for thoughtful engagement
      batchSize: 1, // One meaningful engagement at a time
      enabledFeatures: ['generate_comments', 'reply_to_posts', 'expand_answers', 'add_emotions', 'human_opinions']
    }
  },
  {
    name: 'Interaction Agent',
    type: 'interaction',
    description: 'Posts content and performs realistic human-like activities with natural timing and behavior patterns',
    config: {
      interval: 25, // 25 minutes for natural interaction patterns
      batchSize: 1, // One natural interaction at a time
      enabledFeatures: ['post_content', 'like_posts', 'comment_on_posts', 'schedule_activities', 'natural_timing']
    }
  },
  {
    name: 'Manager Agent',
    type: 'manager',
    description: 'Strict content quality manager that thoroughly reviews, improves, and ensures human-like quality of all content',
    config: {
      interval: 5, // 5 minutes for thorough review
      batchSize: 1, // One content review at a time for maximum quality
      enabledFeatures: ['review_content', 'improve_quality', 'fix_issues', 'monitor_agents', 'quality_control', 'strict_verification', 'humanize_check']
    } as any
  },
  {
    name: 'SEO Agent',
    type: 'seo',
    description: 'Optimizes all content with comprehensive metadata, schema markup, and advanced SEO for maximum Google indexing',
    config: {
      interval: 10, // 10 minutes for thorough SEO optimization
      batchSize: 1, // One comprehensive SEO optimization at a time
      enabledFeatures: ['generate_metadata', 'add_schema_markup', 'optimize_keywords', 'create_canonical_tags', 'advanced_seo', 'indexing_optimization']
    }
  }
];

export async function initializeDefaultAgents(): Promise<void> {
  try {
    // Check if agents already exist
    const existingAgents = await getAIAgents();
    
    if (existingAgents.length > 0) {
      console.log('AI agents already exist, skipping initialization');
      return;
    }
    
    console.log('Initializing default AI agents...');
    
    // Create default agents
    for (const agentConfig of defaultAgents) {
      const agentData = {
        ...agentConfig,
        isActive: false,
        status: 'idle',
        stats: {
          totalRuns: 0,
          successfulRuns: 0,
          failedRuns: 0,
          itemsCreated: 0
        }
      };
      
      const result = await createAIAgent(agentData);
      if (result.success) {
        console.log(`Created agent: ${agentConfig.name}`);
      } else {
        console.error(`Failed to create agent ${agentConfig.name}:`, result.error);
      }
    }
    
    console.log('Default AI agents initialized successfully');
    
  } catch (error) {
    console.error('Error initializing default agents:', error);
    throw error;
  }
}

export async function getAgentStats(): Promise<any> {
  try {
    const allAgents = await getAIAgents();
    
    let totalAgents = 0;
    let activeAgents = 0;
    let totalRuns = 0;
    let totalItemsCreated = 0;
    let totalErrors = 0;
    
    const agents: any[] = [];
    
    allAgents.forEach(agent => {
      totalAgents++;
      if (agent.isActive) activeAgents++;
      
      const agentData = {
        id: agent.id,
        name: agent.name,
        type: agent.type,
        isActive: agent.isActive,
        status: agent.status || 'idle',
        stats: agent.stats || {
          totalRuns: 0,
          successfulRuns: 0,
          failedRuns: 0,
          itemsCreated: 0
        }
      };
      
      agents.push(agentData);
      
      if (agent.stats) {
        totalRuns += agent.stats.totalRuns || 0;
        totalItemsCreated += agent.stats.itemsCreated || 0;
        totalErrors += agent.stats.failedRuns || 0;
      }
    });
    
    return {
      totalAgents,
      activeAgents,
      totalRuns,
      totalItemsCreated,
      totalErrors,
      successRate: totalRuns > 0 ? ((totalRuns - totalErrors) / totalRuns * 100).toFixed(1) : 0,
      agents: agents as any[]
    };
    
  } catch (error) {
    console.error('Error getting agent stats:', error);
    throw error;
  }
}
