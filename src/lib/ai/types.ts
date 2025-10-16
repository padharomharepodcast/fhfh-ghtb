// AI Agent Types and Interfaces

export type AIProvider = 'openai' | 'gemini' | 'openrouter' | 'grok' | 'anthropic' | 'free_models';

export interface AIProviderConfig {
  id: string;
  name: string;
  provider: AIProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
  isActive: boolean;
  priority: number;
  usage?: {
    requests: number;
    tokens: number;
    cost: number;
  };
  lastUsed?: Date;
  status?: 'connected' | 'disconnected' | 'error';
  isFreeModel?: boolean;
  backupProvider?: boolean;
}

// Free models configuration
export const FREE_MODELS = [
  'nvidia/nemotron-nano-9b-v2:free',
  'deepseek/deepseek-chat-v3.1:free',
  'openai/gpt-oss-120b:free',
  'openai/gpt-oss-20b:free',
  'z-ai/glm-4.5-air:free',
  'qwen/qwen3-coder:free',
  'moonshotai/kimi-k2:free',
  'cognitivecomputations/dolphin-mistral-24b-venice-edition:free',
  'google/gemma-3n-e2b-it:free',
  'tencent/hunyuan-a13b-instruct:free',
  'tngtech/deepseek-r1t2-chimera:free',
  'mistralai/mistral-small-3.2-24b-instruct:free',
  'moonshotai/kimi-dev-72b:free',
  'deepseek/deepseek-r1-0528-qwen3-8b:free',
  'deepseek/deepseek-r1-0528:free'
] as const;

export type FreeModel = typeof FREE_MODELS[number];

export interface GeneratedUser {
  name: string;
  email: string;
  bio: string;
  avatarUrl: string;
  interests: string[];
  location?: string;
  joinDate: Date;
  isActive: boolean;
}

export interface WorkflowStep {
  agentId: string;
  agentType: AgentType;
  action: string;
  timestamp: Date;
  notes?: string;
  content?: string; // The version of the content at this step
}

export interface ContentWorkflow {
  history: WorkflowStep[];
  status: 'draft' | 'humanizing' | 'seo' | 'review' | 'approved' | 'rejected';
  feedback?: string; // Feedback from the manager agent
}

export interface GeneratedContent {
  id: string;
  type: 'question' | 'answer' | 'article' | 'poll' | 'comment';
  title?: string;
  content: string;
  authorId: string;
  tags: string[];
  metadata?: any;
  seoData?: SEOData;
  workflow?: ContentWorkflow;
  scheduledFor?: Date;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface SEOData {
  title: string;
  description: string;
  keywords: string[];
  longTailKeywords?: string[];
  semanticKeywords?: string[];
  canonicalUrl?: string;
  schemaMarkup?: any;
  metaTags?: Record<string, string>;
  structuredData?: any;
  longFormSEO?: string;
  optimizationSuggestions?: string[];
}

export interface AgentActivity {
  id: string;
  agentId: string;
  agentType: AgentType;
  action: string;
  contentId?: string;
  userId?: string;
  status: 'success' | 'failed' | 'pending';
  details: any;
  timestamp: Date;
  error?: string;
}

export type AgentType = 
  | 'user_management'
  | 'content_qna'
  | 'content_poll'
  | 'content_article'
  | 'content_engagement'
  | 'interaction'
  | 'manager'
  | 'seo'
  | 'humanizer';

export interface AgentConfig {
  id: string;
  name: string;
  type: AgentType;
  provider: AIProvider;
  model: string;
  isActive: boolean;
  settings: Record<string, any>;
  schedule?: {
    enabled: boolean;
    interval: number; // minutes
    maxContentPerDay: number;
  };
}

export interface ContentScheduler {
  id: string;
  contentId: string;
  userId: string;
  scheduledFor: Date;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  retryCount: number;
  maxRetries: number;
}

export interface AgentMetrics {
  agentId: string;
  agentType: AgentType;
  totalActions: number;
  successfulActions: number;
  failedActions: number;
  averageResponseTime: number;
  lastActivity: Date;
  contentGenerated: number;
  usersCreated: number;
  interactionsPerformed: number;
}

export interface AIAgent {
  id: string;
  name: string;
  type: AgentType;
  config: AgentConfig;
  isRunning: boolean;
  lastRun?: Date;
  nextRun?: Date;
  metrics: AgentMetrics;
}

// Content Generation Prompts
export interface ContentPrompt {
  type: 'question' | 'answer' | 'article' | 'poll' | 'comment';
  topic: string;
  context?: string;
  targetAudience?: string;
  tone?: 'professional' | 'casual' | 'friendly' | 'expert';
  length?: 'short' | 'medium' | 'long';
  keywords?: string[];
}

// User Generation Prompts
export interface UserPrompt {
  interests: string[];
  ageRange?: [number, number];
  location?: string;
  profession?: string;
  personality?: 'introvert' | 'extrovert' | 'analytical' | 'creative';
}

// Interaction Patterns
export interface InteractionPattern {
  type: 'like' | 'comment' | 'share' | 'follow';
  frequency: number; // per hour
  timeDistribution: 'random' | 'peak_hours' | 'off_hours';
  contentPreference?: string[];
}

// Manager Agent Review Criteria
export interface ReviewCriteria {
  humanLikeness: number; // 0-100
  contentQuality: number; // 0-100
  engagementPotential: number; // 0-100
  seoOptimization: number; // 0-100
  brandAlignment: number; // 0-100
}

export interface ContentReview {
  contentId: string;
  criteria: ReviewCriteria;
  overallScore: number;
  issues: string[];
  suggestions: string[];
  approved: boolean;
  reviewedAt: Date;
  reviewedBy: string; // agent id
}
