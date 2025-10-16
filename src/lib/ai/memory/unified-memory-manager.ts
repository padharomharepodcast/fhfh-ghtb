import { EventEmitter } from 'events';
import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Import your new memory components
import { EnhancedSessionManager } from './enhanced-session-manager';
import { ConversationContextManager } from './conversation-context';
import { UserPreferenceEngine } from './user-preferences';

// Re-export interfaces for compatibility
export interface ChatMessage {
  id: string;
  timestamp: string;
  role: 'user' | 'assistant';
  content: string;
  context?: {
    topic?: string;
    contentType?: string;
    language?: string;
    personality?: string;
    researchDepth?: string;
  };
  metadata?: {
    wordCount?: number;
    sentiment?: string;
    keywords?: string[];
    intent?: string;
    contentType?: string;
    language?: string;
    topic?: string;
    generatedContent?: boolean;
    researchSources?: number;
    confidence?: number;
    [key: string]: any;
  };
}

export interface ChatSession {
  id: string;
  startTime: string;
  lastActivity: string;
  messages: ChatMessage[];
  context: {
    currentTopic?: string;
    contentType?: string;
    language?: string;
    personality?: string;
    researchDepth?: string;
    userPreferences?: Record<string, any>;
  };
  summary?: string;
  tags?: string[];
}

export interface GlobalContext {
  userPreferences: {
    language: string;
    contentType: string;
    writingStyle: string;
    researchDepth: string;
    personality?: string;
  };
  conversationHistory: ChatMessage[];
  topics: Record<string, {
    count: number;
    lastUsed: string;
    relatedTopics: string[];
    userInterest: number;
  }>;
  relationships: Record<string, string[]>;
  patterns: {
    commonRequests: string[];
    userBehavior: Record<string, any>;
    timePatterns: Record<string, any>;
  };
}

export interface MemoryData {
  version: string;
  lastUpdated: string;
  sessions: Record<string, ChatSession>;
  globalContext: GlobalContext;
  statistics: {
    totalSessions: number;
    totalMessages: number;
    averageSessionLength: number;
    mostUsedTopics: Array<{topic: string, count: number}>;
    userBehaviorPatterns: Record<string, any>;
  };
}

export class UnifiedMemoryManager extends EventEmitter {
  private static instance: UnifiedMemoryManager;
  private sessionManager: EnhancedSessionManager;
  private conversationContext: ConversationContextManager;
  private userPreferences: UserPreferenceEngine;
  private memoryData: MemoryData;
  private memoryFilePath: string;
  private currentSessionId: string;

  private constructor() {
    super();
    this.memoryFilePath = path.resolve(process.cwd(), 'src/data/chatbot-memory.json');
    
    // Initialize your new memory components
    this.sessionManager = new EnhancedSessionManager({
      persistToDisk: true,
      maxSessions: 100,
      sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
      compressionEnabled: true,
      enableBackups: true,
      maxBackups: 5
    });

    this.conversationContext = new ConversationContextManager();
    this.userPreferences = new UserPreferenceEngine();
    
    this.memoryData = this.loadMemory();
    this.currentSessionId = this.generateSessionId();
  }

  public static getInstance(): UnifiedMemoryManager {
    if (!UnifiedMemoryManager.instance) {
      UnifiedMemoryManager.instance = new UnifiedMemoryManager();
    }
    return UnifiedMemoryManager.instance;
  }

  private loadMemory(): MemoryData {
    try {
      if (fsSync.existsSync(this.memoryFilePath)) {
        const data = fsSync.readFileSync(this.memoryFilePath, 'utf-8');
        const memoryData = JSON.parse(data) as MemoryData;

        // Ensure patterns structure is properly initialized
        if (!memoryData.globalContext.patterns) {
          memoryData.globalContext.patterns = {
            commonRequests: [],
            userBehavior: {},
            timePatterns: {}
          };
        } else {
          // Ensure all pattern properties exist
          if (!memoryData.globalContext.patterns.commonRequests) {
            memoryData.globalContext.patterns.commonRequests = [];
          }
          if (!memoryData.globalContext.patterns.userBehavior) {
            memoryData.globalContext.patterns.userBehavior = {};
          }
          if (!memoryData.globalContext.patterns.timePatterns) {
            memoryData.globalContext.patterns.timePatterns = {};
          }
        }

        return memoryData;
      }
    } catch (error) {
      console.error('Error loading memory:', error);
    }

    // Return default memory structure
    return {
      version: '1.0',
      lastUpdated: new Date().toISOString(),
      sessions: {},
      globalContext: {
        userPreferences: {
          language: 'hinglish',
          contentType: 'article',
          writingStyle: 'conversational',
          researchDepth: 'comprehensive'
        },
        conversationHistory: [],
        topics: {},
        relationships: {},
        patterns: {
          commonRequests: [],
          userBehavior: {},
          timePatterns: {}
        }
      },
      statistics: {
        totalSessions: 0,
        totalMessages: 0,
        averageSessionLength: 0,
        mostUsedTopics: [],
        userBehaviorPatterns: {}
      }
    };
  }

  private saveMemory(): void {
    try {
      this.memoryData.lastUpdated = new Date().toISOString();
      fsSync.writeFileSync(this.memoryFilePath, JSON.stringify(this.memoryData, null, 2));
    } catch (error) {
      console.error('Error saving memory:', error);
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Session Management Methods
  startNewSession(): ChatSession {
    const sessionId = this.generateSessionId();
    const session: ChatSession = {
      id: sessionId,
      startTime: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      messages: [],
      context: {
        language: this.memoryData.globalContext.userPreferences.language,
        contentType: this.memoryData.globalContext.userPreferences.contentType,
        researchDepth: this.memoryData.globalContext.userPreferences.researchDepth
      },
      tags: []
    };

    this.memoryData.sessions[sessionId] = session;
    this.currentSessionId = sessionId;
    this.memoryData.statistics.totalSessions++;
    
    this.saveMemory();
    return session;
  }

  getCurrentSession(): ChatSession | null {
    return this.memoryData.sessions[this.currentSessionId] || null;
  }

  // Message Management Methods
  addMessage(content: string, role: 'user' | 'assistant', metadata?: any): ChatMessage {
    let session = this.getCurrentSession();
    if (!session) {
      // Create a new session if none exists
      this.startNewSession();
      session = this.getCurrentSession();
    }

    const message: ChatMessage = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      role,
      content,
      metadata: {
        ...metadata,
        wordCount: content.split(' ').length
      }
    };

    if (session) {
      session.messages.push(message);
      session.lastActivity = new Date().toISOString();
    }
    this.memoryData.statistics.totalMessages++;

    // Update patterns
    this.updatePatterns(message);

    this.saveMemory();
    return message;
  }

  private updatePatterns(message: ChatMessage): void {
    const patterns = this.memoryData.globalContext.patterns;

    // Ensure patterns structure exists
    if (!patterns.commonRequests) {
      patterns.commonRequests = [];
    }
    if (!patterns.timePatterns) {
      patterns.timePatterns = {};
    }
    if (!patterns.userBehavior) {
      patterns.userBehavior = {};
    }

    // Update common requests
    const intent = message.metadata?.intent;
    if (intent && !patterns.commonRequests.includes(intent)) {
      patterns.commonRequests.push(intent);
      if (patterns.commonRequests.length > 20) {
        patterns.commonRequests = patterns.commonRequests.slice(-20);
      }
    }

    // Update time patterns
    const hour = new Date(message.timestamp).getHours();
    if (!patterns.timePatterns[hour]) {
      patterns.timePatterns[hour] = 0;
    }
    patterns.timePatterns[hour]++;
  }

  // Context Management Methods
  updateContext(updates: Partial<ChatSession['context']>): void {
    const session = this.getCurrentSession();
    if (!session) {
      throw new Error('No active session');
    }

    session.context = { ...session.context, ...updates };
    this.saveMemory();
  }

  buildContextForAI(): string {
    const session = this.getCurrentSession();
    const preferences = this.getUserPreferences();
    const recentMessages = this.getRecentContext(5);
    const topTopics = this.getMostUsedTopics(5);

    let context = `CONVERSATION CONTEXT:\n`;
    context += `Current Session: ${session?.id || 'None'}\n`;
    context += `Session Start: ${session?.startTime || 'N/A'}\n\n`;

    context += `USER PREFERENCES:\n`;
    context += `- Language: ${preferences.language}\n`;
    context += `- Content Type: ${preferences.contentType}\n`;
    context += `- Writing Style: ${preferences.writingStyle}\n`;
    context += `- Research Depth: ${preferences.researchDepth}\n\n`;

    if (topTopics.length > 0) {
      context += `FREQUENT TOPICS:\n`;
      topTopics.forEach(topic => {
        context += `- ${topic.topic} (${topic.count} times)\n`;
      });
      context += `\n`;
    }

    if (recentMessages.length > 0) {
      context += `RECENT CONVERSATION:\n`;
      recentMessages.slice(-3).forEach(msg => {
        context += `${msg.role}: ${msg.content.substring(0, 100)}${msg.content.length > 100 ? '...' : ''}\n`;
      });
      context += `\n`;
    }

    if (session && session.context.currentTopic) {
      context += `CURRENT TOPIC: ${session.context.currentTopic}\n`;
    }

    return context;
  }

  getRecentContext(count: number = 5): ChatMessage[] {
    const session = this.getCurrentSession();
    if (!session) {
      return [];
    }
    return session.messages.slice(-count);
  }

  getUserPreferences(): GlobalContext['userPreferences'] {
    return this.memoryData.globalContext.userPreferences;
  }

  getMostUsedTopics(count: number = 5): Array<{topic: string, count: number}> {
    return this.memoryData.statistics.mostUsedTopics.slice(0, count);
  }

  getMemoryStatistics(): MemoryData['statistics'] {
    return this.memoryData.statistics;
  }

  // Compatibility methods for existing code
  getMemoryData(): MemoryData {
    return this.memoryData;
  }

  // Integration with your new memory components
  getSessionManager(): EnhancedSessionManager {
    return this.sessionManager;
  }

  getConversationContext(): ConversationContextManager {
    return this.conversationContext;
  }

  getUserPreferencesManager(): UserPreferenceEngine {
    return this.userPreferences;
  }
}
