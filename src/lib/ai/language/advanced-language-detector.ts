
import { EventEmitter } from 'events';

export interface LanguageDetectionConfig {
  enableCulturalContext: boolean;
  enableToneAnalysis: boolean;
  supportHinglish: boolean;
  preventInappropriateLanguageUse: boolean;
  confidenceThreshold?: number;
}

export interface LanguageAnalysis {
  detectedLanguage: string;
  confidence: number;
  suggestedLanguage?: string;
  correctionReason?: string;
  culturalContext: {
    region: string;
    culturalRelevance: number;
    appropriateness: boolean;
  };
  alternativeLanguages: Array<{
    language: string;
    confidence: number;
  }>;
}

export interface ToneAnalysis {
  primary: string;
  secondary?: string;
  confidence: number;
  formality: 'formal' | 'informal' | 'neutral';
  emotion: string;
  intent: string;
}

export class AdvancedLanguageDetector extends EventEmitter {
  private config: LanguageDetectionConfig;
  
  // Enhanced language patterns with cultural context
  private readonly LANGUAGE_PATTERNS = {
    // English patterns
    en: {
      patterns: [
        'the', 'and', 'that', 'have', 'for', 'not', 'with', 'you', 'this', 'but',
        'his', 'from', 'they', 'she', 'her', 'been', 'than', 'its', 'who', 'oil'
      ],
      culturalContext: ['american', 'british', 'australian', 'canadian'],
      appropriateFor: ['global', 'technology', 'business', 'academic']
    },
    
    // Hindi patterns
    hi: {
      patterns: [
        'है', 'हैं', 'का', 'की', 'के', 'में', 'से', 'को', 'और', 'यह',
        'वह', 'था', 'थी', 'थे', 'होना', 'करना', 'आप', 'हम', 'मैं', 'तुम'
      ],
      culturalContext: ['indian', 'hindi-speaking', 'north-indian'],
      appropriateFor: ['indian-content', 'bollywood', 'politics-india', 'culture-india']
    },
    
    // Hinglish patterns (Roman Hindi mixed with English)
    hinglish: {
      patterns: [
        'kya', 'kaise', 'kab', 'kahan', 'kyun', 'kaun', 'hai', 'hain', 'ho', 'hoga',
        'main', 'tum', 'aap', 'hum', 'yeh', 'woh', 'bhai', 'yaar', 'achha', 'theek',
        'banao', 'karo', 'time', 'life', 'problem', 'solution', 'basically', 'actually'
      ],
      culturalContext: ['indian', 'urban-indian', 'millennial-indian'],
      appropriateFor: ['indian-podcasts', 'bollywood', 'indian-tech', 'casual-indian']
    },
    
    // Urdu patterns
    ur: {
      patterns: [
        'اور', 'کے', 'میں', 'سے', 'کو', 'ہے', 'ہیں', 'تھا', 'تھی', 'کیا',
        'یہ', 'وہ', 'آپ', 'ہم', 'میں', 'تم', 'کہ', 'جو', 'اس', 'کر'
      ],
      culturalContext: ['pakistani', 'urdu-speaking', 'islamic'],
      appropriateFor: ['pakistani-content', 'urdu-literature', 'islamic-content']
    },
    
    // Spanish patterns
    es: {
      patterns: [
        'que', 'de', 'no', 'la', 'el', 'en', 'es', 'se', 'lo', 'le',
        'da', 'su', 'por', 'son', 'con', 'para', 'al', 'más', 'muy', 'todo'
      ],
      culturalContext: ['spanish', 'latin-american', 'mexican'],
      appropriateFor: ['spanish-content', 'latin-america', 'spain']
    },
    
    // French patterns
    fr: {
      patterns: [
        'de', 'le', 'et', 'à', 'un', 'il', 'être', 'et', 'en', 'avoir',
        'que', 'pour', 'dans', 'ce', 'son', 'une', 'sur', 'avec', 'ne', 'se'
      ],
      culturalContext: ['french', 'canadian-french', 'african-french'],
      appropriateFor: ['french-content', 'france', 'canada', 'africa']
    }
  };

  // Cultural appropriateness rules
  private readonly CULTURAL_RULES = {
    // Topics that should use Hindi/Hinglish, not Urdu
    'indian-personalities': {
      preferredLanguages: ['hi', 'hinglish', 'en'],
      avoidLanguages: ['ur'],
      reason: 'Indian personalities are better discussed in Hindi/Hinglish context'
    },
    'bollywood': {
      preferredLanguages: ['hi', 'hinglish'],
      avoidLanguages: ['ur'],
      reason: 'Bollywood content is primarily Hindi/Hinglish focused'
    },
    'indian-politics': {
      preferredLanguages: ['hi', 'hinglish', 'en'],
      avoidLanguages: ['ur'],
      reason: 'Indian political content should use appropriate local languages'
    },
    'podcasting-india': {
      preferredLanguages: ['hi', 'hinglish', 'en'],
      avoidLanguages: ['ur'],
      reason: 'Indian podcasting scene primarily uses Hindi/Hinglish'
    }
  };

  // Tone analysis patterns
  private readonly TONE_PATTERNS = {
    formal: ['please', 'kindly', 'request', 'would like', 'appreciate', 'professional'],
    informal: ['hey', 'bro', 'dude', 'cool', 'awesome', 'gonna', 'wanna'],
    enthusiastic: ['amazing', 'excellent', 'fantastic', 'love', 'excited', 'awesome'],
    neutral: ['the', 'is', 'are', 'can', 'will', 'have', 'about'],
    questioning: ['how', 'what', 'when', 'where', 'why', 'which', '?'],
    commanding: ['do', 'create', 'make', 'generate', 'write', 'build']
  };

  constructor(config: LanguageDetectionConfig) {
    super();
    this.config = {
      confidenceThreshold: 0.6,
      ...config
    };
  }

  async detectLanguageWithContext(
    text: string, 
    context: {
      userHistory?: any[];
      topicContext?: string;
      geographicContext?: string;
      contentType?: string;
    } = {}
  ): Promise<LanguageAnalysis> {
    
    const cleanText = this.preprocessText(text);
    
    // Perform base language detection
    const baseDetection = this.performBaseLanguageDetection(cleanText);
    
    // Enhanced Hinglish detection
    const hinglishAnalysis = this.analyzeHinglishPattern(cleanText);
    
    // Cultural context analysis
    const culturalContext = await this.analyzeCulturalContext(
      cleanText, 
      context.topicContext,
      context.contentType
    );
    
    // Determine final language with cultural appropriateness
    const finalAnalysis = this.determineFinalLanguage(
      baseDetection,
      hinglishAnalysis,
      culturalContext,
      context
    );

    // Emit detection event for monitoring
    this.emit('languageDetected', {
      text: text.substring(0, 100),
      detected: finalAnalysis.detectedLanguage,
      confidence: finalAnalysis.confidence,
      context: context.topicContext
    });

    return finalAnalysis;
  }

  private preprocessText(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s\u0900-\u097F\u0600-\u06FF]/g, ' ') // Keep English, Hindi, Arabic scripts
      .replace(/\s+/g, ' ')
      .trim();
  }

  private performBaseLanguageDetection(text: string) {
    const words = text.split(' ').filter(word => word.length > 1);
    const languageScores = new Map<string, number>();

    // Initialize scores
    Object.keys(this.LANGUAGE_PATTERNS).forEach(lang => {
      languageScores.set(lang, 0);
    });

    // Score based on pattern matching
    words.forEach(word => {
      Object.entries(this.LANGUAGE_PATTERNS).forEach(([lang, data]) => {
        if (data.patterns.includes(word)) {
          const currentScore = languageScores.get(lang) || 0;
          languageScores.set(lang, currentScore + 1);
        }
      });
    });

    // Script-based detection
    const scriptScores = this.analyzeScript(text);
    scriptScores.forEach((score, lang) => {
      const currentScore = languageScores.get(lang) || 0;
      languageScores.set(lang, currentScore + score * 2); // Script matches are more reliable
    });

    // Convert to percentages
    const totalScore = Array.from(languageScores.values()).reduce((a, b) => a + b, 0);
    const percentageScores = new Map<string, number>();
    
    languageScores.forEach((score, lang) => {
      percentageScores.set(lang, totalScore > 0 ? score / totalScore : 0);
    });

    return percentageScores;
  }

  private analyzeScript(text: string): Map<string, number> {
    const scriptScores = new Map<string, number>();
    
    // Devanagari script (Hindi)
    const hindiChars = (text.match(/[\u0900-\u097F]/g) || []).length;
    if (hindiChars > 0) {
      scriptScores.set('hi', hindiChars);
    }
    
    // Arabic script (Urdu)
    const urduChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
    if (urduChars > 0) {
      scriptScores.set('ur', urduChars);
    }
    
    // Latin script (English, Hinglish, Spanish, French)
    const latinChars = (text.match(/[a-zA-Z]/g) || []).length;
    if (latinChars > 0) {
      scriptScores.set('en', latinChars * 0.3);
      scriptScores.set('hinglish', latinChars * 0.2);
      scriptScores.set('es', latinChars * 0.1);
      scriptScores.set('fr', latinChars * 0.1);
    }

    return scriptScores;
  }

  private analyzeHinglishPattern(text: string): { isHinglish: boolean; confidence: number } {
    const words = text.split(' ');
    let hinglishScore = 0;
    let totalWords = words.length;

    // Check for Hinglish-specific patterns
    const hinglishPatterns = this.LANGUAGE_PATTERNS.hinglish.patterns;
    const englishPatterns = this.LANGUAGE_PATTERNS.en.patterns;

    let hinglishWordCount = 0;
    let englishWordCount = 0;

    words.forEach(word => {
      if (hinglishPatterns.includes(word)) {
        hinglishWordCount++;
      }
      if (englishPatterns.includes(word)) {
        englishWordCount++;
      }
    });

    // Hinglish detection logic
    const hinglishRatio = hinglishWordCount / totalWords;
    const englishRatio = englishWordCount / totalWords;
    const mixedRatio = (hinglishWordCount > 0 && englishWordCount > 0) ? 0.3 : 0;

    const hinglishConfidence = hinglishRatio + mixedRatio;

    return {
      isHinglish: hinglishConfidence > 0.15 && (hinglishWordCount >= 2 || mixedRatio > 0),
      confidence: Math.min(hinglishConfidence, 1.0)
    };
  }

  private async analyzeCulturalContext(
    text: string, 
    topicContext?: string, 
    contentType?: string
  ) {
    let culturalRelevance = 0.5; // Default neutral
    let region = 'global';
    let appropriateness = true;

    if (topicContext) {
      // Check for Indian personalities/content
      const indianIndicators = [
        'ranveer', 'allahbadia', 'beer', 'biceps', 'bollywood', 'mumbai', 'delhi',
        'india', 'indian', 'hindi', 'podcast', 'modi', 'cricket', 'ipl'
      ];

      const pakistaniIndicators = [
        'pakistan', 'karachi', 'lahore', 'urdu', 'imran', 'cricket', 'islamabad'
      ];

      const lowerTopic = topicContext.toLowerCase();
      
      if (indianIndicators.some(indicator => lowerTopic.includes(indicator))) {
        region = 'india';
        culturalRelevance = 0.9;
        
        // Check if Urdu is being suggested for Indian content
        const textLower = text.toLowerCase();
        if (this.containsUrduScript(text) || this.suggestsUrduLanguage(textLower)) {
          appropriateness = false;
        }
      } else if (pakistaniIndicators.some(indicator => lowerTopic.includes(indicator))) {
        region = 'pakistan';
        culturalRelevance = 0.9;
      }
    }

    return {
      region,
      culturalRelevance,
      appropriateness
    };
  }

  private containsUrduScript(text: string): boolean {
    return /[\u0600-\u06FF]/.test(text);
  }

  private suggestsUrduLanguage(text: string): boolean {
    const urduSuggestions = ['urdu', 'اردو', 'pakistan'];
    return urduSuggestions.some(suggestion => text.includes(suggestion));
  }

  private determineFinalLanguage(
    baseDetection: Map<string, number>,
    hinglishAnalysis: any,
    culturalContext: any,
    context: any
  ): LanguageAnalysis {
    
    // Get the highest scoring language from base detection
    let topLanguage = 'en';
    let topScore = 0;
    
    baseDetection.forEach((score, lang) => {
      if (score > topScore) {
        topScore = score;
        topLanguage = lang;
      }
    });

    // Override with Hinglish if detected
    if (hinglishAnalysis.isHinglish && hinglishAnalysis.confidence > 0.2) {
      topLanguage = 'hinglish';
      topScore = hinglishAnalysis.confidence;
    }

    // Cultural appropriateness check
    let suggestedLanguage: string | undefined;
    let correctionReason: string | undefined;

    if (!culturalContext.appropriateness) {
      if (culturalContext.region === 'india') {
        if (topLanguage === 'ur') {
          suggestedLanguage = 'hinglish';
          correctionReason = 'For Indian content, Hindi/Hinglish is more culturally appropriate than Urdu';
          
          // Force correction for Indian topics
          if (context.topicContext?.toLowerCase().includes('ranveer') || 
              context.topicContext?.toLowerCase().includes('allahbadia')) {
            topLanguage = 'hinglish';
            topScore = 0.8;
          }
        }
      }
    }

    // Generate alternative languages
    const alternatives = Array.from(baseDetection.entries())
      .filter(([lang]) => lang !== topLanguage)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([language, confidence]) => ({ language, confidence }));

    return {
      detectedLanguage: topLanguage,
      confidence: Math.min(topScore, 1.0),
      suggestedLanguage,
      correctionReason,
      culturalContext: {
        region: culturalContext.region,
        culturalRelevance: culturalContext.culturalRelevance,
        appropriateness: culturalContext.appropriateness
      },
      alternativeLanguages: alternatives
    };
  }

  async analyzeTone(text: string, language: string): Promise<ToneAnalysis> {
    const words = text.toLowerCase().split(' ');
    const toneScores = new Map<string, number>();

    // Initialize tone scores
    Object.keys(this.TONE_PATTERNS).forEach(tone => {
      toneScores.set(tone, 0);
    });

    // Score based on tone patterns
    words.forEach(word => {
      Object.entries(this.TONE_PATTERNS).forEach(([tone, patterns]) => {
        if (patterns.includes(word)) {
          const currentScore = toneScores.get(tone) || 0;
          toneScores.set(tone, currentScore + 1);
        }
      });
    });

    // Special handling for different languages
    if (language === 'hinglish') {
      // Check for Hinglish-specific tone indicators
      const hinglishFormal = ['aap', 'ji', 'sir', 'madam'];
      const hinglishInformal = ['bhai', 'yaar', 'dude', 'boss'];
      
      hinglishFormal.forEach(word => {
        if (words.includes(word)) {
          toneScores.set('formal', (toneScores.get('formal') || 0) + 2);
        }
      });
      
      hinglishInformal.forEach(word => {
        if (words.includes(word)) {
          toneScores.set('informal', (toneScores.get('informal') || 0) + 2);
        }
      });
    }

    // Determine primary tone
    let primaryTone = 'neutral';
    let primaryScore = 0;
    
    toneScores.forEach((score, tone) => {
      if (score > primaryScore) {
        primaryScore = score;
        primaryTone = tone;
      }
    });

    // Determine formality
    const formalScore = toneScores.get('formal') || 0;
    const informalScore = toneScores.get('informal') || 0;
    let formality: 'formal' | 'informal' | 'neutral' = 'neutral';
    
    if (formalScore > informalScore && formalScore > 0) {
      formality = 'formal';
    } else if (informalScore > formalScore && informalScore > 0) {
      formality = 'informal';
    }

    // Emotion detection (basic)
    let emotion = 'neutral';
    const questioningScore = toneScores.get('questioning') || 0;
    const enthusiasticScore = toneScores.get('enthusiastic') || 0;
    
    if (enthusiasticScore > 0) {
      emotion = 'positive';
    } else if (questioningScore > 0) {
      emotion = 'curious';
    }

    // Intent detection
    let intent = 'conversation';
    const commandingScore = toneScores.get('commanding') || 0;
    
    if (commandingScore > 0) {
      intent = 'request';
    } else if (questioningScore > 0) {
      intent = 'inquiry';
    }

    return {
      primary: primaryTone,
      confidence: Math.min(primaryScore / words.length, 1.0),
      formality,
      emotion,
      intent
    };
  }

  // Validation method for language appropriateness
  validateLanguageAppropriatenessForTopic(
    language: string, 
    topic: string, 
    contentType: string
  ): { isAppropriate: boolean; recommendedLanguage?: string; reason?: string } {
    
    const topicLower = topic.toLowerCase();
    
    // Check cultural rules
    for (const [ruleKey, rule] of Object.entries(this.CULTURAL_RULES)) {
      const rulePatterns = ruleKey.split('-');
      const matchesRule = rulePatterns.some(pattern => topicLower.includes(pattern));
      
      if (matchesRule) {
        if (rule.avoidLanguages.includes(language)) {
          return {
            isAppropriate: false,
            recommendedLanguage: rule.preferredLanguages[0],
            reason: rule.reason
          };
        }
      }
    }

    return { isAppropriate: true };
  }

  // Get language-specific content generation hints
  getLanguageContentHints(language: string, contentType: string) {
    const hints = {
      en: {
        article: 'Use professional tone with clear structure and examples',
        poll: 'Ask engaging questions with clear options',
        question: 'Be direct and encourage discussion'
      },
      hi: {
        article: 'देवनागरी में लिखें, स्पष्ट उदाहरण दें',
        poll: 'आकर्षक प्रश्न पूछें',
        question: 'चर्चा को बढ़ावा दें'
      },
      hinglish: {
        article: 'Mix Hindi and English naturally, use conversational tone',
        poll: 'Use relatable Hinglish options that resonate with Indian audience',
        question: 'Keep it casual and friendly, use familiar terms'
      }
    };

    return hints[language as keyof typeof hints]?.[contentType as keyof typeof hints.en] || 
           'Generate content appropriate for the detected language and cultural context';
  }
}
