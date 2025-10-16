
import { EventEmitter } from 'events';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface UserPreference {
  key: string;
  value: any;
  confidence: number;
  lastUpdated: number;
  source: 'explicit' | 'inferred' | 'default';
  category: 'language' | 'content' | 'interaction' | 'research' | 'formatting';
}

export interface UserProfile {
  userId: string;
  preferences: Map<string, UserPreference>;
  behaviorHistory: UserBehavior[];
  contentInteractions: ContentInteraction[];
  learningModel: {
    adaptationRate: number;
    confidenceThreshold: number;
    preferences: Record<string, any>;
  };
  metadata: {
    createdAt: number;
    lastUpdated: number;
    totalInteractions: number;
    averageSessionDuration: number;
  };
}

export interface UserBehavior {
  timestamp: number;
  action: string;
  context: string;
  outcome: 'positive' | 'negative' | 'neutral';
  metadata?: Record<string, any>;
}

export interface ContentInteraction {
  contentType: string;
  topic: string;
  timestamp: number;
  feedback: 'liked' | 'disliked' | 'modified' | 'regenerated' | 'accepted';
  language: string;
  researchDepth: string;
  metadata?: Record<string, any>;
}

export interface PreferenceUpdate {
  userId: string;
  preferences: Record<string, any>;
  source: 'explicit' | 'inferred';
  confidence: number;
}

export class UserPreferenceEngine extends EventEmitter {
  private profiles: Map<string, UserProfile> = new Map();
  private preferenceRules: Map<string, PreferenceRule> = new Map();
  private persistenceEnabled: boolean;
  private storagePath: string;

  // Default preferences for new users
  private readonly DEFAULT_PREFERENCES = {
    language: { value: 'hinglish', confidence: 0.5, category: 'language' },
    contentType: { value: 'article', confidence: 0.5, category: 'content' },
    writingStyle: { value: 'conversational', confidence: 0.5, category: 'content' },
    researchDepth: { value: 'basic', confidence: 0.5, category: 'research' },
    contentLength: { value: 'medium', confidence: 0.5, category: 'content' },
    tone: { value: 'friendly', confidence: 0.5, category: 'content' },
    formality: { value: 'informal', confidence: 0.5, category: 'interaction' },
    responseSpeed: { value: 'balanced', confidence: 0.5, category: 'interaction' },
    feedbackFrequency: { value: 'moderate', confidence: 0.5, category: 'interaction' }
  };

  constructor(options: { enablePersistence?: boolean; storagePath?: string } = {}) {
    super();
    
    this.persistenceEnabled = options.enablePersistence || false;
    this.storagePath = options.storagePath || './data/user-preferences';
    
    this.initializePreferenceRules();
    
    if (this.persistenceEnabled) {
      this.initializeStorage();
    }
  }

  private async initializeStorage() {
    try {
      await fs.mkdir(this.storagePath, { recursive: true });
      await this.loadPersistedProfiles();
    } catch (error) {
      console.error('[UserPreferences] Failed to initialize storage:', error);
    }
  }

  private async loadPersistedProfiles() {
    try {
      const files = await fs.readdir(this.storagePath);
      const profileFiles = files.filter(file => file.endsWith('-profile.json'));

      for (const file of profileFiles) {
        try {
          const filePath = path.join(this.storagePath, file);
          const profileData = await fs.readFile(filePath, 'utf-8');
          const profile = this.deserializeProfile(JSON.parse(profileData));
          
          this.profiles.set(profile.userId, profile);
        } catch (error) {
          console.warn(`[UserPreferences] Failed to load profile ${file}:`, error);
        }
      }

      console.log(`[UserPreferences] Loaded ${this.profiles.size} user profiles`);
    } catch (error) {
      console.warn('[UserPreferences] Failed to load persisted profiles:', error);
    }
  }

  private initializePreferenceRules() {
    // Language preference rules
    this.preferenceRules.set('language_from_content', {
      category: 'language',
      trigger: 'user_message',
      condition: (context: any) => context.detectedLanguage && context.detectedLanguage !== 'en',
      action: (context: any) => ({ language: context.detectedLanguage }),
      confidence: 0.8
    });

    // Content type preference rules
    this.preferenceRules.set('content_type_from_requests', {
      category: 'content',
      trigger: 'content_request',
      condition: (context: any) => context.requestedType,
      action: (context: any) => ({ contentType: context.requestedType }),
      confidence: 0.7
    });

    // Research depth from explicit requests
    this.preferenceRules.set('research_depth_from_keywords', {
      category: 'research',
      trigger: 'user_message',
      condition: (context: any) => {
        const content = context.content?.toLowerCase() || '';
        return content.includes('research') || content.includes('detailed') || content.includes('comprehensive');
      },
      action: (context: any) => ({ researchDepth: 'comprehensive' }),
      confidence: 0.9
    });

    // Writing style from communication patterns
    this.preferenceRules.set('style_from_communication', {
      category: 'content',
      trigger: 'user_message',
      condition: (context: any) => context.communicationStyle,
      action: (context: any) => ({ writingStyle: context.communicationStyle }),
      confidence: 0.6
    });

    // Tone preference from user language
    this.preferenceRules.set('tone_from_language_style', {
      category: 'content',
      trigger: 'user_message',
      condition: (context: any) => {
        const content = context.content?.toLowerCase() || '';
        return content.includes('bhai') || content.includes('yaar') || content.includes('dude');
      },
      action: (context: any) => ({ tone: 'casual' }),
      confidence: 0.8
    });
  }

  createUserProfile(userId: string): UserProfile {
    const profile: UserProfile = {
      userId,
      preferences: new Map(),
      behaviorHistory: [],
      contentInteractions: [],
      learningModel: {
        adaptationRate: 0.3,
        confidenceThreshold: 0.7,
        preferences: {}
      },
      metadata: {
        createdAt: Date.now(),
        lastUpdated: Date.now(),
        totalInteractions: 0,
        averageSessionDuration: 0
      }
    };

    // Initialize with default preferences
    Object.entries(this.DEFAULT_PREFERENCES).forEach(([key, config]) => {
      profile.preferences.set(key, {
        key,
        value: config.value,
        confidence: config.confidence,
        lastUpdated: Date.now(),
        source: 'default',
        category: config.category as any
      });
    });

    this.profiles.set(userId, profile);
    this.emit('profileCreated', profile);

    if (this.persistenceEnabled) {
      this.persistProfile(profile);
    }

    return profile;
  }

  getUserProfile(userId: string): UserProfile | undefined {
    return this.profiles.get(userId);
  }

  getOrCreateUserProfile(userId: string): UserProfile {
    return this.getUserProfile(userId) || this.createUserProfile(userId);
  }

  async updatePreferences(
    userId: string,
    updates: Record<string, any>,
    source: 'explicit' | 'inferred' = 'explicit',
    confidence: number = 1.0
  ): Promise<void> {
    const profile = this.getOrCreateUserProfile(userId);
    
    let updatedCount = 0;
    
    Object.entries(updates).forEach(([key, value]) => {
      if (this.updateSinglePreference(profile, key, value, source, confidence)) {
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      profile.metadata.lastUpdated = Date.now();
      
      // Update learning model
      this.updateLearningModel(profile, updates, source, confidence);
      
      this.emit('preferencesUpdated', {
        userId,
        preferences: updates,
        source,
        confidence
      });

      if (this.persistenceEnabled) {
        await this.persistProfile(profile);
      }
    }
  }

  private updateSinglePreference(
    profile: UserProfile,
    key: string,
    value: any,
    source: 'explicit' | 'inferred',
    confidence: number
  ): boolean {
    const existing = profile.preferences.get(key);
    
    // Determine if we should update based on confidence and source
    const shouldUpdate = !existing || 
                        source === 'explicit' || 
                        (existing.confidence < confidence && source === 'inferred') ||
                        existing.source === 'default';

    if (shouldUpdate) {
      const category = existing?.category || this.inferCategory(key);
      
      profile.preferences.set(key, {
        key,
        value,
        confidence,
        lastUpdated: Date.now(),
        source,
        category
      });

      return true;
    }

    return false;
  }

  private updateLearningModel(
    profile: UserProfile,
    updates: Record<string, any>,
    source: string,
    confidence: number
  ) {
    const { learningModel } = profile;
    
    // Update adaptation rate based on update frequency
    const recentUpdates = profile.behaviorHistory
      .filter(b => Date.now() - b.timestamp < 3600000) // Last hour
      .filter(b => b.action === 'preference_update').length;
    
    if (recentUpdates > 3) {
      learningModel.adaptationRate = Math.min(learningModel.adaptationRate * 1.1, 0.8);
    } else {
      learningModel.adaptationRate = Math.max(learningModel.adaptationRate * 0.95, 0.1);
    }

    // Update confidence threshold based on successful adaptations
    if (source === 'inferred' && confidence > 0.8) {
      learningModel.confidenceThreshold = Math.max(learningModel.confidenceThreshold * 0.98, 0.5);
    }

    // Store preferences in learning model for pattern recognition
    Object.entries(updates).forEach(([key, value]) => {
      learningModel.preferences[key] = value;
    });
  }

  async recordUserBehavior(
    userId: string,
    action: string,
    context: string,
    outcome: 'positive' | 'negative' | 'neutral',
    metadata: Record<string, any> = {}
  ): Promise<void> {
    const profile = this.getOrCreateUserProfile(userId);
    
    const behavior: UserBehavior = {
      timestamp: Date.now(),
      action,
      context,
      outcome,
      metadata
    };

    profile.behaviorHistory.push(behavior);
    profile.metadata.totalInteractions++;
    profile.metadata.lastUpdated = Date.now();

    // Analyze behavior for preference updates
    await this.analyzeBehaviorForPreferences(profile, behavior);

    // Trim behavior history if it gets too large
    if (profile.behaviorHistory.length > 1000) {
      profile.behaviorHistory = profile.behaviorHistory.slice(-500);
    }

    this.emit('behaviorRecorded', userId, behavior);

    if (this.persistenceEnabled) {
      await this.persistProfile(profile);
    }
  }

  async recordContentInteraction(
    userId: string,
    contentType: string,
    topic: string,
    feedback: 'liked' | 'disliked' | 'modified' | 'regenerated' | 'accepted',
    language: string,
    researchDepth: string,
    metadata: Record<string, any> = {}
  ): Promise<void> {
    const profile = this.getOrCreateUserProfile(userId);
    
    const interaction: ContentInteraction = {
      contentType,
      topic,
      timestamp: Date.now(),
      feedback,
      language,
      researchDepth,
      metadata
    };

    profile.contentInteractions.push(interaction);
    
    // Analyze interaction for preference updates
    await this.analyzeContentInteractionForPreferences(profile, interaction);

    // Trim interaction history
    if (profile.contentInteractions.length > 500) {
      profile.contentInteractions = profile.contentInteractions.slice(-250);
    }

    this.emit('contentInteractionRecorded', userId, interaction);

    if (this.persistenceEnabled) {
      await this.persistProfile(profile);
    }
  }

  private async analyzeBehaviorForPreferences(profile: UserProfile, behavior: UserBehavior) {
    // Apply preference rules based on behavior
    for (const [ruleId, rule] of this.preferenceRules) {
      if (rule.trigger === behavior.action || rule.trigger === 'any') {
        const context = { ...behavior, profile };
        
        if (rule.condition(context)) {
          const preferenceUpdates = rule.action(context);
          await this.updatePreferences(
            profile.userId,
            preferenceUpdates,
            'inferred',
            rule.confidence
          );
        }
      }
    }

    // Specific behavior analysis
    if (behavior.action === 'content_regenerated') {
      // User regenerated content - might indicate dissatisfaction
      const currentContentType = profile.preferences.get('contentType')?.value;
      if (behavior.metadata?.contentType && behavior.metadata.contentType !== currentContentType) {
        await this.updatePreferences(
          profile.userId,
          { contentType: behavior.metadata.contentType },
          'inferred',
          0.6
        );
      }
    }
  }

  private async analyzeContentInteractionForPreferences(
    profile: UserProfile,
    interaction: ContentInteraction
  ) {
    const updates: Record<string, any> = {};
    let confidence = 0.5;

    switch (interaction.feedback) {
      case 'liked':
      case 'accepted':
        // Positive feedback - reinforce current preferences
        updates.contentType = interaction.contentType;
        updates.language = interaction.language;
        updates.researchDepth = interaction.researchDepth;
        confidence = 0.7;
        break;

      case 'disliked':
        // Negative feedback - try alternative preferences
        confidence = 0.8;
        if (interaction.contentType === 'article') {
          updates.contentType = 'poll'; // Try different content type
        }
        if (interaction.researchDepth === 'basic') {
          updates.researchDepth = 'comprehensive';
        }
        break;

      case 'modified':
      case 'regenerated':
        // User wants changes - moderate confidence in alternatives
        confidence = 0.6;
        break;
    }

    if (Object.keys(updates).length > 0) {
      await this.updatePreferences(profile.userId, updates, 'inferred', confidence);
    }

    // Topic interest tracking
    if (interaction.feedback === 'liked' || interaction.feedback === 'accepted') {
      await this.updatePreferences(
        profile.userId,
        { preferredTopics: [interaction.topic] },
        'inferred',
        0.5
      );
    }
  }

  getPreferences(userId: string): Record<string, any> {
    const profile = this.profiles.get(userId);
    if (!profile) return {};

    const preferences: Record<string, any> = {};
    profile.preferences.forEach((pref, key) => {
      preferences[key] = pref.value;
    });

    return preferences;
  }

  getPreference(userId: string, key: string): any {
    const profile = this.profiles.get(userId);
    return profile?.preferences.get(key)?.value;
  }

  getPreferenceWithMetadata(userId: string, key: string): UserPreference | undefined {
    const profile = this.profiles.get(userId);
    return profile?.preferences.get(key);
  }

  getAdaptivePreferences(userId: string, context: Record<string, any>): Record<string, any> {
    const profile = this.profiles.get(userId);
    if (!profile) return {};

    const basePreferences = this.getPreferences(userId);
    const adaptivePreferences = { ...basePreferences };

    // Apply contextual adaptations
    if (context.topic) {
      // Check for topic-specific preferences
      const topicInteractions = profile.contentInteractions
        .filter(i => i.topic === context.topic)
        .slice(-5); // Last 5 interactions

      if (topicInteractions.length > 0) {
        const successfulInteractions = topicInteractions
          .filter(i => i.feedback === 'liked' || i.feedback === 'accepted');
        
        if (successfulInteractions.length > 0) {
          const latest = successfulInteractions[successfulInteractions.length - 1];
          adaptivePreferences.contentType = latest.contentType;
          adaptivePreferences.language = latest.language;
          adaptivePreferences.researchDepth = latest.researchDepth;
        }
      }
    }

    // Apply time-based adaptations
    const hourOfDay = new Date().getHours();
    if (hourOfDay >= 9 && hourOfDay <= 17) {
      // Business hours - more formal
      adaptivePreferences.tone = 'professional';
      adaptivePreferences.formality = 'formal';
    } else {
      // Off hours - more casual
      adaptivePreferences.tone = 'friendly';
      adaptivePreferences.formality = 'informal';
    }

    return adaptivePreferences;
  }

  private inferCategory(key: string): UserPreference['category'] {
    if (key.includes('language') || key.includes('lang')) return 'language';
    if (key.includes('content') || key.includes('type') || key.includes('style')) return 'content';
    if (key.includes('research') || key.includes('depth')) return 'research';
    if (key.includes('format') || key.includes('length')) return 'formatting';
    return 'interaction';
  }

  private serializeProfile(profile: UserProfile): any {
    return {
      userId: profile.userId,
      preferences: Array.from(profile.preferences.entries()),
      behaviorHistory: profile.behaviorHistory,
      contentInteractions: profile.contentInteractions,
      learningModel: profile.learningModel,
      metadata: profile.metadata
    };
  }

  private deserializeProfile(data: any): UserProfile {
    const profile: UserProfile = {
      userId: data.userId,
      preferences: new Map(data.preferences),
      behaviorHistory: data.behaviorHistory || [],
      contentInteractions: data.contentInteractions || [],
      learningModel: data.learningModel || {
        adaptationRate: 0.3,
        confidenceThreshold: 0.7,
        preferences: {}
      },
      metadata: data.metadata || {
        createdAt: Date.now(),
        lastUpdated: Date.now(),
        totalInteractions: 0,
        averageSessionDuration: 0
      }
    };

    return profile;
  }

  private async persistProfile(profile: UserProfile) {
    if (!this.persistenceEnabled) return;

    try {
      const filePath = path.join(this.storagePath, `${profile.userId}-profile.json`);
      const serialized = this.serializeProfile(profile);
      await fs.writeFile(filePath, JSON.stringify(serialized, null, 2), 'utf-8');
    } catch (error) {
      console.error(`[UserPreferences] Failed to persist profile ${profile.userId}:`, error);
    }
  }

  // Analytics and insights methods

  getUserInsights(userId: string): any {
    const profile = this.profiles.get(userId);
    if (!profile) return null;

    const recentBehaviors = profile.behaviorHistory
      .filter(b => Date.now() - b.timestamp < 7 * 24 * 60 * 60 * 1000) // Last week
      .slice(-50);

    const recentInteractions = profile.contentInteractions
      .filter(i => Date.now() - i.timestamp < 7 * 24 * 60 * 60 * 1000)
      .slice(-20);

    return {
      preferences: this.getPreferences(userId),
      recentActivity: {
        behaviors: recentBehaviors.length,
        contentInteractions: recentInteractions.length,
        positiveInteractions: recentInteractions.filter(i => 
          i.feedback === 'liked' || i.feedback === 'accepted'
        ).length
      },
      topTopics: this.getTopTopics(profile),
      learningModel: profile.learningModel,
      adaptationTrends: this.getAdaptationTrends(profile)
    };
  }

  private getTopTopics(profile: UserProfile): Array<{topic: string, count: number}> {
    const topicCounts = new Map<string, number>();
    
    profile.contentInteractions.forEach(interaction => {
      const count = topicCounts.get(interaction.topic) || 0;
      topicCounts.set(interaction.topic, count + 1);
    });

    return Array.from(topicCounts.entries())
      .map(([topic, count]) => ({topic, count}))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  private getAdaptationTrends(profile: UserProfile): any {
    const preferences = Array.from(profile.preferences.values());
    const recentUpdates = preferences.filter(p => 
      Date.now() - p.lastUpdated < 7 * 24 * 60 * 60 * 1000
    );

    return {
      recentUpdates: recentUpdates.length,
      averageConfidence: preferences.reduce((sum, p) => sum + p.confidence, 0) / preferences.length,
      explicitPreferences: preferences.filter(p => p.source === 'explicit').length,
      inferredPreferences: preferences.filter(p => p.source === 'inferred').length,
      adaptationRate: profile.learningModel.adaptationRate
    };
  }

  getSystemStatistics(): any {
    const profiles = Array.from(this.profiles.values());
    
    return {
      totalUsers: profiles.length,
      activeUsers: profiles.filter(p => 
        Date.now() - p.metadata.lastUpdated < 24 * 60 * 60 * 1000
      ).length,
      averagePreferencesPerUser: profiles.reduce((sum, p) => sum + p.preferences.size, 0) / profiles.length,
      totalInteractions: profiles.reduce((sum, p) => sum + p.metadata.totalInteractions, 0),
      mostCommonPreferences: this.getMostCommonPreferences(profiles)
    };
  }

  private getMostCommonPreferences(profiles: UserProfile[]): Record<string, any> {
    const commonPrefs: Record<string, Map<any, number>> = {};

    profiles.forEach(profile => {
      profile.preferences.forEach((pref, key) => {
        if (!commonPrefs[key]) {
          commonPrefs[key] = new Map();
        }
        
        const count = commonPrefs[key].get(pref.value) || 0;
        commonPrefs[key].set(pref.value, count + 1);
      });
    });

    const result: Record<string, any> = {};
    Object.entries(commonPrefs).forEach(([key, valueMap]) => {
      const sorted = Array.from(valueMap.entries())
        .sort((a, b) => b[1] - a[1]);
      
      result[key] = sorted[0]?.[0]; // Most common value
    });

    return result;
  }

  // Cleanup and maintenance methods

  async cleanupOldData(olderThanDays: number = 90) {
    const cutoffTime = Date.now() - (olderThanDays * 24 * 60 * 60 * 1000);
    let cleanedCount = 0;

    for (const profile of this.profiles.values()) {
      // Clean old behavior history
      const originalBehaviorCount = profile.behaviorHistory.length;
      profile.behaviorHistory = profile.behaviorHistory.filter(b => b.timestamp > cutoffTime);
      
      // Clean old content interactions
      const originalInteractionCount = profile.contentInteractions.length;
      profile.contentInteractions = profile.contentInteractions.filter(i => i.timestamp > cutoffTime);

      if (originalBehaviorCount > profile.behaviorHistory.length || 
          originalInteractionCount > profile.contentInteractions.length) {
        cleanedCount++;
        
        if (this.persistenceEnabled) {
          await this.persistProfile(profile);
        }
      }
    }

    console.log(`[UserPreferences] Cleaned old data for ${cleanedCount} profiles`);
    return cleanedCount;
  }

  deleteUserProfile(userId: string) {
    const profile = this.profiles.get(userId);
    this.profiles.delete(userId);

    if (profile && this.persistenceEnabled) {
      // Remove persisted file
      const filePath = path.join(this.storagePath, `${userId}-profile.json`);
      fs.unlink(filePath).catch(() => {}); // Ignore errors
    }

    this.emit('profileDeleted', userId);
  }
}

// Preference Rule Interface
interface PreferenceRule {
  category: 'language' | 'content' | 'interaction' | 'research' | 'formatting';
  trigger: string;
  condition: (context: any) => boolean;
  action: (context: any) => Record<string, any>;
  confidence: number;
}
