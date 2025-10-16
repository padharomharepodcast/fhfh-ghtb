import { EventEmitter } from 'events';

export interface ResearchProgress {
  phase: 'planning' | 'collection' | 'verification' | 'analysis' | 'complete' | 'error';
  progress: number; // 0-100
  message: string;
  details: string;
  sourcesFound?: number;
  currentAction?: string;
  timestamp: number;
  metadata?: {
    estimatedTimeRemaining?: number;
    currentStep?: string;
    totalSteps?: number;
    completedSteps?: number;
  };
}

export interface ResearchSession {
  sessionId: string;
  startTime: number;
  endTime?: number;
  totalProgress: number;
  currentPhase: ResearchProgress['phase'];
  updates: ResearchProgress[];
  isActive: boolean;
  error?: string;
  topic?: string;
  researchDepth?: string;
  results?: {
    sources: any[];
    summary: string;
    keywords: string[];
    confidence: number;
  };
}

export class ResearchTracker extends EventEmitter {
  private sessions: Map<string, ResearchSession> = new Map();
  private activeSessions: Set<string> = new Set();

  constructor() {
    super();
  }

  startSession(sessionId: string, topic: string, researchDepth: string = 'comprehensive'): ResearchSession {
    const session: ResearchSession = {
      sessionId,
      startTime: Date.now(),
      totalProgress: 0,
      currentPhase: 'planning',
      updates: [],
      isActive: true,
      topic,
      researchDepth
    };

    this.sessions.set(sessionId, session);
    this.activeSessions.add(sessionId);

    this.emit('sessionStarted', session);
    return session;
  }

  updateProgress(
    sessionId: string,
    phase: ResearchProgress['phase'],
    progress: number,
    message: string,
    details: string = '',
    metadata?: ResearchProgress['metadata']
  ): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.warn(`Research session ${sessionId} not found for progress update`);
      return;
    }

    const update: ResearchProgress = {
      phase,
      progress: Math.min(100, Math.max(0, progress)),
      message,
      details,
      timestamp: Date.now(),
      metadata
    };

    // Add sources found if available
    if (metadata?.currentStep?.includes('source')) {
      update.sourcesFound = this.extractSourceCount(message);
    }

    // Add current action
    update.currentAction = this.extractCurrentAction(message);

    session.updates.push(update);
    session.totalProgress = progress;
    session.currentPhase = phase;

    this.emit('progressUpdate', update, session);

    // Check if session is complete
    if (phase === 'complete' || phase === 'error') {
      this.endSession(sessionId, phase === 'error' ? 'Research completed with errors' : undefined);
    }
  }

  endSession(sessionId: string, error?: string, results?: any): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.warn(`Research session ${sessionId} not found for ending`);
      return;
    }

    session.endTime = Date.now();
    session.isActive = false;
    session.error = error;
    session.results = results;

    this.activeSessions.delete(sessionId);

    this.emit('sessionEnded', session);
  }

  getSession(sessionId: string): ResearchSession | undefined {
    return this.sessions.get(sessionId);
  }

  getActiveSessions(): ResearchSession[] {
    return Array.from(this.activeSessions)
      .map(id => this.sessions.get(id))
      .filter((session): session is ResearchSession => session !== undefined);
  }

  getAllSessions(): ResearchSession[] {
    return Array.from(this.sessions.values());
  }

  getSessionProgress(sessionId: string): {
    currentPhase: string;
    progress: number;
    message: string;
    estimatedTimeRemaining?: number;
    sourcesFound?: number;
  } | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    const latestUpdate = session.updates[session.updates.length - 1];
    if (!latestUpdate) return null;

    return {
      currentPhase: session.currentPhase,
      progress: session.totalProgress,
      message: latestUpdate.message,
      estimatedTimeRemaining: latestUpdate.metadata?.estimatedTimeRemaining,
      sourcesFound: latestUpdate.sourcesFound
    };
  }

  getSessionHistory(sessionId: string): ResearchProgress[] {
    const session = this.sessions.get(sessionId);
    return session ? session.updates : [];
  }

  getSessionStats(sessionId: string): {
    duration: number;
    totalUpdates: number;
    averageProgressPerUpdate: number;
    phaseBreakdown: Record<string, number>;
  } | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    const duration = (session.endTime || Date.now()) - session.startTime;
    const totalUpdates = session.updates.length;
    
    const phaseBreakdown: Record<string, number> = {};
    session.updates.forEach(update => {
      phaseBreakdown[update.phase] = (phaseBreakdown[update.phase] || 0) + 1;
    });

    const averageProgressPerUpdate = totalUpdates > 0 ? 
      session.updates.reduce((sum, update) => sum + update.progress, 0) / totalUpdates : 0;

    return {
      duration,
      totalUpdates,
      averageProgressPerUpdate,
      phaseBreakdown
    };
  }

  cleanupOldSessions(maxAgeHours: number = 24): void {
    const cutoffTime = Date.now() - (maxAgeHours * 60 * 60 * 1000);
    
    for (const [sessionId, session] of this.sessions.entries()) {
      if (!session.isActive && session.startTime < cutoffTime) {
        this.sessions.delete(sessionId);
        this.activeSessions.delete(sessionId);
      }
    }

    this.emit('sessionsCleaned', {
      cutoffTime,
      sessionsRemoved: this.sessions.size
    });
  }

  getOverallStats(): {
    totalSessions: number;
    activeSessions: number;
    averageSessionDuration: number;
    successRate: number;
  } {
    const allSessions = Array.from(this.sessions.values());
    const completedSessions = allSessions.filter(s => s.endTime);
    const successfulSessions = completedSessions.filter(s => !s.error);

    const averageDuration = completedSessions.length > 0 ?
      completedSessions.reduce((sum, s) => sum + ((s.endTime || 0) - s.startTime), 0) / completedSessions.length : 0;

    const successRate = completedSessions.length > 0 ?
      (successfulSessions.length / completedSessions.length) * 100 : 0;

    return {
      totalSessions: allSessions.length,
      activeSessions: this.activeSessions.size,
      averageSessionDuration: averageDuration,
      successRate
    };
  }

  private extractSourceCount(message: string): number | undefined {
    const sourceMatch = message.match(/(\d+)\s+sources?/i);
    return sourceMatch ? parseInt(sourceMatch[1]) : undefined;
  }

  private extractCurrentAction(message: string): string | undefined {
    // Extract action from common progress messages
    const actionPatterns = [
      /searching for (.+)/i,
      /analyzing (.+)/i,
      /verifying (.+)/i,
      /collecting (.+)/i,
      /processing (.+)/i
    ];

    for (const pattern of actionPatterns) {
      const match = message.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return undefined;
  }

  // Real-time streaming support
  createProgressStream(sessionId: string): {
    onUpdate: (callback: (update: ResearchProgress) => void) => void;
    onComplete: (callback: (session: ResearchSession) => void) => void;
    onError: (callback: (error: string) => void) => void;
    close: () => void;
  } {
    const updateHandler = (update: ResearchProgress, session: ResearchSession) => {
      if (session.sessionId === sessionId) {
        this.emit('streamUpdate', update);
      }
    };

    const completeHandler = (session: ResearchSession) => {
      if (session.sessionId === sessionId) {
        this.emit('streamComplete', session);
      }
    };

    const errorHandler = (session: ResearchSession) => {
      if (session.sessionId === sessionId && session.error) {
        this.emit('streamError', session.error);
      }
    };

    this.on('progressUpdate', updateHandler);
    this.on('sessionEnded', completeHandler);
    this.on('sessionEnded', errorHandler);

    return {
      onUpdate: (callback: (update: ResearchProgress) => void) => {
        this.on('streamUpdate', callback);
      },
      onComplete: (callback: (session: ResearchSession) => void) => {
        this.on('streamComplete', callback);
      },
      onError: (callback: (error: string) => void) => {
        this.on('streamError', callback);
      },
      close: () => {
        this.off('progressUpdate', updateHandler);
        this.off('sessionEnded', completeHandler);
        this.off('sessionEnded', errorHandler);
      }
    };
  }
}