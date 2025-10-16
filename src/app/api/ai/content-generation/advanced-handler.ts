import { ContentArticleAgent } from '@/lib/ai/agents/content-article-agent';
import { ContentPollAgent } from '@/lib/ai/agents/content-poll-agent';
import { ContentQnAAgent } from '@/lib/ai/agents/content-qna-agent';
import { AIProviderConfig } from '@/lib/ai/types';

export async function handleResearchAndGenerate(data: any, providerConfig: AIProviderConfig) {
  try {
    const { topic, contentType, researchDepth = 'comprehensive' } = data;
    
    // Create research-enhanced prompt
    const researchPrompt = createResearchPrompt(topic, contentType, researchDepth);
    
    let generatedContent;
    
    switch (contentType) {
      case 'article':
        const articleAgent = new ContentArticleAgent(providerConfig, 'research_article_agent');
        generatedContent = await articleAgent.generateArticle({
          type: 'article',
          topic: topic,
          context: researchPrompt
        });
        break;
        
      case 'poll':
        const pollAgent = new ContentPollAgent(providerConfig, 'research_poll_agent');
        generatedContent = await pollAgent.generatePoll({
          type: 'poll',
          topic: topic,
          context: researchPrompt
        });
        break;
        
      case 'question':
        const qnaAgent = new ContentQnAAgent(providerConfig, 'research_qna_agent');
        generatedContent = await qnaAgent.generateQuestion({
          type: 'question',
          topic: topic,
          context: researchPrompt
        });
        break;
        
      default:
        throw new Error('Invalid content type for research generation');
    }
    
    return {
      content: generatedContent,
      researchDepth,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error in research and generate:', error);
    throw error;
  }
}

function createResearchPrompt(topic: string, contentType: string, researchDepth: string): string {
  const depthInstructions = {
    basic: 'Provide a basic overview with key points',
    comprehensive: 'Provide comprehensive research with detailed analysis, statistics, and expert insights',
    expert: 'Provide expert-level research with deep analysis, case studies, and advanced insights'
  };
  
  return `
  Research and create ${contentType} content about: ${topic}
  
  Research Requirements:
  - ${depthInstructions[researchDepth as keyof typeof depthInstructions]}
  - Include current statistics and data
  - Reference recent trends and developments
  - Provide actionable insights
  - Ensure accuracy and credibility
  - Make content engaging and valuable
  
  Content should be:
  - Well-researched and factually accurate
  - Engaging and easy to read
  - Optimized for the target audience
  - Include relevant examples and case studies
  - Provide clear takeaways and action items
  `;
}
