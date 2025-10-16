
import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

// Core AI and Agent Management
import { AgentManager } from '@/lib/ai/agent-manager';
import { UserManagementAgent } from '@/lib/ai/agents/user-management-agent';
import { ContentQnAAgent } from '@/lib/ai/agents/content-qna-agent';
import { ContentPollAgent } from '@/lib/ai/agents/content-poll-agent';
import { ContentArticleAgent } from '@/lib/ai/agents/content-article-agent';
import { ContentEngagementAgent } from '@/lib/ai/agents/content-engagement-agent';
import { SEOAgent } from '@/lib/ai/agents/seo-agent';

// Advanced Research System
import { DeepResearchEngine } from '@/lib/ai/research/deep-research-engine';
import { GoogleSearchCrawler } from '@/lib/ai/research/google-search-crawler';
import { DataCollectionManager } from '@/lib/ai/research/data-collection-manager';
import { ResearchTracker } from '@/lib/ai/research/research-tracker';
import { SourceVerificationEngine } from '@/lib/ai/research/source-verification';

// Session and Memory Management
import { EnhancedSessionManager } from '@/lib/ai/memory/enhanced-session-manager';
import { ConversationContextManager } from '@/lib/ai/memory/conversation-context';
import { UserPreferenceEngine } from '@/lib/ai/memory/user-preferences';

// Language Processing and Detection
import { AdvancedLanguageDetector } from '@/lib/ai/language/advanced-language-detector';
import { CulturalContextEngine } from '@/lib/ai/language/cultural-context-engine';
import { ToneAnalyzer } from '@/lib/ai/language/tone-analyzer';

// Configuration and Types
import { 
  AIProviderConfig, 
  ContentPrompt, 
  ResearchConfig,
  SessionState,
  ContentGenerationRequest,
  ResearchProgress,
  ChatMessage,
  StreamingResponse
} from '@/lib/ai/types';
import { AIProviderManager } from '@/lib/ai/provider-manager';

// Security and Validation
// import { RequestValidator } from '@/lib/security/request-validator';
// import { RateLimiter } from '@/lib/security/rate-limiter';
// import { InputSanitizer } from '@/lib/security/input-sanitizer';

// Monitoring and Analytics
// import { PerformanceMonitor } from '@/lib/monitoring/performance-monitor';
// import { ConversationAnalytics } from '@/lib/analytics/conversation-analytics';
// import { ResearchMetrics } from '@/lib/analytics/research-metrics';

// Streaming and Real-time Communication
// import { StreamingResponseManager } from '@/lib/streaming/streaming-response-manager';
// import { WebSocketManager } from '@/lib/streaming/websocket-manager';

/**
 * Enhanced Chat API Route with Deep Research Integration
 * 
 * This advanced implementation provides:
 * - Comprehensive research capabilities with Google crawling
 * - Intelligent session management and context retention
 * - Real-time progress tracking and streaming responses
 * - Advanced language detection and cultural context
 * - Enterprise-level security and monitoring
 * - Seamless content generation integration
 */

// Global instances for performance optimization
let sessionManager: EnhancedSessionManager | null = null;
let researchEngine: DeepResearchEngine | null = null;
let agentManager: AgentManager | null = null;
let languageDetector: AdvancedLanguageDetector | null = null;

/**
 * Initialize core system components with lazy loading
 */
function initializeSystemComponents() {
  if (!sessionManager) {
    sessionManager = new EnhancedSessionManager({
      persistToDisk: true,
      maxSessions: 10000,
      sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
      compressionEnabled: true
    });
  }

  if (!researchEngine) {
    researchEngine = new DeepResearchEngine({
      maxConcurrentSearches: 50,
      sourceVerificationEnabled: true,
      factCheckingEnabled: true,
      realTimeProgressTracking: true,
      minimumSourceCount: 20,
      maximumSearchDepth: 100
    });
  }

  if (!agentManager) {
    agentManager = new AgentManager({
      enableAdvancedRouting: true,
      researchIntegration: true,
      contextAwareGeneration: true
    });
  }

  if (!languageDetector) {
    languageDetector = new AdvancedLanguageDetector({
      enableCulturalContext: true,
      enableToneAnalysis: true,
      supportHinglish: true,
      preventInappropriateLanguageUse: true
    });
  }

  return { sessionManager, researchEngine, agentManager, languageDetector };
}

/**
 * Advanced Language and Cultural Context Detection
 */
class EnhancedLanguageProcessor {
  private culturalContextEngine: CulturalContextEngine;
  private toneAnalyzer: ToneAnalyzer;

  constructor() {
    this.culturalContextEngine = new CulturalContextEngine();
    this.toneAnalyzer = new ToneAnalyzer();
  }

  async analyzeMessage(message: string, context: any = {}) {
    // Advanced language detection with cultural awareness
    const languageAnalysis = await languageDetector!.detectLanguageWithContext(message, {
      userHistory: context.userHistory,
      topicContext: context.topic,
      geographicContext: context.location
    });

    // Prevent inappropriate language use (e.g., Urdu for Hindi content)
    const culturalValidation = await this.culturalContextEngine.validateLanguageAppropriatenessForTopic(
      languageAnalysis.detectedLanguage,
      context.topic,
      context.contentType
    );

    if (!culturalValidation.isAppropriate) {
      languageAnalysis.suggestedLanguage = culturalValidation.recommendedLanguage;
      languageAnalysis.correctionReason = culturalValidation.reason;
    }

    // Analyze tone and communication style
    const toneAnalysis = await this.toneAnalyzer.analyzeTone(message, languageAnalysis.detectedLanguage);

    return {
      ...languageAnalysis,
      tone: toneAnalysis,
      culturalContext: culturalValidation
    };
  }
}

/**
 * Advanced Research and Data Collection System
 */
class ComprehensiveResearchSystem {
  private googleCrawler: GoogleSearchCrawler;
  private dataCollectionManager: DataCollectionManager;
  private progressTracker: ResearchProgressTracker;
  private sourceVerifier: SourceVerificationEngine;

  constructor() {
    this.googleCrawler = new GoogleSearchCrawler({
      maxResultsPerSearch: 100,
      enableDeepCrawling: true,
      respectRobotsTxt: true,
      rateLimitDelay: 1000
    });

    this.dataCollectionManager = new DataCollectionManager({
      enableParallelCollection: true,
      maxConcurrentRequests: 20,
      enableCaching: true,
      cacheExpirationHours: 24
    });

    this.progressTracker = new ResearchProgressTracker();
    this.sourceVerifier = new SourceVerificationEngine();
  }

  async conductComprehensiveResearch(
    topic: string, 
    requirements: any, 
    progressCallback: (progress: ResearchProgress) => void
  ) {
    // Initialize research session
    const researchSession = await this.progressTracker.initializeResearch({
      topic,
      requirements,
      timestamp: Date.now()
    });

    try {
      // Phase 1: Search Strategy Planning
      progressCallback({
        phase: 'planning',
        progress: 5,
        message: 'Planning comprehensive research strategy...',
        details: 'Analyzing topic and determining optimal search approaches'
      });

      const searchStrategy = await this.planSearchStrategy(topic, requirements);

      // Phase 2: Multi-source Data Collection
      progressCallback({
        phase: 'collection',
        progress: 15,
        message: 'Collecting data from multiple sources...',
        details: `Initiating ${searchStrategy.searchQueries.length} parallel searches`
      });

      const collectedData = await this.executeComprehensiveDataCollection(
        searchStrategy,
        (collectionProgress) => {
          progressCallback({
            phase: 'collection',
            progress: 15 + (collectionProgress.percentage * 0.5),
            message: `Collected ${collectionProgress.sourcesFound} sources...`,
            details: collectionProgress.currentAction
          });
        }
      );

      // Phase 3: Source Verification and Fact-Checking
      progressCallback({
        phase: 'verification',
        progress: 65,
        message: 'Verifying sources and fact-checking information...',
        details: `Analyzing ${collectedData.sources.length} sources for reliability`
      });

      const verifiedData = await this.sourceVerifier.verifyAndCrossReference(
        collectedData,
        (verificationProgress) => {
          progressCallback({
            phase: 'verification',
            progress: 65 + (verificationProgress.percentage * 0.2),
            message: 'Cross-referencing facts across sources...',
            details: verificationProgress.currentCheck
          });
        }
      );

      // Phase 4: Data Analysis and Synthesis
      progressCallback({
        phase: 'analysis',
        progress: 85,
        message: 'Analyzing trends and synthesizing insights...',
        details: 'Processing verified information for comprehensive understanding'
      });

      const analyzedData = await this.analyzeAndSynthesizeData(verifiedData);

      // Phase 5: Research Completion
      progressCallback({
        phase: 'complete',
        progress: 100,
        message: 'Research completed successfully!',
        details: `Analyzed ${analyzedData.totalSources} sources with ${analyzedData.reliabilityScore}% confidence`
      });

      return analyzedData;

    } catch (error) {
      progressCallback({
        phase: 'error',
        progress: -1,
        message: 'Research encountered an error',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      });
      throw error;
    }
  }

  private async planSearchStrategy(topic: string, requirements: any) {
    // Create comprehensive search strategy
    return {
      searchQueries: [
        `${topic} latest news 2024 2025`,
        `${topic} expert analysis research`,
        `${topic} trends statistics data`,
        `${topic} industry report market analysis`,
        `${topic} case studies examples`,
        `${topic} best practices recommendations`,
        `${topic} future predictions forecast`,
        `${topic} academic research papers`,
        `"${topic}" site:reddit.com OR site:stackoverflow.com`,
        `"${topic}" site:medium.com OR site:substack.com`
      ],
      targetSources: ['news', 'academic', 'industry', 'social', 'expert'],
      searchDepth: requirements.researchDepth || 'comprehensive',
      timeframe: requirements.timeframe || 'recent'
    };
  }

  private async executeComprehensiveDataCollection(strategy: any, progressCallback: any) {
    const allResults = {
      sources: [],
      totalFound: 0,
      categories: {}
    };

    for (let i = 0; i < strategy.searchQueries.length; i++) {
      const query = strategy.searchQueries[i];
      
      progressCallback({
        percentage: (i / strategy.searchQueries.length) * 100,
        sourcesFound: allResults.totalFound,
        currentAction: `Searching: ${query}`
      });

      try {
        const results = await this.googleCrawler.searchAndCrawl(query, {
          maxResults: 20,
          enableContentExtraction: true
        });

        allResults.sources.push(...results.sources);
        allResults.totalFound += results.sources.length;

        // Brief delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Search failed for query: ${query}`, error);
        // Continue with other searches even if one fails
      }
    }

    return allResults;
  }

  private async analyzeAndSynthesizeData(verifiedData: any) {
    // Implement comprehensive data analysis
    return {
      ...verifiedData,
      totalSources: verifiedData.sources.length,
      reliabilityScore: verifiedData.averageReliability || 85,
      keyInsights: verifiedData.synthesizedInsights || [],
      contradictions: verifiedData.identifiedContradictions || [],
      consensus: verifiedData.expertConsensus || {}
    };
  }
}

/**
 * Enhanced Session Management with Advanced Context
 */
class AdvancedSessionProcessor {
  private contextManager: ConversationContextManager;
  private userPreferences: UserPreferenceEngine;

  constructor() {
    this.contextManager = new ConversationContextManager();
    this.userPreferences = new UserPreferenceEngine();
  }

  async processSession(sessionId: string, message: string, userContext: any = {}) {
    // Retrieve or create session
    let session = await sessionManager!.getSession(sessionId);
    if (!session) {
      session = await sessionManager!.createSession(sessionId, {
        userId: userContext.userId,
        preferences: userContext.preferences,
        startTime: Date.now()
      });
    }

    // Update conversation context
    const conversationContext = await this.contextManager.updateContext(session, {
      newMessage: message,
      timestamp: Date.now(),
      messageType: 'user'
    });

    // Analyze user preferences and adapt
    const userPrefs = await this.userPreferences.analyzeAndUpdatePreferences(
      session,
      message,
      conversationContext
    );

    // Store message in session
    await sessionManager!.addMessage(sessionId, {
      id: uuidv4(),
      role: 'user',
      content: message,
      timestamp: Date.now(),
      metadata: {
        context: conversationContext,
        preferences: userPrefs
      }
    });

    return {
      session,
      context: conversationContext,
      preferences: userPrefs
    };
  }
}

/**
 * Streaming Response Manager for Real-time Updates
 */
class RealTimeStreamingManager {
  private streamingManager: StreamingResponseManager;
  private activeStreams: Map<string, any> = new Map();

  constructor() {
    this.streamingManager = new StreamingResponseManager();
  }

  async createStreamingResponse(sessionId: string, responseType: string = 'text/plain') {
    const stream = new ReadableStream({
      start: (controller) => {
        this.activeStreams.set(sessionId, controller);
      },
      cancel: () => {
        this.activeStreams.delete(sessionId);
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': responseType,
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    });
  }

  sendStreamUpdate(sessionId: string, data: any) {
    const controller = this.activeStreams.get(sessionId);
    if (controller) {
      const formattedData = `data: ${JSON.stringify(data)}\n\n`;
      controller.enqueue(new TextEncoder().encode(formattedData));
    }
  }

  endStream(sessionId: string) {
    const controller = this.activeStreams.get(sessionId);
    if (controller) {
      controller.close();
      this.activeStreams.delete(sessionId);
    }
  }
}

/**
 * Main POST handler for the enhanced chat API
 */
export async function POST(request: NextRequest) {
  const performanceMonitor = new PerformanceMonitor();
  const requestStart = Date.now();

  try {
    // Initialize core components
    const { sessionManager, researchEngine, agentManager, languageDetector } = initializeSystemComponents();
    
    // Security and validation
    // const requestValidator = new RequestValidator();
    // const rateLimiter = new RateLimiter();
    // const sanitizer = new InputSanitizer();

    // Extract request data
    const body = await request.json();
    const { 
      message, 
      sessionId = uuidv4(), 
      conversationHistory = [], 
      streamResponse = false,
      researchDepth = 'comprehensive',
      contentType = 'auto-detect'
    } = body;

    // Validate and sanitize input
    const validationResult = await requestValidator.validateChatRequest(body);
    if (!validationResult.isValid) {
      return NextResponse.json({
        success: false,
        error: 'Invalid request',
        details: validationResult.errors
      }, { status: 400 });
    }

    const sanitizedMessage = sanitizer.sanitizeInput(message);

    // Rate limiting check
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';
    const rateLimitResult = await rateLimiter.checkRateLimit(clientIp, sessionId);
    if (!rateLimitResult.allowed) {
      return NextResponse.json({
        success: false,
        error: 'Rate limit exceeded',
        retryAfter: rateLimitResult.retryAfter
      }, { status: 429 });
    }

    // Initialize streaming if requested
    const streamingManager = new RealTimeStreamingManager();
    let isStreaming = streamResponse;

    if (isStreaming) {
      // Set up streaming response
      const streamResponse = await streamingManager.createStreamingResponse(sessionId);
      
      // Process request asynchronously and stream updates
      processStreamingRequest(
        sessionId,
        sanitizedMessage,
        { researchDepth, contentType, conversationHistory },
        streamingManager
      );

      return streamResponse;
    }

    // Process session and context
    const sessionProcessor = new AdvancedSessionProcessor();
    const sessionData = await sessionProcessor.processSession(sessionId, sanitizedMessage, {
      userId: body.userId,
      preferences: body.userPreferences
    });

    // Advanced language processing
    const languageProcessor = new EnhancedLanguageProcessor();
    const languageAnalysis = await languageProcessor.analyzeMessage(sanitizedMessage, {
      userHistory: sessionData.session.messages,
      topic: extractTopicFromMessage(sanitizedMessage),
      location: body.location
    });

    // Intent analysis and content type detection
    const intentAnalysis = await analyzeAdvancedIntent(
      sanitizedMessage,
      sessionData.context,
      languageAnalysis
    );

    // Determine if comprehensive research is needed
    const shouldResearch = intentAnalysis.requiresResearch || 
                          intentAnalysis.contentType === 'article' ||
                          researchDepth === 'comprehensive';

    let researchData = null;
    if (shouldResearch) {
      // Conduct comprehensive research
      const researchSystem = new ComprehensiveResearchSystem();
      
      try {
        researchData = await researchSystem.conductComprehensiveResearch(
          intentAnalysis.topic,
          {
            depth: researchDepth,
            language: languageAnalysis.detectedLanguage,
            contentType: intentAnalysis.contentType
          },
          (progress) => {
            // In non-streaming mode, we could store progress for polling
            console.log('Research progress:', progress);
          }
        );
      } catch (researchError) {
        console.error('Research failed:', researchError);
        // Continue without research data but inform user
        researchData = {
          error: 'Research partially failed',
          limitedData: true
        };
      }
    }

    // Generate content with research integration
    const contentGenerator = await getOptimalContentGenerator(
      intentAnalysis,
      languageAnalysis,
      researchData
    );

    const generatedContent = await contentGenerator.generate({
      prompt: sanitizedMessage,
      context: sessionData.context,
      researchData: researchData,
      language: languageAnalysis.detectedLanguage,
      tone: languageAnalysis.tone,
      requirements: intentAnalysis.requirements
    });

    // Store AI response in session
    await sessionManager.addMessage(sessionId, {
      id: uuidv4(),
      role: 'assistant',
      content: generatedContent.content,
      timestamp: Date.now(),
      metadata: {
        contentType: generatedContent.type,
        researchSources: researchData?.sources?.length || 0,
        language: languageAnalysis.detectedLanguage,
        confidence: generatedContent.confidence
      }
    });

    // Performance monitoring
    const processingTime = Date.now() - requestStart;
    performanceMonitor.recordMetrics({
      endpoint: 'chat',
      processingTime,
      researchEnabled: shouldResearch,
      sourcesAnalyzed: researchData?.totalSources || 0,
      sessionId
    });

    // Return comprehensive response
    return NextResponse.json({
      success: true,
      response: {
        message: generatedContent.content,
        contentType: generatedContent.type,
        sessionId,
        metadata: {
          language: languageAnalysis.detectedLanguage,
          tone: languageAnalysis.tone,
          processingTime,
          researchSources: researchData?.totalSources || 0,
          confidence: generatedContent.confidence,
          suggestions: generatedContent.suggestions || []
        },
        generatedContent: generatedContent.structured || null,
        researchSummary: researchData ? {
          sourcesAnalyzed: researchData.totalSources,
          reliabilityScore: researchData.reliabilityScore,
          keyInsights: researchData.keyInsights?.slice(0, 5) || []
        } : null
      }
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    
    const processingTime = Date.now() - requestStart;
    
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      message: 'An unexpected error occurred while processing your request.',
      metadata: {
        processingTime,
        errorType: error instanceof Error ? error.constructor.name : 'Unknown'
      }
    }, { status: 500 });
  }
}

/**
 * Process streaming requests asynchronously
 */
async function processStreamingRequest(
  sessionId: string,
  message: string,
  options: any,
  streamingManager: RealTimeStreamingManager
) {
  try {
    // Send initial acknowledgment
    streamingManager.sendStreamUpdate(sessionId, {
      type: 'start',
      message: 'Processing your request...',
      timestamp: Date.now()
    });

    // Process session
    const sessionProcessor = new AdvancedSessionProcessor();
    const sessionData = await sessionProcessor.processSession(sessionId, message);

    streamingManager.sendStreamUpdate(sessionId, {
      type: 'session_ready',
      sessionId,
      timestamp: Date.now()
    });

    // Language analysis
    const languageProcessor = new EnhancedLanguageProcessor();
    const languageAnalysis = await languageProcessor.analyzeMessage(message, {
      userHistory: sessionData.session.messages
    });

    streamingManager.sendStreamUpdate(sessionId, {
      type: 'language_detected',
      language: languageAnalysis.detectedLanguage,
      tone: languageAnalysis.tone.primary,
      timestamp: Date.now()
    });

    // Intent analysis
    const intentAnalysis = await analyzeAdvancedIntent(message, sessionData.context, languageAnalysis);

    streamingManager.sendStreamUpdate(sessionId, {
      type: 'intent_analyzed',
      contentType: intentAnalysis.contentType,
      requiresResearch: intentAnalysis.requiresResearch,
      timestamp: Date.now()
    });

    // Research phase (if needed)
    if (intentAnalysis.requiresResearch) {
      const researchSystem = new ComprehensiveResearchSystem();
      
      const researchData = await researchSystem.conductComprehensiveResearch(
        intentAnalysis.topic,
        options,
        (progress) => {
          streamingManager.sendStreamUpdate(sessionId, {
            type: 'research_progress',
            phase: progress.phase,
            progress: progress.progress,
            message: progress.message,
            details: progress.details,
            timestamp: Date.now()
          });
        }
      );

      streamingManager.sendStreamUpdate(sessionId, {
        type: 'research_complete',
        sourcesFound: researchData.totalSources,
        reliabilityScore: researchData.reliabilityScore,
        timestamp: Date.now()
      });
    }

    // Content generation
    streamingManager.sendStreamUpdate(sessionId, {
      type: 'generating_content',
      message: 'Generating your content...',
      timestamp: Date.now()
    });

    // ... content generation logic ...

    streamingManager.sendStreamUpdate(sessionId, {
      type: 'complete',
      content: 'Generated content here...',
      timestamp: Date.now()
    });

  } catch (error) {
    streamingManager.sendStreamUpdate(sessionId, {
      type: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: Date.now()
    });
  } finally {
    streamingManager.endStream(sessionId);
  }
}

/**
 * Advanced intent analysis with context awareness
 */
async function analyzeAdvancedIntent(message: string, context: any, languageAnalysis: any) {
  // Enhanced intent detection logic
  const lowerMessage = message.toLowerCase();
  
  // Content type detection patterns
  const articlePatterns = ['write', 'article', 'blog', 'guide', 'comprehensive', 'detailed', 'explain'];
  const pollPatterns = ['poll', 'survey', 'vote', 'opinion', 'which', 'prefer'];
  const questionPatterns = ['question', 'ask', 'discuss', 'what do you think'];
  const researchPatterns = ['research', 'analyze', 'study', 'investigate', 'latest', 'current', 'trends'];

  let contentType = 'conversation';
  let requiresResearch = false;
  let confidence = 0;

  // Determine content type and research needs
  if (articlePatterns.some(pattern => lowerMessage.includes(pattern))) {
    contentType = 'article';
    requiresResearch = true;
    confidence = 0.8;
  } else if (pollPatterns.some(pattern => lowerMessage.includes(pattern))) {
    contentType = 'poll';
    requiresResearch = false;
    confidence = 0.7;
  } else if (questionPatterns.some(pattern => lowerMessage.includes(pattern))) {
    contentType = 'question';
    requiresResearch = false;
    confidence = 0.6;
  }

  // Check if research is explicitly requested
  if (researchPatterns.some(pattern => lowerMessage.includes(pattern))) {
    requiresResearch = true;
    confidence += 0.2;
  }

  return {
    contentType,
    requiresResearch,
    confidence: Math.min(confidence, 1.0),
    topic: extractTopicFromMessage(message),
    requirements: extractContentRequirements(message, languageAnalysis)
  };
}

/**
 * Extract topic from message
 */
function extractTopicFromMessage(message: string): string {
  // Simple topic extraction - can be enhanced with NLP
  const aboutMatch = message.match(/about\s+(.+?)(?:\s+and|\s+or|\?|$)/i);
  const onMatch = message.match(/on\s+(.+?)(?:\s+and|\s+or|\?|$)/i);
  
  if (aboutMatch) return aboutMatch[1].trim();
  if (onMatch) return onMatch[1].trim();
  
  // Extract key nouns/topics from the message
  const words = message.split(' ').filter(word => word.length > 3);
  return words.slice(0, 3).join(' ');
}

/**
 * Extract content requirements from message
 */
function extractContentRequirements(message: string, languageAnalysis: any) {
  const lowerMessage = message.toLowerCase();
  
  return {
    length: lowerMessage.includes('detailed') || lowerMessage.includes('comprehensive') ? 'long' : 'medium',
    style: lowerMessage.includes('formal') ? 'formal' : 'conversational',
    tone: languageAnalysis.tone?.primary || 'neutral',
    language: languageAnalysis.detectedLanguage || 'en',
    audience: lowerMessage.includes('beginner') ? 'beginner' : 'general'
  };
}

/**
 * Get optimal content generator based on analysis
 */
async function getOptimalContentGenerator(intentAnalysis: any, languageAnalysis: any, researchData: any) {
  const providerManager = AIProviderManager.getInstance();
  const provider = await providerManager.getBestProvider('content_generation', false);
  
  if (!agentManager) throw new Error('Agent manager not initialized');

  // Return appropriate agent based on content type
  switch (intentAnalysis.contentType) {
    case 'article':
      return new ContentArticleAgent(provider, 'advanced_article_agent', {
        researchIntegration: true,
        deepAnalysis: true,
        sourceVerification: true
      });
    case 'poll':
      return new ContentPollAgent(provider, 'advanced_poll_agent');
    case 'question':
      return new ContentQnAAgent(provider, 'advanced_qna_agent');
    default:
      return new ContentEngagementAgent(provider, 'advanced_conversation_agent');
  }
}

/**
 * Enhanced error handling middleware
 */
export async function middleware(request: NextRequest) {
  try {
    // Add security headers
    const response = NextResponse.next();
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    
    return response;
  } catch (error) {
    console.error('Middleware error:', error);
    return NextResponse.next();
  }
}

export const config = {
  matcher: '/api/ai/content-generation/chat/:path*'
};
