// Smart Intent Recognition System using existing data files
import intentsData from '@/data/intents.json';
import wordIndexData from '@/data/word_index.json';

export interface IntentMatch {
  tag: string;
  confidence: number;
  matchedPatterns: string[];
  response: string;
  context?: any;
}

export interface WordAnalysis {
  word: string;
  frequency: number;
  importance: number;
  category?: string;
}

export class SmartIntentRecognizer {
  private intents: any[];
  private wordIndex: any;
  private stopWords: Set<string>;

  constructor() {
    this.intents = intentsData.intents;
    this.wordIndex = wordIndexData;
    this.stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them']);
  }

  /**
   * Analyze user input and find the best matching intent
   */
  public recognizeIntent(userInput: string): IntentMatch | null {
    const normalizedInput = this.normalizeText(userInput);
    const words = this.tokenizeText(normalizedInput);
    
    let bestMatch: IntentMatch | null = null;
    let highestConfidence = 0;

    // Special handling for very short inputs (likely greetings)
    if (words.length <= 3) {
      const shortInput = normalizedInput.trim();
      
      // Direct pattern matching for common greetings
      const greetingPatterns = {
        'greeting': ['hi', 'hello', 'hey', 'hii', 'hiii', 'namaste', 'namaskar', 'kaise ho', 'kaise hai', 'kya haal', 'salam'],
        'goodbye': ['bye', 'goodbye', 'see you', 'take care', 'alvida', 'phir milenge'],
        'thanks': ['thanks', 'thank you', 'thx', 'ty', 'dhanyawad', 'shukriya']
      };

      for (const [tag, patterns] of Object.entries(greetingPatterns)) {
        if (patterns.some(pattern => shortInput.includes(pattern))) {
          const intent = this.intents.find(i => i.tag === tag);
          if (intent) {
            return {
              tag: intent.tag,
              confidence: 0.95, // High confidence for direct matches
              matchedPatterns: [shortInput],
              response: this.selectBestResponse(intent.responses, userInput),
              context: this.extractContext(words, intent.tag)
            };
          }
        }
      }
    }

    for (const intent of this.intents) {
      const confidence = this.calculateIntentConfidence(words, intent);
      
      if (confidence > highestConfidence && confidence > 0.3) {
        highestConfidence = confidence;
        bestMatch = {
          tag: intent.tag,
          confidence: confidence,
          matchedPatterns: this.findMatchedPatterns(words, intent.patterns),
          response: this.selectBestResponse(intent.responses, userInput),
          context: this.extractContext(words, intent.tag)
        };
      }
    }

    return bestMatch;
  }

  /**
   * Analyze words in the input for importance and frequency
   */
  public analyzeWords(text: string): WordAnalysis[] {
    const words = this.tokenizeText(this.normalizeText(text));
    const analysis: WordAnalysis[] = [];

    for (const word of words) {
      if (this.stopWords.has(word.toLowerCase())) continue;
      
      const frequency = this.wordIndex[word.toLowerCase()] || 0;
      const importance = this.calculateWordImportance(word, frequency);
      
      analysis.push({
        word: word,
        frequency: frequency,
        importance: importance,
        category: this.categorizeWord(word)
      });
    }

    return analysis.sort((a, b) => b.importance - a.importance);
  }

  /**
   * Extract key topics from user input
   */
  public extractTopics(text: string): string[] {
    const wordAnalysis = this.analyzeWords(text);
    const topics: string[] = [];

    // Extract high-importance words as topics
    for (const analysis of wordAnalysis.slice(0, 5)) {
      if (analysis.importance > 0.5) {
        topics.push(analysis.word);
      }
    }

    // Check for specific topic patterns
    const topicPatterns = {
      'podcasting': ['podcast', 'audio', 'episode', 'show', 'host', 'listener'],
      'technology': ['tech', 'software', 'app', 'digital', 'online', 'internet'],
      'business': ['business', 'entrepreneur', 'startup', 'company', 'market'],
      'education': ['learn', 'study', 'course', 'education', 'knowledge', 'skill'],
      'entertainment': ['music', 'movie', 'game', 'fun', 'entertainment', 'comedy'],
      'health': ['health', 'fitness', 'wellness', 'medical', 'exercise', 'diet'],
      'travel': ['travel', 'trip', 'vacation', 'destination', 'hotel', 'flight'],
      'food': ['food', 'restaurant', 'recipe', 'cooking', 'meal', 'cuisine']
    };

    for (const [topic, keywords] of Object.entries(topicPatterns)) {
      if (keywords.some(keyword => text.toLowerCase().includes(keyword))) {
        topics.push(topic);
      }
    }

    return [...new Set(topics)]; // Remove duplicates
  }

  /**
   * Generate contextual response based on intent and topics
   */
  public generateContextualResponse(intent: IntentMatch, topics: string[]): string {
    let response = intent.response;

    // Add topic-specific context
    if (topics.includes('podcasting')) {
      response += '\n\n🎧 I can help you with podcast-related topics like content creation, hosting, or discovering new shows!';
    }
    
    if (topics.includes('technology')) {
      response += '\n\n💻 I can assist with tech-related questions and recommendations!';
    }

    if (topics.includes('business')) {
      response += '\n\n💼 I can help with business strategies, entrepreneurship, and professional development!';
    }

    return response;
  }

  /**
   * Check if input is a content generation request
   */
  public isContentGenerationRequest(text: string): boolean {
    const contentKeywords = [
      'generate', 'create', 'write', 'make', 'produce', 'develop',
      'article', 'content', 'post', 'blog', 'story', 'guide',
      'help me', 'can you', 'please', 'i need', 'i want'
    ];

    const lowerText = text.toLowerCase();
    return contentKeywords.some(keyword => lowerText.includes(keyword));
  }

  /**
   * Determine the type of content to generate
   */
  public determineContentType(text: string): string {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('article') || lowerText.includes('blog') || lowerText.includes('post')) {
      return 'article';
    }
    
    if (lowerText.includes('poll') || lowerText.includes('survey') || lowerText.includes('vote')) {
      return 'poll';
    }
    
    if (lowerText.includes('question') || lowerText.includes('ask') || lowerText.includes('discuss')) {
      return 'question';
    }
    
    return 'article'; // Default to article
  }

  // Private helper methods
  private normalizeText(text: string): string {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private tokenizeText(text: string): string[] {
    return text.split(' ').filter(word => word.length > 0);
  }

  private calculateIntentConfidence(words: string[], intent: any): number {
    let matches = 0;
    let totalPatterns = intent.patterns.length;

    for (const pattern of intent.patterns) {
      const patternWords = this.tokenizeText(this.normalizeText(pattern));
      
      // Check for exact pattern match
      if (this.hasExactMatch(words, patternWords)) {
        matches += 1;
      } else {
        // Check for partial match
        const partialMatches = this.countPartialMatches(words, patternWords);
        matches += partialMatches / patternWords.length;
      }
    }

    return matches / totalPatterns;
  }

  private hasExactMatch(words: string[], patternWords: string[]): boolean {
    if (patternWords.length > words.length) return false;
    
    for (let i = 0; i <= words.length - patternWords.length; i++) {
      let match = true;
      for (let j = 0; j < patternWords.length; j++) {
        if (words[i + j] !== patternWords[j]) {
          match = false;
          break;
        }
      }
      if (match) return true;
    }
    return false;
  }

  private countPartialMatches(words: string[], patternWords: string[]): number {
    let matches = 0;
    for (const patternWord of patternWords) {
      if (words.includes(patternWord)) {
        matches++;
      }
    }
    return matches;
  }

  private findMatchedPatterns(words: string[], patterns: string[]): string[] {
    const matched: string[] = [];
    
    for (const pattern of patterns) {
      const patternWords = this.tokenizeText(this.normalizeText(pattern));
      if (this.hasExactMatch(words, patternWords) || this.countPartialMatches(words, patternWords) > 0) {
        matched.push(pattern);
      }
    }
    
    return matched;
  }

  private selectBestResponse(responses: string[], userInput: string): string {
    // Simple selection - could be enhanced with more sophisticated logic
    const randomIndex = Math.floor(Math.random() * responses.length);
    return responses[randomIndex];
  }

  private extractContext(words: string[], intentTag: string): any {
    return {
      wordCount: words.length,
      intentTag: intentTag,
      timestamp: new Date().toISOString(),
      hasQuestion: words.some(word => word.includes('?')),
      hasRequest: words.some(word => ['please', 'can', 'could', 'would', 'help'].includes(word))
    };
  }

  private calculateWordImportance(word: string, frequency: number): number {
    // Higher frequency = lower importance (common words are less important)
    // But we want some balance
    const maxFrequency = Math.max(...Object.values(this.wordIndex) as number[]);
    const normalizedFrequency = frequency / maxFrequency;
    
    // Invert frequency (lower frequency = higher importance)
    // But not too extreme
    return Math.max(0.1, 1 - normalizedFrequency * 0.8);
  }

  private categorizeWord(word: string): string {
    const categories = {
      'podcasting': ['podcast', 'audio', 'episode', 'show', 'host', 'listener', 'microphone', 'recording'],
      'technology': ['tech', 'software', 'app', 'digital', 'online', 'internet', 'computer', 'mobile'],
      'business': ['business', 'entrepreneur', 'startup', 'company', 'market', 'revenue', 'profit'],
      'education': ['learn', 'study', 'course', 'education', 'knowledge', 'skill', 'training', 'school'],
      'entertainment': ['music', 'movie', 'game', 'fun', 'entertainment', 'comedy', 'dance', 'art'],
      'health': ['health', 'fitness', 'wellness', 'medical', 'exercise', 'diet', 'nutrition', 'doctor'],
      'travel': ['travel', 'trip', 'vacation', 'destination', 'hotel', 'flight', 'tourism', 'adventure'],
      'food': ['food', 'restaurant', 'recipe', 'cooking', 'meal', 'cuisine', 'delicious', 'taste']
    };

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.includes(word.toLowerCase())) {
        return category;
      }
    }

    return 'general';
  }
}
