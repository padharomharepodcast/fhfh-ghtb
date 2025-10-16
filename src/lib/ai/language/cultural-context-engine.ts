
import { EventEmitter } from 'events';

export interface CulturalContext {
  region: string;
  country: string;
  language: string;
  culturalMarkers: string[];
  appropriateness: {
    score: number;
    reasons: string[];
    recommendations: string[];
  };
}

export interface TopicCulturalMapping {
  topic: string;
  keywords: string[];
  primaryRegion: string;
  appropriateLanguages: string[];
  inappropriateLanguages: string[];
  culturalSensitivities: string[];
  reasoning: string;
}

export interface LanguageAppropriatenessCheck {
  isAppropriate: boolean;
  confidence: number;
  suggestedLanguage?: string;
  culturalReason?: string;
  alternativeOptions: string[];
}

export class CulturalContextEngine extends EventEmitter {
  private culturalMappings: Map<string, TopicCulturalMapping> = new Map();
  private regionLanguageMap: Map<string, string[]> = new Map();
  private languageCulturalMarkers: Map<string, string[]> = new Map();

  constructor() {
    super();
    this.initializeCulturalMappings();
    this.initializeRegionLanguageMap();
    this.initializeLanguageCulturalMarkers();
  }

  private initializeCulturalMappings() {
    // Indian personalities and content
    this.culturalMappings.set('indian_personalities', {
      topic: 'indian_personalities',
      keywords: [
        'ranveer', 'allahbadia', 'beer', 'biceps', 'beerBiceps',
        'virat', 'kohli', 'dhoni', 'modi', 'shah rukh', 'salman',
        'amitabh', 'bachchan', 'sachin', 'tendulkar', 'bollywood',
        'mumbai', 'delhi', 'bangalore', 'pune', 'chennai', 'kolkata',
        'ipl', 'cricket', 'india', 'indian', 'hindi', 'hindi podcast'
      ],
      primaryRegion: 'india',
      appropriateLanguages: ['hi', 'hinglish', 'en'],
      inappropriateLanguages: ['ur', 'ar'],
      culturalSensitivities: [
        'Use Hindi/Hinglish for Indian personalities',
        'Avoid Urdu when discussing Indian content',
        'Consider regional context (North vs South India)',
        'Respect cultural and religious sensitivities'
      ],
      reasoning: 'Indian personalities and content should be discussed using languages appropriate to Indian culture'
    });

    // Bollywood and Indian entertainment
    this.culturalMappings.set('bollywood', {
      topic: 'bollywood',
      keywords: [
        'bollywood', 'hindi cinema', 'film', 'movie', 'actor', 'actress',
        'director', 'producer', 'khan', 'kapoor', 'sharma', 'gupta',
        'mumbai film', 'indian film', 'hindi film'
      ],
      primaryRegion: 'india',
      appropriateLanguages: ['hi', 'hinglish', 'en'],
      inappropriateLanguages: ['ur'],
      culturalSensitivities: [
        'Bollywood is primarily Hindi/Hinglish context',
        'Consider regional film industries (Tollywood, Kollywood)',
        'Respect artistic and cultural significance'
      ],
      reasoning: 'Bollywood content is intrinsically linked to Hindi language and Indian culture'
    });

    // Indian politics and governance
    this.culturalMappings.set('indian_politics', {
      topic: 'indian_politics',
      keywords: [
        'modi', 'bjp', 'congress', 'parliament', 'lok sabha', 'raj sabha',
        'indian politics', 'election', 'india government', 'prime minister',
        'chief minister', 'delhi', 'mumbai', 'indian constitution'
      ],
      primaryRegion: 'india',
      appropriateLanguages: ['hi', 'hinglish', 'en'],
      inappropriateLanguages: ['ur'],
      culturalSensitivities: [
        'Political content should be culturally appropriate',
        'Avoid linguistic bias in political discussions',
        'Consider diverse regional perspectives'
      ],
      reasoning: 'Indian political content should use languages appropriate to Indian democratic discourse'
    });

    // Pakistani content
    this.culturalMappings.set('pakistani_content', {
      topic: 'pakistani_content',
      keywords: [
        'pakistan', 'karachi', 'lahore', 'islamabad', 'imran khan',
        'pakistani', 'urdu', 'punjabi pakistan', 'sindhi'
      ],
      primaryRegion: 'pakistan',
      appropriateLanguages: ['ur', 'en'],
      inappropriateLanguages: ['hi'],
      culturalSensitivities: [
        'Pakistani content should use appropriate languages',
        'Respect cultural and religious context',
        'Consider regional variations within Pakistan'
      ],
      reasoning: 'Pakistani content should use languages appropriate to Pakistani culture'
    });

    // Podcasting in India
    this.culturalMappings.set('indian_podcasting', {
      topic: 'indian_podcasting',
      keywords: [
        'indian podcast', 'hindi podcast', 'podcasting india',
        'podcast creators india', 'indian podcasters',
        'podcast monetization india', 'spotify india'
      ],
      primaryRegion: 'india',
      appropriateLanguages: ['hi', 'hinglish', 'en'],
      inappropriateLanguages: ['ur'],
      culturalSensitivities: [
        'Indian podcasting scene primarily uses Hindi/Hinglish',
        'Consider diverse linguistic landscape',
        'Respect creator preferences and audience'
      ],
      reasoning: 'Indian podcasting content should reflect the linguistic diversity of Indian creators and audiences'
    });

    // Technology in India
    this.culturalMappings.set('indian_technology', {
      topic: 'indian_technology',
      keywords: [
        'indian tech', 'bangalore tech', 'hyderabad tech', 'pune tech',
        'indian startup', 'silicon valley india', 'tech india',
        'indian developers', 'indian IT'
      ],
      primaryRegion: 'india',
      appropriateLanguages: ['hinglish', 'en', 'hi'],
      inappropriateLanguages: [],
      culturalSensitivities: [
        'Tech content often uses English mixed with local languages',
        'Hinglish is common in Indian tech discussions',
        'Consider urban vs rural technology adoption'
      ],
      reasoning: 'Indian technology content typically uses English mixed with local languages'
    });
  }

  private initializeRegionLanguageMap() {
    this.regionLanguageMap.set('india', ['hi', 'hinglish', 'en', 'ta', 'te', 'bn', 'gu', 'kn', 'ml', 'or', 'pa', 'as', 'mr']);
    this.regionLanguageMap.set('pakistan', ['ur', 'en', 'pa', 'sd', 'ps', 'bal']);
    this.regionLanguageMap.set('bangladesh', ['bn', 'en']);
    this.regionLanguageMap.set('usa', ['en', 'es']);
    this.regionLanguageMap.set('uk', ['en']);
    this.regionLanguageMap.set('canada', ['en', 'fr']);
    this.regionLanguageMap.set('australia', ['en']);
    this.regionLanguageMap.set('global', ['en']);
  }

  private initializeLanguageCulturalMarkers() {
    this.languageCulturalMarkers.set('hi', [
      'devanagari script', 'hindu cultural references', 'indian festivals',
      'bollywood', 'indian politics', 'indian history', 'vedic references'
    ]);

    this.languageCulturalMarkers.set('hinglish', [
      'mixed hindi-english', 'urban indian culture', 'bollywood references',
      'indian social media', 'indian youth culture', 'tech terminology mixing',
      'casual indian communication'
    ]);

    this.languageCulturalMarkers.set('ur', [
      'arabic script', 'islamic cultural references', 'pakistani context',
      'persian influences', 'urdu literature', 'pakistani history'
    ]);

    this.languageCulturalMarkers.set('en', [
      'western cultural references', 'global context', 'international terminology',
      'neutral cultural stance', 'academic contexts'
    ]);
  }

  analyzeCulturalContext(
    topic: string,
    content: string,
    detectedLanguage: string,
    userRegion?: string
  ): CulturalContext {
    
    const topicLower = topic.toLowerCase();
    const contentLower = content.toLowerCase();
    
    // Find relevant cultural mapping
    let relevantMapping: TopicCulturalMapping | null = null;
    let maxMatchScore = 0;

    for (const [key, mapping] of this.culturalMappings) {
      const matchScore = this.calculateTopicMatch(topicLower + ' ' + contentLower, mapping.keywords);
      if (matchScore > maxMatchScore && matchScore > 0.3) {
        maxMatchScore = matchScore;
        relevantMapping = mapping;
      }
    }

    // Determine region
    let region = userRegion || 'global';
    let country = 'global';

    if (relevantMapping) {
      region = relevantMapping.primaryRegion;
      country = this.getCountryFromRegion(region);
    } else {
      // Infer region from content
      const inferredRegion = this.inferRegionFromContent(contentLower);
      if (inferredRegion) {
        region = inferredRegion;
        country = this.getCountryFromRegion(inferredRegion);
      }
    }

    // Extract cultural markers
    const culturalMarkers = this.extractCulturalMarkers(contentLower, detectedLanguage);

    // Calculate appropriateness
    const appropriateness = this.calculateAppropriatenessScore(
      detectedLanguage,
      region,
      relevantMapping,
      culturalMarkers
    );

    return {
      region,
      country,
      language: detectedLanguage,
      culturalMarkers,
      appropriateness
    };
  }

  validateLanguageAppropriatenessForTopic(
    language: string,
    topic: string,
    content: string
  ): LanguageAppropriatenessCheck {
    
    const topicLower = topic.toLowerCase();
    const contentLower = content.toLowerCase();
    
    // Find relevant cultural mapping
    let relevantMapping: TopicCulturalMapping | null = null;
    let maxMatchScore = 0;

    for (const [key, mapping] of this.culturalMappings) {
      const matchScore = this.calculateTopicMatch(topicLower + ' ' + contentLower, mapping.keywords);
      if (matchScore > maxMatchScore && matchScore > 0.2) {
        maxMatchScore = matchScore;
        relevantMapping = mapping;
      }
    }

    if (!relevantMapping) {
      return {
        isAppropriate: true,
        confidence: 0.5,
        alternativeOptions: ['en']
      };
    }

    // Check if language is appropriate
    const isAppropriate = !relevantMapping.inappropriateLanguages.includes(language);
    const isPreferred = relevantMapping.appropriateLanguages.includes(language);

    let confidence = 0.5;
    let suggestedLanguage: string | undefined;
    let culturalReason: string | undefined;

    if (!isAppropriate) {
      confidence = 0.9;
      suggestedLanguage = relevantMapping.appropriateLanguages[0];
      culturalReason = relevantMapping.reasoning;
    } else if (isPreferred) {
      confidence = 0.8;
    }

    // Special case: Ranveer Allahbadia and similar Indian personalities
    if (this.isIndianPersonalityContent(topicLower, contentLower) && language === 'ur') {
      return {
        isAppropriate: false,
        confidence: 0.95,
        suggestedLanguage: 'hinglish',
        culturalReason: 'For Indian personalities like Ranveer Allahbadia, Hindi or Hinglish is more culturally appropriate than Urdu',
        alternativeOptions: ['hinglish', 'hi', 'en']
      };
    }

    return {
      isAppropriate,
      confidence,
      suggestedLanguage,
      culturalReason,
      alternativeOptions: relevantMapping.appropriateLanguages
    };
  }

  private isIndianPersonalityContent(topic: string, content: string): boolean {
    const indianPersonalityMarkers = [
      'ranveer', 'allahbadia', 'beer', 'biceps', 'beerbiceps',
      'virat kohli', 'dhoni', 'sachin', 'bollywood', 'mumbai',
      'delhi', 'indian podcaster', 'hindi podcast'
    ];

    const text = topic + ' ' + content;
    return indianPersonalityMarkers.some(marker => text.includes(marker));
  }

  private calculateTopicMatch(text: string, keywords: string[]): number {
    const words = text.split(/\s+/);
    let matchCount = 0;

    keywords.forEach(keyword => {
      const keywordWords = keyword.split(/\s+/);
      let keywordMatch = false;

      if (keywordWords.length === 1) {
        // Single word keyword
        keywordMatch = words.some(word => word.includes(keyword) || keyword.includes(word));
      } else {
        // Multi-word keyword - check for phrase
        keywordMatch = text.includes(keyword);
      }

      if (keywordMatch) {
        matchCount++;
      }
    });

    return keywords.length > 0 ? matchCount / keywords.length : 0;
  }

  private inferRegionFromContent(content: string): string | null {
    const regionIndicators = {
      'india': [
        'india', 'indian', 'hindi', 'bollywood', 'mumbai', 'delhi',
        'bangalore', 'chennai', 'kolkata', 'pune', 'hyderabad',
        'ipl', 'cricket', 'rupee', 'diwali', 'holi'
      ],
      'pakistan': [
        'pakistan', 'pakistani', 'karachi', 'lahore', 'islamabad',
        'urdu', 'punjabi pakistan'
      ],
      'usa': [
        'usa', 'america', 'american', 'dollar', 'washington', 'new york',
        'california', 'texas', 'florida'
      ],
      'uk': [
        'uk', 'britain', 'british', 'london', 'england', 'scotland',
        'wales', 'pound sterling'
      ]
    };

    let maxScore = 0;
    let inferredRegion: string | null = null;

    Object.entries(regionIndicators).forEach(([region, indicators]) => {
      const score = indicators.filter(indicator => content.includes(indicator)).length;
      if (score > maxScore && score > 0) {
        maxScore = score;
        inferredRegion = region;
      }
    });

    return inferredRegion;
  }

  private getCountryFromRegion(region: string): string {
    const regionCountryMap: Record<string, string> = {
      'india': 'IN',
      'pakistan': 'PK',
      'bangladesh': 'BD',
      'usa': 'US',
      'uk': 'GB',
      'canada': 'CA',
      'australia': 'AU'
    };

    return regionCountryMap[region] || region;
  }

  private extractCulturalMarkers(content: string, language: string): string[] {
    const markers: string[] = [];
    
    // Language-specific markers
    const languageMarkers = this.languageCulturalMarkers.get(language) || [];
    languageMarkers.forEach(marker => {
      if (this.hasMarkerIndicators(content, marker)) {
        markers.push(marker);
      }
    });

    // Content-based cultural markers
    const culturalPatterns = {
      'religious_references': ['god', 'allah', 'bhagwan', 'prayer', 'temple', 'mosque', 'church'],
      'festival_references': ['diwali', 'holi', 'eid', 'christmas', 'dussehra', 'navratri'],
      'food_culture': ['curry', 'biryani', 'dal', 'roti', 'naan', 'samosa', 'tandoor'],
      'bollywood_culture': ['bollywood', 'shahrukh', 'salman', 'amitabh', 'film', 'cinema'],
      'sports_culture': ['cricket', 'ipl', 'football', 'kabaddi', 'hockey'],
      'technology_culture': ['startup', 'silicon valley', 'coding', 'AI', 'tech'],
      'social_hierarchy': ['sir', 'madam', 'ji', 'sahab', 'uncle', 'aunty']
    };

    Object.entries(culturalPatterns).forEach(([pattern, keywords]) => {
      const matchCount = keywords.filter(keyword => content.includes(keyword)).length;
      if (matchCount > 0) {
        markers.push(pattern);
      }
    });

    return markers;
  }

  private hasMarkerIndicators(content: string, marker: string): boolean {
    // Simple implementation - in production, this would be more sophisticated
    const markerKeywords: Record<string, string[]> = {
      'devanagari script': ['hindi', 'devanagari', 'sanskrit'],
      'hindu cultural references': ['hindu', 'hinduism', 'vedic', 'dharma'],
      'bollywood': ['bollywood', 'hindi cinema', 'film'],
      'mixed hindi-english': ['hinglish', 'mixing', 'code-switching'],
      'islamic cultural references': ['islam', 'islamic', 'muslim', 'quran'],
      'western cultural references': ['western', 'american', 'european']
    };

    const keywords = markerKeywords[marker] || [];
    return keywords.some(keyword => content.includes(keyword));
  }

  private calculateAppropriatenessScore(
    language: string,
    region: string,
    mapping: TopicCulturalMapping | null,
    culturalMarkers: string[]
  ) {
    let score = 0.5; // Default neutral score
    const reasons: string[] = [];
    const recommendations: string[] = [];

    if (!mapping) {
      return { score, reasons, recommendations };
    }

    // Check language appropriateness
    if (mapping.inappropriateLanguages.includes(language)) {
      score = 0.2;
      reasons.push(`${language} is not culturally appropriate for ${mapping.topic}`);
      recommendations.push(`Consider using ${mapping.appropriateLanguages.join(' or ')} instead`);
    } else if (mapping.appropriateLanguages.includes(language)) {
      score = 0.9;
      reasons.push(`${language} is culturally appropriate for ${mapping.topic}`);
    }

    // Regional alignment
    if (region === mapping.primaryRegion) {
      score += 0.1;
      reasons.push(`Content aligns with ${region} regional context`);
    }

    // Cultural marker alignment
    if (culturalMarkers.length > 0) {
      score += 0.1;
      reasons.push(`Cultural markers present: ${culturalMarkers.slice(0, 3).join(', ')}`);
    }

    // Ensure score is within bounds
    score = Math.max(0.1, Math.min(1.0, score));

    // Add recommendations based on score
    if (score < 0.5) {
      recommendations.push('Consider adjusting language choice for better cultural alignment');
      recommendations.push(`Primary region: ${mapping.primaryRegion}`);
      recommendations.push(`Preferred languages: ${mapping.appropriateLanguages.join(', ')}`);
    }

    return { score, reasons, recommendations };
  }

  // Public utility methods

  getSupportedRegions(): string[] {
    return Array.from(this.regionLanguageMap.keys());
  }

  getLanguagesForRegion(region: string): string[] {
    return this.regionLanguageMap.get(region) || ['en'];
  }

  getCulturalMappings(): TopicCulturalMapping[] {
    return Array.from(this.culturalMappings.values());
  }

  addCulturalMapping(mapping: TopicCulturalMapping): void {
    this.culturalMappings.set(mapping.topic, mapping);
    this.emit('mappingAdded', mapping);
  }

  updateCulturalMapping(topic: string, updates: Partial<TopicCulturalMapping>): boolean {
    const existing = this.culturalMappings.get(topic);
    if (existing) {
      const updated = { ...existing, ...updates };
      this.culturalMappings.set(topic, updated);
      this.emit('mappingUpdated', updated);
      return true;
    }
    return false;
  }

  deleteCulturalMapping(topic: string): boolean {
    const deleted = this.culturalMappings.delete(topic);
    if (deleted) {
      this.emit('mappingDeleted', topic);
    }
    return deleted;
  }

  // Analytics methods

  getCulturalAnalytics(): any {
    const mappings = Array.from(this.culturalMappings.values());
    
    return {
      totalMappings: mappings.length,
      regionDistribution: this.getRegionDistribution(mappings),
      languageDistribution: this.getLanguageDistribution(mappings),
      mostCommonKeywords: this.getMostCommonKeywords(mappings)
    };
  }

  private getRegionDistribution(mappings: TopicCulturalMapping[]) {
    const distribution: Record<string, number> = {};
    
    mappings.forEach(mapping => {
      distribution[mapping.primaryRegion] = (distribution[mapping.primaryRegion] || 0) + 1;
    });

    return distribution;
  }

  private getLanguageDistribution(mappings: TopicCulturalMapping[]) {
    const appropriate: Record<string, number> = {};
    const inappropriate: Record<string, number> = {};

    mappings.forEach(mapping => {
      mapping.appropriateLanguages.forEach(lang => {
        appropriate[lang] = (appropriate[lang] || 0) + 1;
      });

      mapping.inappropriateLanguages.forEach(lang => {
        inappropriate[lang] = (inappropriate[lang] || 0) + 1;
      });
    });

    return { appropriate, inappropriate };
  }

  private getMostCommonKeywords(mappings: TopicCulturalMapping[]) {
    const keywordCounts: Record<string, number> = {};

    mappings.forEach(mapping => {
      mapping.keywords.forEach(keyword => {
        keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
      });
    });

    return Object.entries(keywordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .map(([keyword, count]) => ({ keyword, count }));
  }
}
