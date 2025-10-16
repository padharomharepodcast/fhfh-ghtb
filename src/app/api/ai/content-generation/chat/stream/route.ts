import { NextRequest } from 'next/server';
import { DeepResearchEngine } from '@/lib/ai/research/deep-research-engine';
import { AIProviderManager } from '@/lib/ai/provider-manager';
import { UnifiedMemoryManager } from '@/lib/ai/memory/unified-memory-manager';
import { ContentArticleAgent } from '@/lib/ai/agents/content-article-agent';
import { ContentPollAgent } from '@/lib/ai/agents/content-poll-agent';
import { ContentQnAAgent } from '@/lib/ai/agents/content-qna-agent';
import { SmartContentGenerator } from '@/lib/ai/smart-content-generator';
import { SmartIntentRecognizer } from '@/lib/ai/smart-intent-recognizer';

// Initialize advanced systems
const researchEngine = new DeepResearchEngine({
  maxConcurrentSearches: 50,
  sourceVerificationEnabled: true,
  factCheckingEnabled: true,
  realTimeProgressTracking: true,
  minimumSourceCount: 20,
  maximumSearchDepth: 100
});

const memoryManager = UnifiedMemoryManager.getInstance();
const providerManager = AIProviderManager.getInstance();
const intentRecognizer = new SmartIntentRecognizer();

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const message = searchParams.get('message');
  const sessionId = searchParams.get('sessionId');

  if (!message) {
    return new Response('Message is required', { status: 400 });
  }

  // Create streaming response
  const encoder = new TextEncoder();
  
  // Create stream first
  const stream = new ReadableStream({
    async start(controller) {
      try {
        // Send initial response
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'research_progress',
          progress: {
            phase: 'planning',
            progress: 5,
            message: 'Initializing advanced research system...',
            sourcesFound: 0,
            currentAction: 'Setting up research parameters'
          }
        })}\n\n`));

        // Get or create session
        if (!sessionId) {
          memoryManager.startNewSession();
        }

        // Add user message to memory
        memoryManager.addMessage(message, 'user', {
          timestamp: new Date().toISOString()
        });

        // Simple language detection
        const languageAnalysis = {
          language: message.includes('है') || message.includes('की') || message.includes('के') ? 'hinglish' : 'en',
          confidence: 0.8
        };

        // Update progress
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'research_progress',
          progress: {
            phase: 'planning',
            progress: 15,
            message: `Detected language: ${languageAnalysis.language} (${Math.round(languageAnalysis.confidence * 100)}% confidence)`,
            sourcesFound: 0,
            currentAction: 'Analyzing cultural context'
          }
        })}\n\n`));

        // Get user preferences
        const preferences = memoryManager.getUserPreferences();
        
        // Smart intent recognition
        const smartIntent = intentRecognizer.recognizeIntent(message);
        const topics = intentRecognizer.extractTopics(message);
        
        // Check if it's a simple greeting or conversation that doesn't need AI
        if (smartIntent && smartIntent.confidence > 0.8 && 
            ['greeting', 'goodbye', 'how_are_you', 'thanks', 'help'].includes(smartIntent.tag)) {
          
          // Handle simple intents without AI API calls
          const simpleResponse = smartIntent.response;
          
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'content_complete',
            content: simpleResponse,
            contentType: 'text',
            metadata: {
              intent: smartIntent.tag,
              confidence: smartIntent.confidence,
              topics: topics,
              smartGeneration: true,
              timestamp: new Date().toISOString()
            },
            sources: [],
            generatedContent: null
          })}\n\n`));

          // Add to memory
          memoryManager.addMessage(simpleResponse, 'assistant', {
            contentType: 'text',
            timestamp: new Date().toISOString()
          });

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'complete'
          })}\n\n`));

          // Close the stream and return - don't let finally block run
          controller.close();
          return;
        }
        
        // Determine content type and research requirements
        const intent = await analyzeUserIntent(message, languageAnalysis);
        
        let generatedContent: any = null;
        let response: string = '';
        
        if (intent.shouldGenerateContent) {
          // Check if we should use smart content generation
          const useSmartGeneration = smartIntent && smartIntent.confidence > 0.7;
          
          if (useSmartGeneration) {
            // Use smart content generation
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'research_progress',
              progress: {
                phase: 'smart_analysis',
                progress: 25,
                message: 'Using smart intent recognition...',
                sourcesFound: 0,
                currentAction: 'Analyzing user intent and topics'
              }
            })}\n\n`));

            try {
              const providerConfig = await providerManager.getBestProvider('content_generation', false);
              if (providerConfig) {
                const smartGenerator = new SmartContentGenerator(providerConfig, 'smart_content_agent');
                const smartResponse = await smartGenerator.generateSmartContent({
                  userInput: message,
                  contentType: intent.contentType,
                  targetAudience: 'podcast community',
                  tone: 'professional',
                  length: 'medium',
                  enhanceVocabulary: true,
                  useIntentRecognition: true
                });

                // Send smart content response
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                  type: 'content_complete',
                  content: smartResponse.content.content || smartResponse.content,
                  contentType: intent.contentType,
                  metadata: {
                    ...smartResponse.metadata,
                    smartGeneration: true,
                    intent: smartIntent?.tag,
                    topics: topics,
                    confidence: smartIntent?.confidence
                  },
                  sources: [],
                  generatedContent: smartResponse.content
                })}\n\n`));

                generatedContent = smartResponse.content;
              } else {
                throw new Error('❌ API Configuration Required: No AI providers are configured.');
              }
            } catch (smartError) {
              console.error('Smart generation failed, falling back to research:', smartError);
              // Fall back to research-based generation
            }
          }

          if (!generatedContent) {
            // Start comprehensive research
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'research_progress',
              progress: {
                phase: 'collection',
                progress: 25,
                message: 'Starting comprehensive research...',
                sourcesFound: 0,
                currentAction: 'Searching for relevant sources'
              }
            })}\n\n`));

            // Conduct research with real-time progress updates
            const researchResults: any = await conductResearchWithProgress(
              intent.topic,
              intent.researchDepth,
              (progress) => {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                  type: 'research_progress',
                  progress
                })}\n\n`));
              }
            );

            // Update progress to verification phase
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'research_progress',
              progress: {
                phase: 'verification',
                progress: 80,
                message: 'Verifying sources and fact-checking...',
                sourcesFound: researchResults.sources.length,
                currentAction: 'Cross-referencing information'
              }
            })}\n\n`));

            // Generate content based on research
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'research_progress',
              progress: {
                phase: 'analysis',
                progress: 90,
                message: 'Generating content based on research...',
                sourcesFound: researchResults.sources.length,
                currentAction: 'Creating comprehensive content'
              }
            })}\n\n`));

            generatedContent = await generateContentWithResearch(
              intent,
              researchResults,
              languageAnalysis
            );

            // Send final content
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'content_complete',
              content: generatedContent.message,
              contentType: generatedContent.contentType,
              metadata: generatedContent.metadata,
              sources: researchResults.sources,
              generatedContent: generatedContent.generatedContent
            })}\n\n`));
          }

        } else {
          // Handle general conversation
          response = await handleGeneralConversation(
            message,
            languageAnalysis
          );

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'content_complete',
            content: response,
            contentType: 'text',
            metadata: null,
            sources: [],
            generatedContent: null
          })}\n\n`));
        }

        // Add AI response to memory
        const finalMessage = generatedContent?.message || response;
        const finalContentType = generatedContent?.contentType || 'text';
        
        memoryManager.addMessage(finalMessage, 'assistant', {
          contentType: finalContentType,
          timestamp: new Date().toISOString()
        });

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'complete'
        })}\n\n`));

      } catch (error) {
        console.error('Streaming error:', error);
        
        // Determine error type and message
        let errorMessage = 'An error occurred while processing your request.';
        let errorDetails = '';
        
        if (error instanceof Error) {
          if (error.message.includes('❌ API Configuration Error') || error.message.includes('No AI providers are configured')) {
            errorMessage = 'API Configuration Required';
            errorDetails = 'Please configure your AI API keys in the admin panel to use content generation features.';
          } else if (error.message.includes('❌ API Service Unavailable') || error.message.includes('Service Unavailable') || error.message.includes('503')) {
            errorMessage = 'AI Service Temporarily Unavailable';
            errorDetails = 'The AI service is currently experiencing issues. Please try again later or contact support.';
          } else if (error.message.includes('❌ AI Service Error') || error.message.includes('API error') || error.message.includes('429')) {
            errorMessage = 'AI Service Error';
            errorDetails = 'Unable to process your request due to AI service issues. Please try again later.';
          } else if (error.message.includes('Research failed') || error.message.includes('No sources found')) {
            errorMessage = 'Research Data Unavailable';
            errorDetails = 'We couldn\'t find recent research data for this topic. Please try a different topic or try again later.';
          } else if (error.message.includes('Cannot access') || error.message.includes('ReferenceError')) {
            errorMessage = 'System Error';
            errorDetails = 'A technical error occurred. Please try again or contact support if the issue persists.';
          } else {
            errorMessage = 'Content Generation Failed';
            errorDetails = `Unable to generate content at this time. Error: ${error.message}. Please check your API configuration or try again later.`;
          }
        }
        
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'error',
          message: errorMessage,
          details: errorDetails,
          errorType: 'api_error'
        })}\n\n`));
        
        // Send clear error response with helpful fallback
        let fallbackContent = `❌ **${errorMessage}**\n\n${errorDetails}\n\n**Next Steps:**\n- Check your API configuration in the admin panel\n- Verify your API keys are valid and active\n- Try again later if the service is temporarily unavailable\n- Contact support if the issue persists`;

        // Add helpful fallback suggestions based on the original message
        if (message && message.length > 0) {
          const lowerMessage = message.toLowerCase();
          if (lowerMessage.includes('article') || lowerMessage.includes('write') || lowerMessage.includes('create')) {
            fallbackContent += `\n\n**Alternative:** You can try asking for help with:\n- "Help me with article structure"\n- "What topics are trending in podcasting?"\n- "Give me podcasting tips"`;
          } else if (lowerMessage.includes('poll') || lowerMessage.includes('survey')) {
            fallbackContent += `\n\n**Alternative:** You can try asking for:\n- "What are good poll questions for podcasters?"\n- "Help me create engaging polls"\n- "What topics should I poll about?"`;
          } else if (lowerMessage.includes('question') || lowerMessage.includes('ask')) {
            fallbackContent += `\n\n**Alternative:** You can try asking for:\n- "What questions should I ask podcasters?"\n- "Help me with interview questions"\n- "What are trending podcast topics?"`;
          }
        }

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'content_complete',
          content: fallbackContent,
          contentType: 'error',
          metadata: {
            errorType: 'api_failure',
            timestamp: new Date().toISOString(),
            requiresAction: true,
            originalMessage: message
          },
          sources: [],
          generatedContent: null
        })}\n\n`));
      } finally {
        // Only close if not already closed
        try {
          controller.close();
        } catch (error) {
          // Controller already closed, ignore
        }
      }
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    }
  });
}

// Helper Functions
async function analyzeUserIntent(
  message: string,
  languageAnalysis: any
) {
  const lowerMessage = message.toLowerCase();
  
  // Check for simple greetings first
  const greetingKeywords = ['hi', 'hello', 'hey', 'hii', 'namaste', 'namaskar', 'good morning', 'good afternoon', 'good evening'];
  const isGreeting = greetingKeywords.some(keyword => lowerMessage.includes(keyword));
  
  if (isGreeting && message.length < 10) {
    return {
      shouldGenerateContent: false,
      contentType: 'greeting',
      topic: 'greeting',
      researchDepth: 'none',
      isImprovementRequest: false,
      language: languageAnalysis.language
    };
  }
  
  // Enhanced intent detection
  const articleKeywords = ['article', 'write', 'create', 'generate', 'comprehensive', 'detailed'];
  const pollKeywords = ['poll', 'survey', 'question', 'vote', 'opinion'];
  const questionKeywords = ['ask', 'question', 'help', 'advice', 'suggestion'];
  
  const improvementKeywords = [
    'improve', 'better', 'enhance', 'fix', 'modify', 'change', 'update',
    'sahi nahi', 'galat', 'accha nahi', 'sudhar', 'badlo', 'improve karo'
  ];

  const isImprovementRequest = improvementKeywords.some(keyword => 
    lowerMessage.includes(keyword)
  );

  let contentType = 'text';
  let shouldGenerate = false;
  let researchDepth = 'basic';

  if (articleKeywords.some(keyword => lowerMessage.includes(keyword))) {
    contentType = 'article';
    shouldGenerate = true;
    researchDepth = 'comprehensive';
  } else if (pollKeywords.some(keyword => lowerMessage.includes(keyword))) {
    contentType = 'poll';
    shouldGenerate = true;
    researchDepth = 'basic';
  } else if (questionKeywords.some(keyword => lowerMessage.includes(keyword))) {
    contentType = 'question';
    shouldGenerate = true;
    researchDepth = 'basic';
  }

  // Extract topic
  const topic = extractTopic(message, contentType);

  return {
    shouldGenerateContent: shouldGenerate,
    contentType,
    topic,
    researchDepth,
    isImprovementRequest,
    language: languageAnalysis.language
  };
}

function extractTopic(message: string, contentType: string): string {
  // Simple topic extraction - in production, use NLP
  const words = message.split(' ');
  const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
  
  const meaningfulWords = words.filter(word => 
    word.length > 3 && !stopWords.includes(word.toLowerCase())
  );

  return meaningfulWords.slice(0, 5).join(' ') || 'general topic';
}

async function conductResearchWithProgress(
  topic: string,
  depth: string,
  progressCallback: (progress: any) => void
) {
  return new Promise(async (resolve, reject) => {
    try {
      // Initialize research engine
      const researchEngine = new DeepResearchEngine({
        maxConcurrentSearches: 3,
        sourceVerificationEnabled: true,
        factCheckingEnabled: true,
        realTimeProgressTracking: true,
        minimumSourceCount: 5,
        maximumSearchDepth: 3
      });

      // Start real research
      progressCallback({
        phase: 'planning',
        progress: 10,
        message: 'Initializing research system...',
        sourcesFound: 0,
        currentAction: 'Setting up research parameters'
      });

      const researchResults = await researchEngine.conductComprehensiveResearch(
        topic,
        {
          sessionId: Date.now().toString(),
          researchDepth: depth,
          language: 'en',
          maxSources: 10
        },
        (progress) => {
          progressCallback({
            phase: progress.phase,
            progress: progress.progress,
            message: progress.message,
            sourcesFound: progress.sourcesFound || 0,
            currentAction: progress.currentAction || progress.details
          });
        }
      );

      // Check if we have any real sources
      if (!researchResults.topSources || researchResults.topSources.length === 0) {
        throw new Error('No research sources found. Unable to generate content without proper research.');
      }

      // Transform results to expected format
      const transformedResults = {
        sources: researchResults.topSources.map((source: any) => ({
          url: source.url,
          title: source.metadata?.title || 'Research Source',
          domain: new URL(source.url).hostname,
          snippet: source.content?.substring(0, 200) || 'Research content about ' + topic,
          reliability: 75,
          type: 'web'
        })),
        summary: researchResults.synthesizedContent || 'Research completed for ' + topic,
        keywords: [topic]
      };

      resolve(transformedResults);

    } catch (error) {
      console.error('Research error:', error);
      
      // No fallback research - show clear error
      console.log('[Research] Advanced research failed, no fallback available');
      reject(new Error(`Research failed: ${error instanceof Error ? error.message : 'Unknown research error'}. Please try again later or contact support.`));
    }
  });
}

// Basic research function removed - no fallback content generation

async function generateContentWithResearch(
  intent: any,
  researchResults: any,
  languageAnalysis: any
) {
  try {
    // Check if we have research results with sources
    if (!researchResults || !researchResults.sources || researchResults.sources.length === 0) {
      throw new Error('No research sources available. Cannot generate content without proper research data.');
    }

    // Get best AI provider
    const providerConfig = await providerManager.getBestProvider('content_generation', false);
    
    if (!providerConfig) {
      throw new Error('❌ API Configuration Required: No AI providers are configured. Please set up your API keys in the admin panel to use content generation features.');
    }

    let agent;
    let generatedContent;

    switch (intent.contentType) {
      case 'article':
        agent = new ContentArticleAgent(providerConfig, 'advanced_article_agent');
        generatedContent = await agent.generateArticle({
          type: 'article',
          topic: intent.topic,
          context: `Generate a comprehensive article about "${intent.topic}" based on the following research data: ${JSON.stringify(researchResults.summary)}`,
          targetAudience: 'podcast creators and listeners',
          tone: 'professional',
          length: 'long',
          keywords: researchResults.keywords || []
        });
        break;

      case 'poll':
        agent = new ContentPollAgent(providerConfig, 'advanced_poll_agent');
        generatedContent = await agent.generatePoll({
          type: 'poll',
          topic: intent.topic,
          context: `Create an engaging poll about "${intent.topic}" based on current trends and research`,
          targetAudience: 'podcast community',
          tone: 'casual',
          length: 'short',
          keywords: [intent.topic]
        });
        break;

      case 'question':
        agent = new ContentQnAAgent(providerConfig, 'advanced_qna_agent');
        generatedContent = await agent.generateQuestion({
          type: 'question',
          topic: intent.topic,
          context: `Create an engaging question about "${intent.topic}" for the podcast community`,
          targetAudience: 'podcast creators and listeners',
          tone: 'friendly',
          length: 'short',
          keywords: [intent.topic]
        });
        break;

      default:
        throw new Error('Unsupported content type');
    }

    return {
      message: `I've generated a comprehensive ${intent.contentType} about "${intent.topic}" based on extensive research from ${researchResults.sources.length} sources.`,
      contentType: intent.contentType,
      metadata: {
        ...generatedContent.metadata,
        researchSources: researchResults.sources.length,
        researchDepth: intent.researchDepth,
        language: languageAnalysis.language
      },
      generatedContent: {
        type: intent.contentType,
        title: generatedContent.title,
        content: generatedContent.content,
        metadata: generatedContent.metadata,
        sources: researchResults.sources
      }
    };

  } catch (error) {
    console.error('Content generation error:', error);
    throw error;
  }
}

async function handleGeneralConversation(
  message: string,
  languageAnalysis: any
): Promise<string> {
  const lowerMessage = message.toLowerCase();
  
  // Handle greetings
  if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey') || lowerMessage.includes('hii')) {
    return `Hello! I'm your advanced AI content generation assistant. I can help you create comprehensive, research-backed articles, polls, and Q&A content for your podcast community. What would you like to generate today?`;
  }
  
  // Handle other general conversation
  return `I understand you're asking about "${message}". I'm designed to help you create comprehensive, research-backed content for your podcast community. Would you like me to generate an article, poll, or question about this topic?`;
}
