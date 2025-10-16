import { NextRequest, NextResponse } from 'next/server';
import { AgentManager } from '@/lib/ai/agent-manager';
import { UserManagementAgent } from '@/lib/ai/agents/user-management-agent';
import { ContentQnAAgent } from '@/lib/ai/agents/content-qna-agent';
import { ContentPollAgent } from '@/lib/ai/agents/content-poll-agent';
import { ContentArticleAgent } from '@/lib/ai/agents/content-article-agent';
import { ContentEngagementAgent } from '@/lib/ai/agents/content-engagement-agent';
import { InteractionAgent } from '@/lib/ai/agents/interaction-agent';
import { ManagerAgent } from '@/lib/ai/agents/manager-agent';
import { SEOAgent } from '@/lib/ai/agents/seo-agent';
import { AIProviderConfig } from '@/lib/ai/types';

// Global agent manager instance
let agentManager: AgentManager | null = null;

function getAgentManager(): AgentManager {
  if (!agentManager) {
    agentManager = new AgentManager();
  }
  return agentManager;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, count = 1, options = {} } = body;
    
    // Default provider config (you should get this from your settings)
    const providerConfig: AIProviderConfig = {
      id: 'default_openai',
      name: 'Default OpenAI',
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY || '',
      model: 'gpt-3.5-turbo',
      isActive: true,
      priority: 1
    };
    
    const results: any = {};
    
    switch (type) {
      case 'users':
        const userAgent = new UserManagementAgent(providerConfig, 'temp_user_agent');
        const users = await userAgent.generateUsers(count, options);
        results.users = users;
        break;
        
      case 'questions':
        const qnaAgent = new ContentQnAAgent(providerConfig, 'temp_qna_agent');
        const questions = [];
        for (let i = 0; i < count; i++) {
          const question = await qnaAgent.generateQuestion(options);
          questions.push(question);
        }
        results.questions = questions;
        break;
        
      case 'polls':
        const pollAgent = new ContentPollAgent(providerConfig, 'temp_poll_agent');
        const polls = [];
        for (let i = 0; i < count; i++) {
          const poll = await pollAgent.generatePoll(options);
          polls.push(poll);
        }
        results.polls = polls;
        break;
        
      case 'articles':
        const articleAgent = new ContentArticleAgent(providerConfig, 'temp_article_agent');
        const articles = [];
        for (let i = 0; i < count; i++) {
          const article = await articleAgent.generateArticle(options);
          articles.push(article);
        }
        results.articles = articles;
        break;
        
      case 'comments':
        const engagementAgent = new ContentEngagementAgent(providerConfig, 'temp_engagement_agent');
        const comments = [];
        for (let i = 0; i < count; i++) {
          const comment = await engagementAgent.generateComment('Sample content', 'post', options);
          comments.push(comment);
        }
        results.comments = comments;
        break;
        
      case 'all':
        // Generate a mix of all content types
        const allResults = await generateAllContent(providerConfig, count, options);
        Object.assign(results, allResults);
        break;
        
      default:
        return NextResponse.json({
          success: false,
          message: `Invalid generation type: ${type}`
        }, { status: 400 });
    }
    
    return NextResponse.json({
      success: true,
      message: `Successfully generated ${type}`,
      data: results
    });
    
  } catch (error) {
    console.error('Error generating content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to generate content',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

async function generateAllContent(providerConfig: AIProviderConfig, count: number, options: any) {
  const results: any = {
    users: [],
    questions: [],
    polls: [],
    articles: [],
    comments: []
  };
  
  try {
    // Generate users
    const userAgent = new UserManagementAgent(providerConfig, 'temp_user_agent');
    const users = await userAgent.generateUsers(Math.max(1, Math.floor(count / 5)), options);
    results.users = users;
    
    // Generate questions
    const qnaAgent = new ContentQnAAgent(providerConfig, 'temp_qna_agent');
    const questions = [];
    for (let i = 0; i < Math.max(1, Math.floor(count / 3)); i++) {
      const question = await qnaAgent.generateQuestion(options);
      questions.push(question);
    }
    results.questions = questions;
    
    // Generate polls
    const pollAgent = new ContentPollAgent(providerConfig, 'temp_poll_agent');
    const polls = [];
    for (let i = 0; i < Math.max(1, Math.floor(count / 4)); i++) {
      const poll = await pollAgent.generatePoll(options);
      polls.push(poll);
    }
    results.polls = polls;
    
    // Generate articles
    const articleAgent = new ContentArticleAgent(providerConfig, 'temp_article_agent');
    const articles = [];
    for (let i = 0; i < Math.max(1, Math.floor(count / 6)); i++) {
      const article = await articleAgent.generateArticle(options);
      articles.push(article);
    }
    results.articles = articles;
    
    // Generate comments
    const engagementAgent = new ContentEngagementAgent(providerConfig, 'temp_engagement_agent');
    const comments = [];
    for (let i = 0; i < Math.max(1, Math.floor(count / 2)); i++) {
      const comment = await engagementAgent.generateComment('Sample content', 'post', options);
      comments.push(comment);
    }
    results.comments = comments;
    
  } catch (error) {
    console.error('Error generating all content:', error);
  }
  
  return results;
}
