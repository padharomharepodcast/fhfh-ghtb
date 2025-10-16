
import { EventEmitter } from 'events';

export interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  metadata?: {
    contentType?: string;
    topic?: string;
    intent?: string;
    confidence?: number;
    researchSources?: number;
    languageDetected?: string;
    [key: string]: any;
  };
}

export interface TopicTransition {
  fromTopic?: string;
  toTopic: string;
  timestamp: number;
  triggerMessage: string;
  confidence: number;
}

export interface ConversationContext {
  sessionId: string;
  userId?: string;
  startTime: number;
  lastActiveTime: number;
  turns: ConversationTurn[];
  topics: {
    current?: string;
    history: string[];
    transitions: TopicTransition[];
  };
  userModel: {
    preferences: Record<string, any>;
    interests: string[];
    expertise: Record<string, number>;
    communicationStyle: string;
  };
  conversationFlow: {
    phase: 'greeting' | 'exploration' | 'task_execution' | 'conclusion';
    subPhase?: string;
    nextExpectedIntent?: string;
  };
  contextWindow: {
    maxTurns: number;
    summaryThreshold: number;
    compressionEnabled: boolean;
  };
}

export class ConversationContextManager extends EventEmitter {
  private contexts: Map<string, ConversationContext> = new Map();
  private topicClassifier: TopicClassifier;
  private intentClassifier: IntentClassifier;
  
  constructor() {
    super();
    this.topicClassifier = new TopicClassifier();
    this.intentClassifier = new IntentClassifier();
  }

  createContext(sessionId: string, userId?: string): ConversationContext {
    const context: ConversationContext = {
      sessionId,
      userId,
      startTime: Date.now(),
      lastActiveTime: Date.now(),
      turns: [],
      topics: {
        history: [],
        transitions: []
      },
      userModel: {
        preferences: {},
        interests: [],
        expertise: {},
        communicationStyle: 'conversational'
      },
      conversationFlow: {
        phase: 'greeting'
      },
      contextWindow: {
        maxTurns: 20,
        summaryThreshold: 50,
        compressionEnabled: true
      }
    };

    this.contexts.set(sessionId, context);
    this.emit('contextCreated', context);
    
    return context;
  }

  getContext(sessionId: string): ConversationContext | undefined {
    return this.contexts.get(sessionId);
  }

  addTurn(
    sessionId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    metadata: any = {}
  ): ConversationTurn {
    const context = this.contexts.get(sessionId);
    if (!context) {
      throw new Error(`Context not found for session: ${sessionId}`);
    }

    const turn: ConversationTurn = {
      id: this.generateTurnId(),
      role,
      content,
      timestamp: Date.now(),
      metadata
    };

    context.turns.push(turn);
    context.lastActiveTime = Date.now();

    // Analyze and update context
    this.analyzeAndUpdateContext(context, turn);

    // Manage context window
    this.manageContextWindow(context);

    this.emit('turnAdded', context, turn);
    
    return turn;
  }

  private analyzeAndUpdateContext(context: ConversationContext, turn: ConversationTurn) {
    // Topic analysis for user messages
    if (turn.role === 'user') {
      const detectedTopic = this.topicClassifier.classifyTopic(turn.content);
      const intent = this.intentClassifier.classifyIntent(turn.content);
      
      // Update turn metadata
      turn.metadata = {
        ...turn.metadata,
        topic: detectedTopic.topic,
        intent: intent.intent,
        confidence: Math.min(detectedTopic.confidence, intent.confidence)
      };

      // Update conversation topics
      this.updateTopics(context, detectedTopic);
      
      // Update user model
      this.updateUserModel(context, turn, detectedTopic, intent);
      
      // Update conversation flow
      this.updateConversationFlow(context, intent);
    }

    // Assistant message analysis
    if (turn.role === 'assistant') {
      // Track content generation
      if (turn.metadata?.generatedContent) {
        this.updateUserInterests(context, turn.metadata.topic);
      }

      // Update conversation flow based on response type
      if (turn.metadata?.contentType) {
        context.conversationFlow.subPhase = `${turn.metadata.contentType}_generation`;
      }
    }
  }

  private updateTopics(context: ConversationContext, detectedTopic: any) {
    const { topic, confidence } = detectedTopic;
    
    if (confidence > 0.6 && topic !== context.topics.current) {
      // Record topic transition
      const transition: TopicTransition = {
        fromTopic: context.topics.current,
        toTopic: topic,
        timestamp: Date.now(),
        triggerMessage: context.turns[context.turns.length - 1]?.content || '',
        confidence
      };

      context.topics.transitions.push(transition);
      
      // Update current topic
      if (context.topics.current) {
        context.topics.history.push(context.topics.current);
      }
      context.topics.current = topic;

      this.emit('topicTransition', context, transition);
    }
  }

  private updateUserModel(
    context: ConversationContext,
    turn: ConversationTurn,
    detectedTopic: any,
    intent: any
  ) {
    const { userModel } = context;

    // Update interests
    if (detectedTopic.confidence > 0.7) {
      if (!userModel.interests.includes(detectedTopic.topic)) {
        userModel.interests.push(detectedTopic.topic);
      }
    }

    // Update expertise (simplified scoring)
    const expertise = userModel.expertise[detectedTopic.topic] || 0;
    const complexityScore = this.calculateMessageComplexity(turn.content);
    userModel.expertise[detectedTopic.topic] = Math.min(expertise + (complexityScore * 0.1), 1.0);

    // Update communication style
    const styleIndicators = this.analyzeCommunicationStyle(turn.content);
    if (styleIndicators.formal > styleIndicators.casual) {
      userModel.communicationStyle = 'formal';
    } else if (styleIndicators.casual > styleIndicators.formal) {
      userModel.communicationStyle = 'casual';
    }

    // Update preferences based on requests
    this.extractPreferences(context, turn.content, intent);
  }

  private updateConversationFlow(context: ConversationContext, intent: any) {
    const currentPhase = context.conversationFlow.phase;
    
    switch (intent.intent) {
      case 'greeting':
        context.conversationFlow.phase = 'greeting';
        context.conversationFlow.nextExpectedIntent = 'task_request';
        break;
        
      case 'content_request':
        context.conversationFlow.phase = 'task_execution';
        context.conversationFlow.nextExpectedIntent = 'content_modification';
        break;
        
      case 'question':
        context.conversationFlow.phase = 'exploration';
        context.conversationFlow.nextExpectedIntent = 'clarification';
        break;
        
      case 'goodbye':
        context.conversationFlow.phase = 'conclusion';
        break;
    }
  }

  private calculateMessageComplexity(content: string): number {
    const words = content.split(/\s+/);
    const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;
    const sentenceCount = content.split(/[.!?]+/).filter(s => s.trim()).length;
    const avgWordsPerSentence = words.length / Math.max(sentenceCount, 1);
    
    // Complexity indicators
    const technicalTerms = [
      'implementation', 'architecture', 'methodology', 'optimization',
      'algorithm', 'framework', 'infrastructure', 'integration'
    ];
    
    const technicalTermCount = technicalTerms
      .filter(term => content.toLowerCase().includes(term)).length;
    
    // Normalize to 0-1 scale
    const lengthScore = Math.min(avgWordLength / 10, 1);
    const sentenceScore = Math.min(avgWordsPerSentence / 20, 1);
    const technicalScore = Math.min(technicalTermCount / 3, 1);
    
    return (lengthScore + sentenceScore + technicalScore) / 3;
  }

  private analyzeCommunicationStyle(content: string): { formal: number; casual: number } {
    const formalIndicators = [
      'please', 'kindly', 'would you', 'could you', 'may i',
      'furthermore', 'however', 'therefore', 'consequently'
    ];
    
    const casualIndicators = [
      'hey', 'hi', 'cool', 'awesome', 'yeah', 'ok', 'gonna',
      'wanna', 'kinda', 'sorta', 'bhai', 'yaar'
    ];
    
    const lowerContent = content.toLowerCase();
    
    const formalScore = formalIndicators
      .filter(indicator => lowerContent.includes(indicator)).length;
    
    const casualScore = casualIndicators
      .filter(indicator => lowerContent.includes(indicator)).length;
    
    return { formal: formalScore, casual: casualScore };
  }

  private extractPreferences(context: ConversationContext, content: string, intent: any) {
    const lowerContent = content.toLowerCase();
    const preferences = context.userModel.preferences;

    // Language preferences
    if (lowerContent.includes('hindi') || lowerContent.includes('हिंदी')) {
      preferences.preferredLanguage = 'hi';
    } else if (lowerContent.includes('hinglish')) {
      preferences.preferredLanguage = 'hinglish';
    }

    // Content type preferences
    if (lowerContent.includes('short') || lowerContent.includes('brief')) {
      preferences.contentLength = 'short';
    } else if (lowerContent.includes('detailed') || lowerContent.includes('comprehensive')) {
      preferences.contentLength = 'long';
    }

    // Research depth preferences
    if (lowerContent.includes('research') || lowerContent.includes('thorough')) {
      preferences.researchDepth = 'comprehensive';
    }

    // Tone preferences
    if (lowerContent.includes('formal')) {
      preferences.preferredTone = 'formal';
    } else if (lowerContent.includes('casual') || lowerContent.includes('friendly')) {
      preferences.preferredTone = 'casual';
    }
  }

  private manageContextWindow(context: ConversationContext) {
    const { contextWindow, turns } = context;

    // Check if compression is needed
    if (contextWindow.compressionEnabled && turns.length > contextWindow.summaryThreshold) {
      this.compressOldTurns(context);
    }
    
    // Maintain maximum turns
    if (turns.length > contextWindow.maxTurns) {
      const turnsToRemove = turns.length - contextWindow.maxTurns;
      context.turns = turns.slice(turnsToRemove);
      
      this.emit('contextTrimmed', context, turnsToRemove);
    }
  }

  private compressOldTurns(context: ConversationContext) {
    const { turns } = context;
    const compressionThreshold = Math.floor(turns.length * 0.3);
    
    if (compressionThreshold > 5) {
      const turnsToCompress = turns.slice(0, compressionThreshold);
      const summary = this.createTurnsSummary(turnsToCompress);
      
      // Replace old turns with summary
      const summaryTurn: ConversationTurn = {
        id: this.generateTurnId(),
        role: 'system',
        content: `[Conversation Summary]: ${summary}`,
        timestamp: turnsToCompress[0].timestamp,
        metadata: { 
          type: 'summary', 
          compressedTurns: turnsToCompress.length 
        }
      };

      context.turns = [summaryTurn, ...turns.slice(compressionThreshold)];
      
      this.emit('contextCompressed', context, turnsToCompress.length);
    }
  }

  private createTurnsSummary(turns: ConversationTurn[]): string {
    const topics = [...new Set(turns
      .map(turn => turn.metadata?.topic)
      .filter(Boolean))];
    
    const userMessages = turns.filter(turn => turn.role === 'user').length;
    const assistantMessages = turns.filter(turn => turn.role === 'assistant').length;
    
    const contentGenerated = turns.filter(turn => 
      turn.role === 'assistant' && turn.metadata?.generatedContent
    ).length;

    return `Previous conversation covered ${topics.join(', ')}. ` +
           `${userMessages} user messages, ${assistantMessages} assistant responses. ` +
           `${contentGenerated} pieces of content generated.`;
  }

  // Public methods for context retrieval and analysis
  
  getRecentContext(sessionId: string, turnCount: number = 10): ConversationTurn[] {
    const context = this.contexts.get(sessionId);
    if (!context) return [];
    
    return context.turns.slice(-turnCount);
  }

  getTopicHistory(sessionId: string): string[] {
    const context = this.contexts.get(sessionId);
    return context?.topics.history || [];
  }

  getCurrentTopic(sessionId: string): string | undefined {
    const context = this.contexts.get(sessionId);
    return context?.topics.current;
  }

  getUserPreferences(sessionId: string): Record<string, any> {
    const context = this.contexts.get(sessionId);
    return context?.userModel.preferences || {};
  }

  getUserInterests(sessionId: string): string[] {
    const context = this.contexts.get(sessionId);
    return context?.userModel.interests || [];
  }

  getConversationPhase(sessionId: string): string {
    const context = this.contexts.get(sessionId);
    return context?.conversationFlow.phase || 'unknown';
  }

  buildContextPrompt(sessionId: string): string {
    const context = this.contexts.get(sessionId);
    if (!context) return '';

    const recentTurns = this.getRecentContext(sessionId, 5);
    const currentTopic = context.topics.current;
    const userPrefs = context.userModel.preferences;
    const phase = context.conversationFlow.phase;

    let prompt = `# Conversation Context\n`;
    
    if (currentTopic) {
      prompt += `Current Topic: ${currentTopic}\n`;
    }
    
    if (Object.keys(userPrefs).length > 0) {
      prompt += `User Preferences: ${JSON.stringify(userPrefs)}\n`;
    }
    
    prompt += `Conversation Phase: ${phase}\n`;
    
    if (recentTurns.length > 0) {
      prompt += `\n## Recent Messages:\n`;
      recentTurns.forEach(turn => {
        prompt += `${turn.role}: ${turn.content.substring(0, 200)}\n`;
      });
    }

    return prompt;
  }

  // Context management methods

  updateContextWindow(sessionId: string, maxTurns: number, summaryThreshold: number) {
    const context = this.contexts.get(sessionId);
    if (context) {
      context.contextWindow.maxTurns = maxTurns;
      context.contextWindow.summaryThreshold = summaryThreshold;
    }
  }

  clearContext(sessionId: string) {
    const context = this.contexts.get(sessionId);
    if (context) {
      context.turns = [];
      context.topics = { history: [], transitions: [] };
      context.conversationFlow.phase = 'greeting';
      
      this.emit('contextCleared', context);
    }
  }

  deleteContext(sessionId: string) {
    const context = this.contexts.get(sessionId);
    this.contexts.delete(sessionId);
    
    if (context) {
      this.emit('contextDeleted', context);
    }
  }

  getContextStatistics() {
    const contexts = Array.from(this.contexts.values());
    
    return {
      totalContexts: contexts.length,
      avgTurnsPerContext: contexts.reduce((sum, ctx) => sum + ctx.turns.length, 0) / contexts.length || 0,
      avgTopicsPerContext: contexts.reduce((sum, ctx) => sum + ctx.topics.history.length + (ctx.topics.current ? 1 : 0), 0) / contexts.length || 0,
      mostCommonTopics: this.getMostCommonTopics(contexts),
      phaseDistribution: this.getPhaseDistribution(contexts)
    };
  }

  private getMostCommonTopics(contexts: ConversationContext[]): Array<{topic: string, count: number}> {
    const topicCounts = new Map<string, number>();
    
    contexts.forEach(ctx => {
      ctx.topics.history.forEach(topic => {
        topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
      });
      if (ctx.topics.current) {
        topicCounts.set(ctx.topics.current, (topicCounts.get(ctx.topics.current) || 0) + 1);
      }
    });

    return Array.from(topicCounts.entries())
      .map(([topic, count]) => ({topic, count}))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private getPhaseDistribution(contexts: ConversationContext[]) {
    const phases = contexts.map(ctx => ctx.conversationFlow.phase);
    const distribution = phases.reduce((acc, phase) => {
      acc[phase] = (acc[phase] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return distribution;
  }

  private generateTurnId(): string {
    return `turn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  private updateUserInterests(context: ConversationContext, topic?: string) {
    if (topic && !context.userModel.interests.includes(topic)) {
      context.userModel.interests.push(topic);
    }
  }
}

// Topic Classification Helper Class
class TopicClassifier {
  private topicKeywords = {
    'podcasting': ['podcast', 'podcasting', 'audio', 'recording', 'microphone', 'host', 'guest', 'episode'],
    'technology': ['tech', 'technology', 'software', 'hardware', 'AI', 'machine learning', 'programming'],
    'business': ['business', 'startup', 'entrepreneur', 'marketing', 'sales', 'revenue', 'profit'],
    'content-creation': ['content', 'creation', 'writing', 'video', 'blog', 'social media', 'creator'],
    'education': ['education', 'learning', 'teaching', 'course', 'tutorial', 'training', 'skill'],
    'health': ['health', 'fitness', 'wellness', 'medicine', 'exercise', 'nutrition', 'mental health'],
    'entertainment': ['entertainment', 'movies', 'music', 'games', 'sports', 'celebrity', 'comedy']
  };

  classifyTopic(content: string): { topic: string; confidence: number } {
    const lowerContent = content.toLowerCase();
    let bestTopic = 'general';
    let maxScore = 0;

    Object.entries(this.topicKeywords).forEach(([topic, keywords]) => {
      const score = keywords.filter(keyword => lowerContent.includes(keyword)).length;
      if (score > maxScore) {
        maxScore = score;
        bestTopic = topic;
      }
    });

    const confidence = Math.min(maxScore / 3, 1.0); // Normalize to 0-1
    return { topic: bestTopic, confidence };
  }
}

// Intent Classification Helper Class
class IntentClassifier {
  private intentPatterns = {
    'greeting': ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'namaste', 'salaam'],
    'content_request': ['create', 'generate', 'make', 'write', 'produce', 'build', 'article', 'poll', 'question'],
    'question': ['what', 'how', 'when', 'where', 'why', 'which', 'can you', 'do you'],
    'improvement': ['improve', 'better', 'enhance', 'fix', 'modify', 'change', 'update'],
    'goodbye': ['bye', 'goodbye', 'see you', 'thanks', 'thank you', 'that\'s all'],
    'help': ['help', 'assist', 'support', 'guide', 'explain', 'show me']
  };

  classifyIntent(content: string): { intent: string; confidence: number } {
    const lowerContent = content.toLowerCase();
    let bestIntent = 'general';
    let maxScore = 0;

    Object.entries(this.intentPatterns).forEach(([intent, patterns]) => {
      const score = patterns.filter(pattern => lowerContent.includes(pattern)).length;
      if (score > maxScore) {
        maxScore = score;
        bestIntent = intent;
      }
    });

    const confidence = Math.min(maxScore / 2, 1.0); // Normalize to 0-1
    return { intent: bestIntent, confidence };
  }
}

export { ConversationContext };