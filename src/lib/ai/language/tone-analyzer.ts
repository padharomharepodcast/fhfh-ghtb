
import { EventEmitter } from 'events';

export interface ToneAnalysis {
  primary: string;
  secondary?: string;
  confidence: number;
  formality: 'formal' | 'informal' | 'neutral';
  emotion: string;
  intent: string;
  culturalContext?: string;
  recommendations: string[];
}

export interface TonePattern {
  name: string;
  keywords: string[];
  phrases: string[];
  contextualMarkers: string[];
  weight: number;
  languages: string[];
}

export interface EmotionIndicators {
  positive: string[];
  negative: string[];
  neutral: string[];
  excited: string[];
  curious: string[];
  frustrated: string[];
  confused: string[];
}

export class ToneAnalyzer extends EventEmitter {
  private tonePatterns: Map<string, TonePattern> = new Map();
  private emotionIndicators: Map<string, EmotionIndicators> = new Map();
  private culturalToneMapping: Map<string, Record<string, string[]>> = new Map();

  constructor() {
    super();
    this.initializeTonePatterns();
    this.initializeEmotionIndicators();
    this.initializeCulturalToneMapping();
  }

  private initializeTonePatterns() {
    // English tone patterns
    this.tonePatterns.set('formal_en', {
      name: 'formal',
      keywords: [
        'please', 'kindly', 'would', 'could', 'may', 'might',
        'furthermore', 'however', 'therefore', 'consequently',
        'respectfully', 'sincerely', 'cordially'
      ],
      phrases: [
        'would you please', 'i would like to', 'may i request',
        'i would appreciate', 'thank you for your consideration',
        'i hope this finds you well'
      ],
      contextualMarkers: [
        'sir', 'madam', 'mr.', 'ms.', 'dr.', 'professor',
        'regards', 'best regards', 'yours truly'
      ],
      weight: 1.0,
      languages: ['en']
    });

    this.tonePatterns.set('casual_en', {
      name: 'casual',
      keywords: [
        'hey', 'hi', 'yeah', 'ok', 'cool', 'awesome', 'great',
        'gonna', 'wanna', 'gotta', 'kinda', 'sorta', 'stuff',
        'thing', 'dude', 'guy', 'folks'
      ],
      phrases: [
        'what\'s up', 'no problem', 'sounds good', 'for sure',
        'you know', 'i mean', 'like', 'totally', 'absolutely'
      ],
      contextualMarkers: [
        'lol', 'haha', 'omg', 'btw', 'fyi', 'asap'
      ],
      weight: 1.0,
      languages: ['en']
    });

    // Hindi tone patterns
    this.tonePatterns.set('formal_hi', {
      name: 'formal',
      keywords: [
        'कृपया', 'धन्यवाद', 'आपका', 'जी', 'सर', 'महोदय',
        'सादर', 'विनम्रता', 'निवेदन', 'प्रार्थना'
      ],
      phrases: [
        'कृपया बताएं', 'आपसे निवेदन', 'धन्यवाद सहित',
        'आपका विनीत', 'सादर प्रणाम'
      ],
      contextualMarkers: [
        'जी हाँ', 'जी नहीं', 'जी सर', 'महोदय', 'महोदया'
      ],
      weight: 1.0,
      languages: ['hi']
    });

    // Hinglish tone patterns
    this.tonePatterns.set('casual_hinglish', {
      name: 'casual',
      keywords: [
        'bhai', 'yaar', 'dude', 'boss', 'buddy', 'dost',
        'achha', 'theek', 'sahi', 'badhiya', 'awesome',
        'cool', 'nice', 'great', 'superb', 'fantastic'
      ],
      phrases: [
        'kya baat hai', 'sahi hai', 'bilkul sahi', 'theek hai',
        'no problem', 'all good', 'perfect hai'
      ],
      contextualMarkers: [
        'haan yaar', 'arre bhai', 'dekho na', 'suno yaar',
        'basically', 'actually', 'seriously'
      ],
      weight: 1.0,
      languages: ['hinglish']
    });

    this.tonePatterns.set('formal_hinglish', {
      name: 'formal',
      keywords: [
        'aap', 'ji', 'sir', 'madam', 'sahab', 'sahiba',
        'please', 'thank you', 'dhanyawad', 'kshama'
      ],
      phrases: [
        'aap kaise hain', 'aapka bahut dhanyawad',
        'please bataiye', 'kindly help karo'
      ],
      contextualMarkers: [
        'ji haan', 'ji nahin', 'aap ke liye', 'respect se'
      ],
      weight: 1.0,
      languages: ['hinglish']
    });

    // Professional/business tone patterns
    this.tonePatterns.set('professional_en', {
      name: 'professional',
      keywords: [
        'business', 'professional', 'corporate', 'industry',
        'strategy', 'analysis', 'implementation', 'optimization',
        'deliverables', 'stakeholders', 'requirements', 'specifications'
      ],
      phrases: [
        'best practices', 'industry standard', 'market analysis',
        'strategic approach', 'business case', 'roi analysis'
      ],
      contextualMarkers: [
        'meeting', 'presentation', 'proposal', 'deadline',
        'project', 'milestone', 'kpi', 'metrics'
      ],
      weight: 1.2,
      languages: ['en', 'hinglish']
    });

    // Enthusiastic tone patterns
    this.tonePatterns.set('enthusiastic_en', {
      name: 'enthusiastic',
      keywords: [
        'amazing', 'fantastic', 'incredible', 'awesome', 'brilliant',
        'excellent', 'outstanding', 'wonderful', 'superb', 'great',
        'love', 'excited', 'thrilled', 'pumped'
      ],
      phrases: [
        'can\'t wait', 'so excited', 'this is amazing', 'absolutely love',
        'totally awesome', 'incredible stuff'
      ],
      contextualMarkers: [
        '!', 'wow', 'omg', 'yes!', 'perfect!', 'brilliant!'
      ],
      weight: 1.0,
      languages: ['en']
    });

    // Questioning/curious tone patterns
    this.tonePatterns.set('questioning_en', {
      name: 'questioning',
      keywords: [
        'what', 'how', 'when', 'where', 'why', 'which', 'who',
        'curious', 'wondering', 'confused', 'unclear', 'help'
      ],
      phrases: [
        'can you explain', 'i\'m wondering', 'not sure about',
        'could you help', 'what do you think', 'how about'
      ],
      contextualMarkers: [
        '?', 'hmm', 'interesting', 'i see', 'really?'
      ],
      weight: 1.0,
      languages: ['en']
    });

    // Hinglish questioning patterns
    this.tonePatterns.set('questioning_hinglish', {
      name: 'questioning',
      keywords: [
        'kya', 'kaise', 'kab', 'kahan', 'kyun', 'kaun',
        'samjha', 'samjhao', 'batao', 'help', 'confusion'
      ],
      phrases: [
        'kya baat hai', 'kaise kare', 'samjhao na', 'help karo',
        'kya lagta hai', 'kya sochte ho'
      ],
      contextualMarkers: [
        '?', 'haan?', 'really?', 'sach mein?', 'arre'
      ],
      weight: 1.0,
      languages: ['hinglish']
    });
  }

  private initializeEmotionIndicators() {
    // English emotion indicators
    this.emotionIndicators.set('en', {
      positive: [
        'happy', 'joy', 'excited', 'great', 'awesome', 'amazing',
        'fantastic', 'wonderful', 'excellent', 'perfect', 'love',
        'brilliant', 'outstanding', 'superb', 'incredible'
      ],
      negative: [
        'sad', 'angry', 'frustrated', 'annoyed', 'disappointed',
        'upset', 'worried', 'concerned', 'troubled', 'bothered',
        'hate', 'dislike', 'terrible', 'awful', 'horrible'
      ],
      neutral: [
        'okay', 'fine', 'alright', 'normal', 'average', 'standard',
        'typical', 'usual', 'regular', 'moderate', 'balanced'
      ],
      excited: [
        'excited', 'thrilled', 'pumped', 'can\'t wait', 'eager',
        'enthusiastic', 'energetic', 'fired up', 'amped'
      ],
      curious: [
        'curious', 'wondering', 'interested', 'intrigued',
        'fascinated', 'want to know', 'tell me more'
      ],
      frustrated: [
        'frustrated', 'annoyed', 'irritated', 'stuck', 'confused',
        'doesn\'t work', 'problem', 'issue', 'difficulty'
      ],
      confused: [
        'confused', 'unclear', 'don\'t understand', 'not sure',
        'what do you mean', 'explain', 'clarify', 'help'
      ]
    });

    // Hinglish emotion indicators
    this.emotionIndicators.set('hinglish', {
      positive: [
        'khush', 'bahut accha', 'badhiya', 'zabardast', 'kamaal',
        'awesome', 'great', 'superb', 'fantastic', 'love',
        'pasand', 'achha lagta', 'maza aaya'
      ],
      negative: [
        'bura', 'galat', 'pareshani', 'tension', 'problem',
        'dikkat', 'sad', 'upset', 'gussa', 'naraz',
        'pasand nahi', 'accha nahi'
      ],
      neutral: [
        'theek', 'sahi', 'normal', 'usual', 'regular',
        'average', 'ok hai', 'chalta hai'
      ],
      excited: [
        'excited', 'josh', 'energy', 'wait nahi kar sakta',
        'bahut excited', 'thrilled'
      ],
      curious: [
        'jaanna hai', 'curious', 'interesting', 'batao na',
        'kya baat hai', 'tell me more'
      ],
      frustrated: [
        'frustrated', 'pareshaan', 'tang', 'stuck', 'samajh nahi aa raha',
        'problem hai', 'dikkat hai'
      ],
      confused: [
        'confused', 'samajh nahi aaya', 'clear nahi hai',
        'explain karo', 'help karo', 'kya matlab'
      ]
    });

    // Hindi emotion indicators
    this.emotionIndicators.set('hi', {
      positive: [
        'खुश', 'प्रसन्न', 'आनंदित', 'अच्छा', 'बेहतरीन', 'शानदार',
        'उत्कृष्ट', 'बहुत अच्छा', 'पसंद', 'मजा'
      ],
      negative: [
        'दुखी', 'नाराज़', 'परेशान', 'चिंतित', 'गुस्सा', 'बुरा',
        'गलत', 'समस्या', 'कष्ट', 'पीड़ा'
      ],
      neutral: [
        'ठीक', 'सामान्य', 'साधारण', 'औसत', 'नियमित', 'सही'
      ],
      excited: [
        'उत्साहित', 'जोश', 'ऊर्जा', 'रोमांचित', 'उमंग'
      ],
      curious: [
        'जिज्ञासु', 'इच्छुक', 'रुचि', 'जानना चाहते', 'दिलचस्प'
      ],
      frustrated: [
        'निराश', 'परेशान', 'चिढ़', 'अटका', 'समझ नहीं आ रहा'
      ],
      confused: [
        'भ्रमित', 'असमंजस', 'स्पष्ट नहीं', 'समझाएं', 'सहायता'
      ]
    });
  }

  private initializeCulturalToneMapping() {
    // Indian cultural tone preferences
    this.culturalToneMapping.set('india', {
      formal_situations: ['business', 'academic', 'government', 'elder_respect'],
      casual_situations: ['friends', 'social_media', 'peers', 'casual_conversation'],
      respectful_language: ['ji', 'aap', 'sir', 'madam', 'sahab', 'uncle', 'aunty'],
      friendly_language: ['bhai', 'yaar', 'dost', 'buddy'],
      professional_context: ['business', 'corporate', 'formal_meeting', 'presentation']
    });

    // Western cultural tone preferences
    this.culturalToneMapping.set('western', {
      formal_situations: ['business', 'academic', 'legal', 'medical'],
      casual_situations: ['social', 'informal', 'friends', 'family'],
      respectful_language: ['please', 'thank you', 'mr.', 'ms.', 'dr.'],
      friendly_language: ['hey', 'hi', 'buddy', 'pal'],
      professional_context: ['corporate', 'business', 'formal_communication']
    });
  }

  async analyzeTone(
    text: string, 
    language: string, 
    context: { 
      userRegion?: string; 
      contentType?: string; 
      audience?: string;
      previousTone?: string;
    } = {}
  ): Promise<ToneAnalysis> {
    
    const lowerText = text.toLowerCase();
    const words = text.split(/\s+/);
    
    // Analyze tone patterns
    const toneScores = this.calculateToneScores(lowerText, language);
    
    // Analyze emotions
    const emotionScores = this.calculateEmotionScores(lowerText, language);
    
    // Analyze formality
    const formality = this.analyzeFormality(lowerText, language, context);
    
    // Analyze intent
    const intent = this.analyzeIntent(lowerText, language);
    
    // Determine primary and secondary tones
    const primaryTone = this.getPrimaryTone(toneScores);
    const secondaryTone = this.getSecondaryTone(toneScores, primaryTone.name);
    
    // Determine primary emotion
    const primaryEmotion = this.getPrimaryEmotion(emotionScores);
    
    // Calculate overall confidence
    const confidence = this.calculateConfidence(primaryTone.score, emotionScores, words.length);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(
      primaryTone.name,
      formality,
      primaryEmotion,
      language,
      context
    );

    // Determine cultural context if applicable
    const culturalContext = this.determineCulturalContext(context.userRegion, language);

    return {
      primary: primaryTone.name,
      secondary: secondaryTone?.name,
      confidence,
      formality,
      emotion: primaryEmotion,
      intent,
      culturalContext,
      recommendations
    };
  }

  private calculateToneScores(text: string, language: string): Map<string, number> {
    const scores = new Map<string, number>();
    
    // Score each tone pattern
    this.tonePatterns.forEach((pattern, patternKey) => {
      if (pattern.languages.includes(language) || pattern.languages.includes('any')) {
        let score = 0;
        
        // Score keywords
        pattern.keywords.forEach(keyword => {
          if (text.includes(keyword.toLowerCase())) {
            score += 1 * pattern.weight;
          }
        });
        
        // Score phrases (higher weight)
        pattern.phrases.forEach(phrase => {
          if (text.includes(phrase.toLowerCase())) {
            score += 2 * pattern.weight;
          }
        });
        
        // Score contextual markers
        pattern.contextualMarkers.forEach(marker => {
          if (text.includes(marker.toLowerCase())) {
            score += 1.5 * pattern.weight;
          }
        });
        
        if (score > 0) {
          scores.set(pattern.name, (scores.get(pattern.name) || 0) + score);
        }
      }
    });
    
    return scores;
  }

  private calculateEmotionScores(text: string, language: string): Map<string, number> {
    const scores = new Map<string, number>();
    const indicators = this.emotionIndicators.get(language) || this.emotionIndicators.get('en')!;
    
    Object.entries(indicators).forEach(([emotion, keywords]) => {
      let score = 0;
      keywords.forEach(keyword => {
        if (text.includes(keyword.toLowerCase())) {
          score += 1;
        }
      });
      
      if (score > 0) {
        scores.set(emotion, score);
      }
    });
    
    return scores;
  }

  private analyzeFormality(text: string, language: string, context: any): 'formal' | 'informal' | 'neutral' {
    let formalScore = 0;
    let informalScore = 0;
    
    // Get formal and informal patterns for the language
    const formalPatterns = Array.from(this.tonePatterns.values())
      .filter(p => p.name === 'formal' && p.languages.includes(language));
    
    const casualPatterns = Array.from(this.tonePatterns.values())
      .filter(p => p.name === 'casual' && p.languages.includes(language));
    
    // Score formal indicators
    formalPatterns.forEach(pattern => {
      pattern.keywords.concat(pattern.phrases, pattern.contextualMarkers).forEach(indicator => {
        if (text.includes(indicator.toLowerCase())) {
          formalScore += 1;
        }
      });
    });
    
    // Score informal indicators
    casualPatterns.forEach(pattern => {
      pattern.keywords.concat(pattern.phrases, pattern.contextualMarkers).forEach(indicator => {
        if (text.includes(indicator.toLowerCase())) {
          informalScore += 1;
        }
      });
    });
    
    // Context-based adjustments
    if (context.contentType === 'business' || context.audience === 'professional') {
      formalScore += 2;
    }
    
    if (context.contentType === 'social' || context.audience === 'friends') {
      informalScore += 2;
    }
    
    // Determine formality
    if (formalScore > informalScore && formalScore > 1) {
      return 'formal';
    } else if (informalScore > formalScore && informalScore > 1) {
      return 'informal';
    } else {
      return 'neutral';
    }
  }

  private analyzeIntent(text: string, language: string): string {
    const intentPatterns = {
      request: ['please', 'can you', 'could you', 'would you', 'help', 'assist', 'karo', 'batao', 'help karo'],
      question: ['what', 'how', 'when', 'where', 'why', 'which', 'kya', 'kaise', 'kab', 'kahan', 'kyun'],
      statement: ['i think', 'in my opinion', 'believe', 'feel', 'lagta hai', 'sochta hun'],
      command: ['do', 'make', 'create', 'generate', 'banao', 'karo', 'likho'],
      greeting: ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'adab'],
      appreciation: ['thank', 'thanks', 'grateful', 'appreciate', 'dhanyawad', 'shukriya']
    };

    let maxScore = 0;
    let detectedIntent = 'statement';

    Object.entries(intentPatterns).forEach(([intent, patterns]) => {
      let score = 0;
      patterns.forEach(pattern => {
        if (text.toLowerCase().includes(pattern.toLowerCase())) {
          score += 1;
        }
      });
      
      if (score > maxScore) {
        maxScore = score;
        detectedIntent = intent;
      }
    });

    return detectedIntent;
  }

  private getPrimaryTone(scores: Map<string, number>): { name: string; score: number } {
    let maxScore = 0;
    let primaryTone = 'neutral';
    
    scores.forEach((score, tone) => {
      if (score > maxScore) {
        maxScore = score;
        primaryTone = tone;
      }
    });
    
    return { name: primaryTone, score: maxScore };
  }

  private getSecondaryTone(scores: Map<string, number>, primaryTone: string): { name: string; score: number } | undefined {
    let maxScore = 0;
    let secondaryTone: string | undefined;
    
    scores.forEach((score, tone) => {
      if (tone !== primaryTone && score > maxScore && score >= 1) {
        maxScore = score;
        secondaryTone = tone;
      }
    });
    
    return secondaryTone ? { name: secondaryTone, score: maxScore } : undefined;
  }

  private getPrimaryEmotion(scores: Map<string, number>): string {
    let maxScore = 0;
    let primaryEmotion = 'neutral';
    
    scores.forEach((score, emotion) => {
      if (score > maxScore) {
        maxScore = score;
        primaryEmotion = emotion;
      }
    });
    
    return primaryEmotion;
  }

  private calculateConfidence(
    primaryToneScore: number, 
    emotionScores: Map<string, number>, 
    textLength: number
  ): number {
    // Base confidence on tone score
    let confidence = Math.min(primaryToneScore / 5, 1.0);
    
    // Adjust based on emotion clarity
    const totalEmotionScore = Array.from(emotionScores.values()).reduce((sum, score) => sum + score, 0);
    if (totalEmotionScore > 0) {
      confidence += 0.1;
    }
    
    // Adjust based on text length (longer text = more reliable)
    if (textLength > 50) {
      confidence += 0.1;
    } else if (textLength < 10) {
      confidence -= 0.2;
    }
    
    return Math.max(0.1, Math.min(confidence, 1.0));
  }

  private generateRecommendations(
    primaryTone: string,
    formality: string,
    emotion: string,
    language: string,
    context: any
  ): string[] {
    const recommendations: string[] = [];
    
    // Tone-based recommendations
    if (primaryTone === 'casual' && context.audience === 'professional') {
      recommendations.push('Consider using a more formal tone for professional audience');
    }
    
    if (primaryTone === 'formal' && context.audience === 'friends') {
      recommendations.push('You can use a more casual tone with friends');
    }
    
    // Emotion-based recommendations
    if (emotion === 'frustrated' || emotion === 'negative') {
      recommendations.push('Consider rephrasing with a more positive or neutral tone');
    }
    
    if (emotion === 'confused') {
      recommendations.push('Be more specific about what you need help with');
    }
    
    // Language-specific recommendations
    if (language === 'hinglish' && primaryTone === 'formal') {
      recommendations.push('Mix of Hindi and English is appropriate for casual Indian conversations');
    }
    
    // Cultural recommendations
    if (context.userRegion === 'india' && formality === 'informal' && context.contentType === 'business') {
      recommendations.push('Consider using respectful terms like "ji" or "aap" for Indian business context');
    }
    
    // Content type recommendations
    if (context.contentType === 'article' && primaryTone === 'casual') {
      recommendations.push('Articles often benefit from a more informative or professional tone');
    }
    
    return recommendations;
  }

  private determineCulturalContext(userRegion?: string, language?: string): string | undefined {
    if (language === 'hinglish' || language === 'hi') {
      return 'indian';
    }
    
    if (userRegion) {
      const culturalMappings: Record<string, string> = {
        'india': 'indian',
        'pakistan': 'pakistani',
        'bangladesh': 'bangladeshi',
        'usa': 'american',
        'uk': 'british',
        'canada': 'canadian',
        'australia': 'australian'
      };
      
      return culturalMappings[userRegion.toLowerCase()];
    }
    
    return undefined;
  }

  // Public utility methods

  getAvailableTones(): string[] {
    const tones = new Set<string>();
    this.tonePatterns.forEach(pattern => tones.add(pattern.name));
    return Array.from(tones);
  }

  getAvailableEmotions(language: string = 'en'): string[] {
    const indicators = this.emotionIndicators.get(language) || this.emotionIndicators.get('en')!;
    return Object.keys(indicators);
  }

  getSupportedLanguages(): string[] {
    const languages = new Set<string>();
    this.tonePatterns.forEach(pattern => {
      pattern.languages.forEach(lang => languages.add(lang));
    });
    return Array.from(languages);
  }

  addTonePattern(pattern: TonePattern): void {
    const key = `${pattern.name}_${pattern.languages.join('_')}`;
    this.tonePatterns.set(key, pattern);
    this.emit('patternAdded', pattern);
  }

  updateTonePattern(patternKey: string, updates: Partial<TonePattern>): boolean {
    const existing = this.tonePatterns.get(patternKey);
    if (existing) {
      const updated = { ...existing, ...updates };
      this.tonePatterns.set(patternKey, updated);
      this.emit('patternUpdated', updated);
      return true;
    }
    return false;
  }

  // Analytics methods

  getToneStatistics(): any {
    const patterns = Array.from(this.tonePatterns.values());
    
    return {
      totalPatterns: patterns.length,
      toneDistribution: this.getToneDistribution(patterns),
      languageSupport: this.getLanguageSupport(patterns),
      avgKeywordsPerPattern: patterns.reduce((sum, p) => sum + p.keywords.length, 0) / patterns.length
    };
  }

  private getToneDistribution(patterns: TonePattern[]) {
    const distribution: Record<string, number> = {};
    patterns.forEach(pattern => {
      distribution[pattern.name] = (distribution[pattern.name] || 0) + 1;
    });
    return distribution;
  }

  private getLanguageSupport(patterns: TonePattern[]) {
    const support: Record<string, number> = {};
    patterns.forEach(pattern => {
      pattern.languages.forEach(lang => {
        support[lang] = (support[lang] || 0) + 1;
      });
    });
    return support;
  }
}
