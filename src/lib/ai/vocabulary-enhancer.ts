// Vocabulary Enhancement System using dictionary.txt and word_index.json
import wordIndexData from '@/data/word_index.json';
import fs from 'fs';
import path from 'path';

export interface VocabularyAnalysis {
  word: string;
  isValid: boolean;
  frequency: number;
  suggestions: string[];
  category: string;
  confidence: number;
}

export interface TextEnhancement {
  originalText: string;
  enhancedText: string;
  improvements: {
    word: string;
    suggestion: string;
    reason: string;
  }[];
  vocabularyScore: number;
  readabilityScore: number;
}

export class VocabularyEnhancer {
  private wordIndex: any;
  private dictionary: Set<string>;
  private podcastTerms: Set<string>;
  private technicalTerms: Set<string>;

  constructor() {
    this.wordIndex = wordIndexData;
    this.dictionary = new Set();
    this.podcastTerms = new Set();
    this.technicalTerms = new Set();
    
    this.loadDictionary();
    this.initializeSpecializedTerms();
  }

  /**
   * Load dictionary from dictionary.txt file
   */
  private loadDictionary(): void {
    try {
      const dictionaryPath = path.join(process.cwd(), 'src', 'data', 'dictionary.txt');
      const dictionaryContent = fs.readFileSync(dictionaryPath, 'utf-8');
      const words = dictionaryContent.split('\n').map(word => word.trim().toLowerCase());
      this.dictionary = new Set(words);
    } catch (error) {
      console.error('Error loading dictionary:', error);
    }
  }

  /**
   * Initialize specialized term sets
   */
  private initializeSpecializedTerms(): void {
    // Podcast-specific terms
    this.podcastTerms = new Set([
      'podcast', 'episode', 'host', 'guest', 'interview', 'audio', 'microphone',
      'recording', 'editing', 'publishing', 'rss', 'feed', 'subscriber', 'listener',
      'download', 'streaming', 'platform', 'distribution', 'monetization', 'sponsorship',
      'advertisement', 'intro', 'outro', 'segue', 'transition', 'show notes', 'transcript',
      'podcaster', 'podcasting', 'audiobook', 'radio', 'broadcast', 'live', 'prerecorded'
    ]);

    // Technical terms
    this.technicalTerms = new Set([
      'api', 'database', 'server', 'client', 'frontend', 'backend', 'framework',
      'library', 'algorithm', 'data structure', 'programming', 'coding', 'development',
      'software', 'hardware', 'network', 'protocol', 'encryption', 'security',
      'authentication', 'authorization', 'deployment', 'scalability', 'performance',
      'optimization', 'debugging', 'testing', 'version control', 'git', 'repository'
    ]);
  }

  /**
   * Analyze vocabulary in text
   */
  public analyzeVocabulary(text: string): VocabularyAnalysis[] {
    const words = this.tokenizeText(text);
    const analysis: VocabularyAnalysis[] = [];

    for (const word of words) {
      const cleanWord = this.cleanWord(word);
      if (cleanWord.length < 2) continue;

      const analysis_result: VocabularyAnalysis = {
        word: cleanWord,
        isValid: this.isValidWord(cleanWord),
        frequency: this.getWordFrequency(cleanWord),
        suggestions: this.getSuggestions(cleanWord),
        category: this.categorizeWord(cleanWord),
        confidence: this.calculateConfidence(cleanWord)
      };

      analysis.push(analysis_result);
    }

    return analysis;
  }

  /**
   * Enhance text with better vocabulary
   */
  public enhanceText(text: string): TextEnhancement {
    const words = this.tokenizeText(text);
    const improvements: { word: string; suggestion: string; reason: string }[] = [];
    let enhancedText = text;

    for (const word of words) {
      const cleanWord = this.cleanWord(word);
      if (cleanWord.length < 3) continue;

      const suggestion = this.getBetterWord(cleanWord);
      if (suggestion && suggestion !== cleanWord) {
        improvements.push({
          word: cleanWord,
          suggestion: suggestion,
          reason: this.getImprovementReason(cleanWord, suggestion)
        });

        // Replace in enhanced text (case-insensitive)
        const regex = new RegExp(`\\b${cleanWord}\\b`, 'gi');
        enhancedText = enhancedText.replace(regex, suggestion);
      }
    }

    return {
      originalText: text,
      enhancedText: enhancedText,
      improvements: improvements,
      vocabularyScore: this.calculateVocabularyScore(text),
      readabilityScore: this.calculateReadabilityScore(text)
    };
  }

  /**
   * Get synonyms and related words
   */
  public getSynonyms(word: string): string[] {
    const synonyms: string[] = [];
    const lowerWord = word.toLowerCase();

    // Simple synonym mapping (could be expanded with a proper thesaurus)
    const synonymMap: { [key: string]: string[] } = {
      'good': ['excellent', 'great', 'wonderful', 'fantastic', 'amazing', 'outstanding'],
      'bad': ['terrible', 'awful', 'horrible', 'poor', 'disappointing', 'inadequate'],
      'big': ['large', 'huge', 'enormous', 'massive', 'gigantic', 'substantial'],
      'small': ['tiny', 'little', 'miniature', 'compact', 'petite', 'minuscule'],
      'fast': ['quick', 'rapid', 'swift', 'speedy', 'brisk', 'accelerated'],
      'slow': ['sluggish', 'leisurely', 'gradual', 'delayed', 'unhurried', 'relaxed'],
      'happy': ['joyful', 'cheerful', 'delighted', 'pleased', 'content', 'elated'],
      'sad': ['unhappy', 'depressed', 'melancholy', 'gloomy', 'disheartened', 'dejected'],
      'smart': ['intelligent', 'clever', 'brilliant', 'wise', 'sharp', 'astute'],
      'funny': ['humorous', 'amusing', 'hilarious', 'comical', 'entertaining', 'witty'],
      'important': ['significant', 'crucial', 'essential', 'vital', 'critical', 'key'],
      'interesting': ['fascinating', 'engaging', 'compelling', 'intriguing', 'captivating', 'absorbing']
    };

    if (synonymMap[lowerWord]) {
      synonyms.push(...synonymMap[lowerWord]);
    }

    return synonyms;
  }

  /**
   * Check if word is podcast-related
   */
  public isPodcastTerm(word: string): boolean {
    return this.podcastTerms.has(word.toLowerCase());
  }

  /**
   * Check if word is technical
   */
  public isTechnicalTerm(word: string): boolean {
    return this.technicalTerms.has(word.toLowerCase());
  }

  /**
   * Get word difficulty level
   */
  public getWordDifficulty(word: string): 'easy' | 'medium' | 'hard' {
    const frequency = this.getWordFrequency(word);
    const maxFrequency = Math.max(...Object.values(this.wordIndex) as number[]);
    const normalizedFrequency = frequency / maxFrequency;

    if (normalizedFrequency > 0.1) return 'easy';
    if (normalizedFrequency > 0.01) return 'medium';
    return 'hard';
  }

  // Private helper methods
  private tokenizeText(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 0);
  }

  private cleanWord(word: string): string {
    return word.toLowerCase().replace(/[^\w]/g, '');
  }

  private isValidWord(word: string): boolean {
    return this.dictionary.has(word.toLowerCase()) || 
           this.podcastTerms.has(word.toLowerCase()) || 
           this.technicalTerms.has(word.toLowerCase());
  }

  private getWordFrequency(word: string): number {
    return this.wordIndex[word.toLowerCase()] || 0;
  }

  private getSuggestions(word: string): string[] {
    const suggestions: string[] = [];
    
    // Check for common misspellings
    const misspellings: { [key: string]: string } = {
      'recieve': 'receive',
      'seperate': 'separate',
      'definately': 'definitely',
      'occured': 'occurred',
      'begining': 'beginning',
      'accomodate': 'accommodate',
      'embarass': 'embarrass',
      'maintainance': 'maintenance',
      'neccessary': 'necessary',
      'occassion': 'occasion'
    };

    if (misspellings[word.toLowerCase()]) {
      suggestions.push(misspellings[word.toLowerCase()]);
    }

    // Add synonyms
    suggestions.push(...this.getSynonyms(word));

    return suggestions.slice(0, 3); // Limit to 3 suggestions
  }

  private categorizeWord(word: string): string {
    if (this.isPodcastTerm(word)) return 'podcast';
    if (this.isTechnicalTerm(word)) return 'technical';
    if (this.getWordDifficulty(word) === 'hard') return 'advanced';
    if (this.getWordDifficulty(word) === 'easy') return 'basic';
    return 'general';
  }

  private calculateConfidence(word: string): number {
    const frequency = this.getWordFrequency(word);
    const maxFrequency = Math.max(...Object.values(this.wordIndex) as number[]);
    return Math.min(1, frequency / (maxFrequency * 0.1));
  }

  private getBetterWord(word: string): string | null {
    const suggestions = this.getSuggestions(word);
    if (suggestions.length === 0) return null;

    // Return the first suggestion (could be enhanced with more sophisticated logic)
    return suggestions[0];
  }

  private getImprovementReason(original: string, suggestion: string): string {
    const originalFreq = this.getWordFrequency(original);
    const suggestionFreq = this.getWordFrequency(suggestion);

    if (suggestionFreq > originalFreq) {
      return 'More commonly used word';
    } else if (this.isPodcastTerm(suggestion)) {
      return 'Podcast-specific terminology';
    } else if (this.isTechnicalTerm(suggestion)) {
      return 'More precise technical term';
    } else {
      return 'Better word choice';
    }
  }

  private calculateVocabularyScore(text: string): number {
    const words = this.tokenizeText(text);
    let score = 0;
    let totalWords = 0;

    for (const word of words) {
      if (word.length < 3) continue;
      totalWords++;
      
      const difficulty = this.getWordDifficulty(word);
      switch (difficulty) {
        case 'easy': score += 1; break;
        case 'medium': score += 2; break;
        case 'hard': score += 3; break;
      }
    }

    return totalWords > 0 ? (score / totalWords) * 100 : 0;
  }

  private calculateReadabilityScore(text: string): number {
    const words = this.tokenizeText(text);
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = this.calculateAvgSyllables(words);
    
    // Simplified Flesch Reading Ease formula
    const score = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
    
    return Math.max(0, Math.min(100, score));
  }

  private calculateAvgSyllables(words: string[]): number {
    let totalSyllables = 0;
    for (const word of words) {
      totalSyllables += this.countSyllables(word);
    }
    return words.length > 0 ? totalSyllables / words.length : 0;
  }

  private countSyllables(word: string): number {
    const vowels = 'aeiouy';
    let count = 0;
    let previousWasVowel = false;

    for (let i = 0; i < word.length; i++) {
      const isVowel = vowels.includes(word[i].toLowerCase());
      if (isVowel && !previousWasVowel) {
        count++;
      }
      previousWasVowel = isVowel;
    }

    // Handle silent 'e'
    if (word.endsWith('e') && count > 1) {
      count--;
    }

    return Math.max(1, count);
  }
}
