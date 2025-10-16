
import { EventEmitter } from 'events';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface SessionConfig {
  persistToDisk: boolean;
  maxSessions: number;
  sessionTimeout: number; // milliseconds
  compressionEnabled: boolean;
  sessionStoragePath?: string;
  enableBackups?: boolean;
  maxBackups?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  metadata?: {
    contentType?: string;
    language?: string;
    topic?: string;
    generatedContent?: boolean;
    researchSources?: number;
    confidence?: number;
    [key: string]: any;
  };
}

export interface SessionState {
  id: string;
  userId?: string;
  createdAt: number;
  lastActiveAt: number;
  messages: ChatMessage[];
  context: {
    currentTopic?: string;
    conversationFlow: string[];
    userPreferences: {
      language: string;
      contentType: string;
      writingStyle: string;
      researchDepth: string;
      [key: string]: any;
    };
    sessionStats: {
      messageCount: number;
      topicsDiscussed: string[];
      contentGenerated: number;
      researchConducted: number;
    };
  };
  metadata: {
    userAgent?: string;
    ipAddress?: string;
    location?: string;
    device?: string;
    [key: string]: any;
  };
}

export interface SessionAnalytics {
  totalSessions: number;
  activeSessions: number;
  averageSessionDuration: number;
  messageVelocity: number;
  topTopics: { topic: string; count: number }[];
  languageDistribution: { language: string; count: number }[];
}

export class EnhancedSessionManager extends EventEmitter {
  private sessions: Map<string, SessionState> = new Map();
  private config: SessionConfig;
  private persistenceTimer?: NodeJS.Timeout;
  private cleanupTimer?: NodeJS.Timeout;
  
  private readonly STORAGE_PATH: string;
  private readonly BACKUP_PATH: string;

  constructor(config: SessionConfig) {
    super();
    
    this.config = {
      sessionStoragePath: './data/sessions',
      enableBackups: true,
      maxBackups: 5,
      ...config
    };

    this.STORAGE_PATH = path.resolve(this.config.sessionStoragePath!);
    this.BACKUP_PATH = path.join(this.STORAGE_PATH, 'backups');

    this.initializeStorage();
    this.startPeriodicTasks();
  }

  private async initializeStorage() {
    if (this.config.persistToDisk) {
      try {
        await fs.mkdir(this.STORAGE_PATH, { recursive: true });
        if (this.config.enableBackups) {
          await fs.mkdir(this.BACKUP_PATH, { recursive: true });
        }
        
        // Load existing sessions
        await this.loadPersistedSessions();
        
        console.log(`[SessionManager] Initialized with ${this.sessions.size} existing sessions`);
      } catch (error) {
        console.error('[SessionManager] Failed to initialize storage:', error);
      }
    }
  }

  private async loadPersistedSessions() {
    try {
      const files = await fs.readdir(this.STORAGE_PATH);
      const sessionFiles = files.filter(file => file.endsWith('.json') && file !== 'analytics.json');

      for (const file of sessionFiles) {
        try {
          const filePath = path.join(this.STORAGE_PATH, file);
          const sessionData = await fs.readFile(filePath, 'utf-8');
          const session: SessionState = JSON.parse(sessionData);
          
          // Check if session is still valid
          if (this.isSessionValid(session)) {
            this.sessions.set(session.id, session);
          } else {
            // Remove expired session file
            await fs.unlink(filePath);
          }
        } catch (error) {
          console.warn(`[SessionManager] Failed to load session ${file}:`, error);
        }
      }
    } catch (error) {
      console.warn('[SessionManager] Failed to load persisted sessions:', error);
    }
  }

  private startPeriodicTasks() {
    // Periodic persistence
    if (this.config.persistToDisk) {
      this.persistenceTimer = setInterval(() => {
        this.persistAllSessions();
      }, 30000); // Persist every 30 seconds
    }

    // Periodic cleanup
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpiredSessions();
    }, 60000); // Cleanup every minute
  }

  async createSession(sessionId: string, metadata: any = {}): Promise<SessionState> {
    const session: SessionState = {
      id: sessionId,
      userId: metadata.userId,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      messages: [],
      context: {
        conversationFlow: [],
        userPreferences: {
          language: metadata.preferences?.language || 'en',
          contentType: metadata.preferences?.contentType || 'conversation',
          writingStyle: metadata.preferences?.writingStyle || 'conversational',
          researchDepth: metadata.preferences?.researchDepth || 'basic',
          ...metadata.preferences
        },
        sessionStats: {
          messageCount: 0,
          topicsDiscussed: [],
          contentGenerated: 0,
          researchConducted: 0
        }
      },
      metadata: {
        userAgent: metadata.userAgent,
        ipAddress: metadata.ipAddress,
        location: metadata.location,
        device: metadata.device,
        ...metadata
      }
    };

    this.sessions.set(sessionId, session);
    
    // Emit session created event
    this.emit('sessionCreated', session);
    
    // Persist immediately if enabled
    if (this.config.persistToDisk) {
      await this.persistSession(session);
    }

    console.log(`[SessionManager] Created new session: ${sessionId}`);
    return session;
  }

  async getSession(sessionId: string): Promise<SessionState | null> {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      // Try to load from disk if persistence is enabled
      if (this.config.persistToDisk) {
        const loadedSession = await this.loadSessionFromDisk(sessionId);
        if (loadedSession && this.isSessionValid(loadedSession)) {
          this.sessions.set(sessionId, loadedSession);
          return loadedSession;
        }
      }
      return null;
    }

    // Check if session is still valid
    if (!this.isSessionValid(session)) {
      await this.deleteSession(sessionId);
      return null;
    }

    // Update last active time
    session.lastActiveAt = Date.now();
    return session;
  }

  async addMessage(sessionId: string, message: ChatMessage): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Ensure message has required fields
    const fullMessage: ChatMessage = {
      id: message.id || uuidv4(),
      timestamp: message.timestamp || Date.now(),
      ...message
    };

    session.messages.push(fullMessage);
    session.lastActiveAt = Date.now();
    session.context.sessionStats.messageCount++;

    // Update conversation flow
    if (message.role === 'user') {
      session.context.conversationFlow.push('user_input');
    } else if (message.role === 'assistant') {
      session.context.conversationFlow.push('ai_response');
      
      // Track content generation
      if (message.metadata?.generatedContent) {
        session.context.sessionStats.contentGenerated++;
      }
      
      // Track research usage
      if (message.metadata?.researchSources && message.metadata.researchSources > 0) {
        session.context.sessionStats.researchConducted++;
      }
    }

    // Update current topic if provided
    if (message.metadata?.topic) {
      session.context.currentTopic = message.metadata.topic;
      
      // Add to discussed topics if not already present
      if (!session.context.sessionStats.topicsDiscussed.includes(message.metadata.topic)) {
        session.context.sessionStats.topicsDiscussed.push(message.metadata.topic);
      }
    }

    // Emit message added event
    this.emit('messageAdded', session, fullMessage);
    
    // Auto-persist if enabled
    if (this.config.persistToDisk) {
      await this.persistSession(session);
    }
  }

  async updateUserPreferences(sessionId: string, preferences: any): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    session.context.userPreferences = {
      ...session.context.userPreferences,
      ...preferences
    };

    session.lastActiveAt = Date.now();

    // Emit preferences updated event
    this.emit('preferencesUpdated', session);
    
    if (this.config.persistToDisk) {
      await this.persistSession(session);
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    
    this.sessions.delete(sessionId);
    
    // Remove from disk if persistence is enabled
    if (this.config.persistToDisk) {
      try {
        const filePath = path.join(this.STORAGE_PATH, `${sessionId}.json`);
        await fs.unlink(filePath);
      } catch (error) {
        // File might not exist, which is fine
      }
    }

    if (session) {
      this.emit('sessionDeleted', session);
    }
  }

  async clearSession(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Keep session but clear messages and reset context
    session.messages = [];
    session.context.conversationFlow = [];
    session.context.currentTopic = undefined;
    session.context.sessionStats = {
      messageCount: 0,
      topicsDiscussed: [],
      contentGenerated: 0,
      researchConducted: 0
    };
    session.lastActiveAt = Date.now();

    this.emit('sessionCleared', session);
    
    if (this.config.persistToDisk) {
      await this.persistSession(session);
    }
  }

  getSessionAnalytics(): SessionAnalytics {
    const sessions = Array.from(this.sessions.values());
    const now = Date.now();
    
    // Calculate active sessions (active in last hour)
    const activeSessions = sessions.filter(s => now - s.lastActiveAt < 3600000);
    
    // Calculate average session duration
    const totalDuration = sessions.reduce((sum, s) => sum + (s.lastActiveAt - s.createdAt), 0);
    const averageSessionDuration = sessions.length > 0 ? totalDuration / sessions.length : 0;
    
    // Calculate message velocity (messages per minute)
    const totalMessages = sessions.reduce((sum, s) => sum + s.messages.length, 0);
    const totalTime = sessions.reduce((sum, s) => sum + (s.lastActiveAt - s.createdAt), 0);
    const messageVelocity = totalTime > 0 ? (totalMessages / (totalTime / 60000)) : 0;
    
    // Top topics
    const topicCounts = new Map<string, number>();
    sessions.forEach(s => {
      s.context.sessionStats.topicsDiscussed.forEach(topic => {
        topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
      });
    });
    
    const topTopics = Array.from(topicCounts.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    // Language distribution
    const languageCounts = new Map<string, number>();
    sessions.forEach(s => {
      const lang = s.context.userPreferences.language;
      languageCounts.set(lang, (languageCounts.get(lang) || 0) + 1);
    });
    
    const languageDistribution = Array.from(languageCounts.entries())
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalSessions: sessions.length,
      activeSessions: activeSessions.length,
      averageSessionDuration,
      messageVelocity,
      topTopics,
      languageDistribution
    };
  }

  private isSessionValid(session: SessionState): boolean {
    const now = Date.now();
    return (now - session.lastActiveAt) < this.config.sessionTimeout;
  }

  private async persistSession(session: SessionState): Promise<void> {
    if (!this.config.persistToDisk) return;

    try {
      const filePath = path.join(this.STORAGE_PATH, `${session.id}.json`);
      const sessionData = JSON.stringify(session, null, 2);
      
      if (this.config.compressionEnabled) {
        // Could add compression here
      }
      
      await fs.writeFile(filePath, sessionData, 'utf-8');
    } catch (error) {
      console.error(`[SessionManager] Failed to persist session ${session.id}:`, error);
    }
  }

  private async persistAllSessions(): Promise<void> {
    const sessions = Array.from(this.sessions.values());
    const persistPromises = sessions.map(session => this.persistSession(session));
    
    try {
      await Promise.allSettled(persistPromises);
      console.log(`[SessionManager] Persisted ${sessions.length} sessions`);
    } catch (error) {
      console.error('[SessionManager] Error during bulk persistence:', error);
    }
  }

  private async loadSessionFromDisk(sessionId: string): Promise<SessionState | null> {
    try {
      const filePath = path.join(this.STORAGE_PATH, `${sessionId}.json`);
      const sessionData = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(sessionData);
    } catch (error) {
      return null;
    }
  }

  private async cleanupExpiredSessions(): Promise<void> {
    const now = Date.now();
    const expiredSessions: string[] = [];

    for (const [sessionId, session] of this.sessions.entries()) {
      if (!this.isSessionValid(session)) {
        expiredSessions.push(sessionId);
      }
    }

    // Remove expired sessions
    for (const sessionId of expiredSessions) {
      await this.deleteSession(sessionId);
    }

    if (expiredSessions.length > 0) {
      console.log(`[SessionManager] Cleaned up ${expiredSessions.length} expired sessions`);
      this.emit('sessionsCleanedUp', expiredSessions.length);
    }

    // Enforce max sessions limit
    if (this.sessions.size > this.config.maxSessions) {
      const sessionsArray = Array.from(this.sessions.entries());
      // Sort by last active time, remove oldest
      sessionsArray.sort(([,a], [,b]) => a.lastActiveAt - b.lastActiveAt);
      
      const toRemove = sessionsArray.slice(0, this.sessions.size - this.config.maxSessions);
      for (const [sessionId] of toRemove) {
        await this.deleteSession(sessionId);
      }
      
      console.log(`[SessionManager] Removed ${toRemove.length} sessions to enforce limit`);
    }
  }

  async createBackup(): Promise<string> {
    if (!this.config.enableBackups) {
      throw new Error('Backups are not enabled');
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(this.BACKUP_PATH, `sessions-backup-${timestamp}.json`);
    
    const allSessions = Object.fromEntries(this.sessions);
    await fs.writeFile(backupFile, JSON.stringify(allSessions, null, 2));
    
    // Clean up old backups
    await this.cleanupOldBackups();
    
    console.log(`[SessionManager] Created backup: ${backupFile}`);
    return backupFile;
  }

  private async cleanupOldBackups(): Promise<void> {
    try {
      const files = await fs.readdir(this.BACKUP_PATH);
      const backupFiles = files
        .filter(file => file.startsWith('sessions-backup-') && file.endsWith('.json'))
        .sort()
        .reverse(); // Newest first

      if (backupFiles.length > this.config.maxBackups!) {
        const toDelete = backupFiles.slice(this.config.maxBackups!);
        for (const file of toDelete) {
          await fs.unlink(path.join(this.BACKUP_PATH, file));
        }
      }
    } catch (error) {
      console.warn('[SessionManager] Failed to cleanup old backups:', error);
    }
  }

  // Graceful shutdown
  async shutdown(): Promise<void> {
    console.log('[SessionManager] Shutting down...');
    
    // Clear timers
    if (this.persistenceTimer) {
      clearInterval(this.persistenceTimer);
    }
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }

    // Final persistence
    if (this.config.persistToDisk) {
      await this.persistAllSessions();
      await this.createBackup();
    }

    console.log('[SessionManager] Shutdown complete');
  }

  // Health check
  getHealthStatus() {
    return {
      totalSessions: this.sessions.size,
      memoryUsage: process.memoryUsage(),
      uptime: process.uptime(),
      storageEnabled: this.config.persistToDisk,
      backupsEnabled: this.config.enableBackups
    };
  }
}