import { AgentConfig } from './types';

// Simplified agent configuration with only 8 essential agents
// Separated into Content Generation and Interaction categories

export const SIMPLIFIED_AGENTS: AgentConfig[] = [
  // ===== CONTENT GENERATION AGENTS =====
  {
    id: 'content_article_1',
    name: 'Article Generator',
    type: 'content_article',
    description: 'Generates high-quality, unique articles with proper research and human-like writing',
    isActive: true,
    config: {
      interval: 60, // 1 hour - less frequent for quality
      batchSize: 1, // One article at a time for quality
      maxContentPerRun: 1,
      qualityThreshold: 80,
      enabledFeatures: ['research', 'humanization', 'uniqueness_check', 'quality_control']
    }
  },
  {
    id: 'content_qna_1',
    name: 'Q&A Generator',
    type: 'content_qna',
    description: 'Creates thoughtful questions and answers for forum discussions',
    isActive: true,
    config: {
      interval: 45, // 45 minutes
      batchSize: 1,
      maxContentPerRun: 2,
      qualityThreshold: 75,
      enabledFeatures: ['question_generation', 'answer_creation', 'topic_research']
    }
  },
  {
    id: 'content_poll_1',
    name: 'Poll Creator',
    type: 'content_poll',
    description: 'Generates engaging polls and surveys for community interaction',
    isActive: true,
    config: {
      interval: 90, // 1.5 hours
      batchSize: 1,
      maxContentPerRun: 1,
      qualityThreshold: 70,
      enabledFeatures: ['poll_creation', 'option_generation', 'engagement_optimization']
    }
  },
  {
    id: 'user_management_1',
    name: 'User Creator',
    type: 'user_management',
    description: 'Creates realistic, detailed user profiles with authentic characteristics',
    isActive: true,
    config: {
      interval: 120, // 2 hours - less frequent
      batchSize: 1,
      maxContentPerRun: 1,
      qualityThreshold: 85,
      enabledFeatures: ['realistic_profiles', 'demographic_diversity', 'authentic_data']
    }
  },

  // ===== INTERACTION AGENTS =====
  {
    id: 'minimal_interaction_1',
    name: 'Minimal Interactor',
    type: 'minimal_interaction',
    description: 'Performs very minimal, natural interactions - 1-2 comments per day maximum',
    isActive: true,
    config: {
      interval: 180, // 3 hours - very infrequent
      batchSize: 1,
      maxContentPerRun: 1,
      qualityThreshold: 90,
      enabledFeatures: ['minimal_activity', 'natural_timing', 'selective_engagement', 'realistic_responses'],
      activityLimits: {
        maxCommentsPerDay: 2,
        maxLikesPerDay: 5,
        maxAnswersPerDay: 1,
        maxSharesPerDay: 1,
        articleCommentRatio: 10 // 1 in 10 articles get comments
      }
    }
  },
  {
    id: 'content_engagement_1',
    name: 'Engagement Booster',
    type: 'content_engagement',
    description: 'Adds thoughtful comments and expands existing content with real opinions',
    isActive: true,
    config: {
      interval: 75, // 1.25 hours
      batchSize: 1,
      maxContentPerRun: 1,
      qualityThreshold: 80,
      enabledFeatures: ['thoughtful_comments', 'content_expansion', 'opinion_sharing']
    }
  },

  // ===== QUALITY CONTROL AGENTS =====
  {
    id: 'manager_1',
    name: 'Quality Manager',
    type: 'manager',
    description: 'Reviews and ensures all content meets quality standards before approval',
    isActive: true,
    config: {
      interval: 30, // 30 minutes - frequent quality checks
      batchSize: 1,
      maxContentPerRun: 1,
      qualityThreshold: 95,
      enabledFeatures: ['quality_review', 'content_approval', 'uniqueness_check', 'standards_enforcement']
    }
  },
  {
    id: 'seo_1',
    name: 'SEO Optimizer',
    type: 'seo',
    description: 'Optimizes approved content with SEO metadata and search optimization',
    isActive: true,
    config: {
      interval: 45, // 45 minutes
      batchSize: 1,
      maxContentPerRun: 1,
      qualityThreshold: 85,
      enabledFeatures: ['seo_optimization', 'metadata_generation', 'keyword_optimization', 'search_visibility']
    }
  }
];

// Agent categories for better organization
export const AGENT_CATEGORIES = {
  CONTENT_GENERATION: [
    'content_article_1',
    'content_qna_1', 
    'content_poll_1',
    'user_management_1'
  ],
  INTERACTION: [
    'minimal_interaction_1',
    'content_engagement_1'
  ],
  QUALITY_CONTROL: [
    'manager_1',
    'seo_1'
  ]
};

// Agent priorities (lower number = higher priority)
export const AGENT_PRIORITIES = {
  'manager': 1,      // Highest priority - quality control
  'seo': 2,          // SEO optimization
  'content_article': 3,  // Article generation
  'content_qna': 4,      // Q&A generation
  'content_poll': 5,     // Poll creation
  'content_engagement': 6, // Engagement
  'user_management': 7,   // User creation
  'minimal_interaction': 8 // Lowest priority - minimal interaction
};

// Activity configuration for minimal interaction
export const MINIMAL_ACTIVITY_CONFIG = {
  dailyLimits: {
    comments: 2,
    likes: 5,
    answers: 1,
    shares: 1
  },
  contentPreferences: {
    articles: {
      likeChance: 0.8,      // 80% chance to like
      commentChance: 0.1,   // 10% chance to comment (1 in 10)
      commentRatio: 10      // 1 in 10 articles get comments
    },
    questions: {
      answerChance: 0.3,    // 30% chance to answer
      likeChance: 0.5       // 50% chance to like
    },
    polls: {
      voteChance: 0.4,      // 40% chance to vote
      commentChance: 0.2    // 20% chance to comment
    }
  },
  timing: {
    minDelay: 30000,        // 30 seconds minimum delay
    maxDelay: 300000,       // 5 minutes maximum delay
    activitySpread: 'random' // Random timing
  },
  personalities: [
    'casual',
    'thoughtful', 
    'enthusiastic',
    'minimal'
  ]
};

// Function to get agent by category
export function getAgentsByCategory(category: keyof typeof AGENT_CATEGORIES): AgentConfig[] {
  const agentIds = AGENT_CATEGORIES[category];
  return SIMPLIFIED_AGENTS.filter(agent => agentIds.includes(agent.id));
}

// Function to get content generation agents
export function getContentGenerationAgents(): AgentConfig[] {
  return getAgentsByCategory('CONTENT_GENERATION');
}

// Function to get interaction agents
export function getInteractionAgents(): AgentConfig[] {
  return getAgentsByCategory('INTERACTION');
}

// Function to get quality control agents
export function getQualityControlAgents(): AgentConfig[] {
  return getAgentsByCategory('QUALITY_CONTROL');
}

// Function to initialize simplified agents
export async function initializeSimplifiedAgents(): Promise<void> {
  try {
    console.log('Initializing simplified agent configuration...');
    
    // Clear existing agents (in a real implementation, you'd update the database)
    console.log('Clearing existing agents...');
    
    // Initialize new simplified agents
    console.log('Initializing 8 simplified agents...');
    
    SIMPLIFIED_AGENTS.forEach(agent => {
      console.log(`- ${agent.name} (${agent.type})`);
    });
    
    console.log('Simplified agent configuration initialized successfully!');
    console.log(`Total agents: ${SIMPLIFIED_AGENTS.length}`);
    console.log(`Content Generation: ${getContentGenerationAgents().length}`);
    console.log(`Interaction: ${getInteractionAgents().length}`);
    console.log(`Quality Control: ${getQualityControlAgents().length}`);
    
  } catch (error) {
    console.error('Error initializing simplified agents:', error);
    throw error;
  }
}
