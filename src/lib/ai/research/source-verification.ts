
import { EventEmitter } from 'events';
import * as natural from 'natural';

export interface VerificationConfig {
  enableFactChecking: boolean;
  minimumReliabilityScore: number;
  crossReferenceEnabled: boolean;
  contradictionDetectionEnabled?: boolean;
  consensusThreshold?: number;
}

export interface SourceReliabilityMetrics {
  domainAuthority: number;
  contentQuality: number;
  recency: number;
  authorCredibility: number;
  citationCount: number;
  overallReliability: number;
}

export interface FactCheckResult {
  claim: string;
  verification: 'verified' | 'disputed' | 'unverified';
  confidence: number;
  supportingSources: string[];
  contradictingSources: string[];
  consensusLevel: number;
}

export interface VerificationResults {
  verifiedSources: any[];
  unreliableSources: any[];
  averageReliability: number;
  factCheckResults: FactCheckResult[];
  contradictions: any[];
  consensus: any;
  processingMetrics: {
    totalProcessed: number;
    processingTime: number;
    verificationRate: number;
  };
}

export class SourceVerificationEngine extends EventEmitter {
  private config: VerificationConfig;
  private domainReliabilityCache: Map<string, number> = new Map();
  private factCheckCache: Map<string, FactCheckResult> = new Map();

  // Predefined domain authority scores
  private readonly DOMAIN_AUTHORITY_SCORES = {
    // Academic and Educational
    'edu': 0.95,
    'wikipedia.org': 0.85,
    'arxiv.org': 0.95,
    'researchgate.net': 0.90,
    'mit.edu': 0.95,
    'stanford.edu': 0.95,
    'harvard.edu': 0.95,
    'nature.com': 0.95,
    'sciencedirect.com': 0.90,
    'pubmed.ncbi.nlm.nih.gov': 0.95,

    // News Organizations
    'bbc.com': 0.90,
    'reuters.com': 0.90,
    'ap.org': 0.85,
    'nytimes.com': 0.85,
    'theguardian.com': 0.80,
    'washingtonpost.com': 0.80,
    'cnn.com': 0.75,
    'npr.org': 0.85,

    // Government
    'gov': 0.90,
    'who.int': 0.90,
    'cdc.gov': 0.90,

    // Tech and Business
    'techcrunch.com': 0.70,
    'wired.com': 0.75,
    'arstechnica.com': 0.80,
    'bloomberg.com': 0.80,
    'economist.com': 0.85,

    // Social and Community
    'reddit.com': 0.50,
    'stackoverflow.com': 0.75,
    'medium.com': 0.60,
    'linkedin.com': 0.55,

    // Default scores by TLD
    '.org': 0.70,
    '.net': 0.60,
    '.com': 0.55,
    '.info': 0.40,
    '.blog': 0.45
  };

  constructor(config: VerificationConfig) {
    super();
    
    this.config = {
      contradictionDetectionEnabled: true,
      consensusThreshold: 0.75,
      ...config
    };
  }

  async verifyAndCrossReference(
    collectedData: any,
    progressCallback?: (progress: { percentage: number; sourcesProcessed: number; currentCheck: string }) => void
  ): Promise<VerificationResults> {
    
    const startTime = Date.now();
    const sources = collectedData.sources || [];
    
    console.log(`[SourceVerification] Starting verification of ${sources.length} sources`);
    
    const results: VerificationResults = {
      verifiedSources: [],
      unreliableSources: [],
      averageReliability: 0,
      factCheckResults: [],
      contradictions: [],
      consensus: {},
      processingMetrics: {
        totalProcessed: sources.length,
        processingTime: 0,
        verificationRate: 0
      }
    };

    // Process each source
    for (let i = 0; i < sources.length; i++) {
      const source = sources[i];
      
      // Update progress
      if (progressCallback) {
        progressCallback({
          percentage: (i / sources.length) * 100,
          sourcesProcessed: i,
          currentCheck: `Verifying: ${this.getDomainFromUrl(source.url)}`
        });
      }

      try {
        // Calculate source reliability
        const reliability = await this.calculateSourceReliability(source);
        
        // Add reliability metrics to source
        source.reliability = reliability;
        
        // Categorize source based on reliability
        if (reliability.overallReliability >= this.config.minimumReliabilityScore) {
          results.verifiedSources.push(source);
        } else {
          results.unreliableSources.push(source);
        }

        // Perform fact-checking if enabled
        if (this.config.enableFactChecking && source.content) {
          const factChecks = await this.performFactChecking(source);
          results.factCheckResults.push(...factChecks);
        }

      } catch (error) {
        console.error(`[SourceVerification] Error processing source ${source.url}:`, error);
        results.unreliableSources.push(source);
      }
    }

    // Calculate average reliability
    const totalReliability = [...results.verifiedSources, ...results.unreliableSources]
      .reduce((sum, source) => sum + (source.reliability?.overallReliability || 0), 0);
    
    results.averageReliability = sources.length > 0 ? totalReliability / sources.length : 0;

    // Cross-reference verification if enabled
    if (this.config.crossReferenceEnabled) {
      await this.performCrossReferenceVerification(results, progressCallback);
    }

    // Detect contradictions if enabled
    if (this.config.contradictionDetectionEnabled) {
      results.contradictions = await this.detectContradictions(results.verifiedSources);
    }

    // Build consensus
    results.consensus = await this.buildConsensus(results.verifiedSources);

    // Calculate processing metrics
    const endTime = Date.now();
    results.processingMetrics.processingTime = endTime - startTime;
    results.processingMetrics.verificationRate = results.verifiedSources.length / sources.length;

    // Final progress update
    if (progressCallback) {
      progressCallback({
        percentage: 100,
        sourcesProcessed: sources.length,
        currentCheck: `Verification complete. ${results.verifiedSources.length}/${sources.length} sources verified`
      });
    }

    console.log(`[SourceVerification] Completed in ${results.processingMetrics.processingTime}ms. ` +
               `${results.verifiedSources.length} verified, ${results.unreliableSources.length} unreliable`);

    this.emit('verificationComplete', results);
    
    return results;
  }

  private async calculateSourceReliability(source: any): Promise<SourceReliabilityMetrics> {
    const domain = this.getDomainFromUrl(source.url);
    
    // Domain authority score
    const domainAuthority = this.calculateDomainAuthority(domain);
    
    // Content quality score
    const contentQuality = this.calculateContentQuality(source);
    
    // Recency score
    const recency = this.calculateRecencyScore(source.metadata?.publishDate);
    
    // Author credibility (basic implementation)
    const authorCredibility = this.calculateAuthorCredibility(source.metadata?.author);
    
    // Citation count (placeholder - would need external API)
    const citationCount = 0.5; // Default neutral score
    
    // Calculate overall reliability (weighted average)
    const weights = {
      domainAuthority: 0.35,
      contentQuality: 0.25,
      recency: 0.15,
      authorCredibility: 0.15,
      citationCount: 0.10
    };
    
    const overallReliability = (
      domainAuthority * weights.domainAuthority +
      contentQuality * weights.contentQuality +
      recency * weights.recency +
      authorCredibility * weights.authorCredibility +
      citationCount * weights.citationCount
    );

    return {
      domainAuthority,
      contentQuality,
      recency,
      authorCredibility,
      citationCount,
      overallReliability: Math.min(overallReliability, 1.0)
    };
  }

  private calculateDomainAuthority(domain: string): number {
    // Check cache first
    if (this.domainReliabilityCache.has(domain)) {
      return this.domainReliabilityCache.get(domain)!;
    }

    let score = 0.5; // Default neutral score

    // Check exact domain matches
    const exactMatch = Object.entries(this.DOMAIN_AUTHORITY_SCORES)
      .find(([key]) => domain.includes(key) && !key.startsWith('.'));
    
    if (exactMatch) {
      score = exactMatch[1];
    } else {
      // Check TLD-based scores
      const tldMatch = Object.entries(this.DOMAIN_AUTHORITY_SCORES)
        .find(([key]) => key.startsWith('.') && domain.endsWith(key.substring(1)));
      
      if (tldMatch) {
        score = tldMatch[1];
      }
    }

    // Apply domain-specific adjustments
    if (domain.includes('.edu')) score = Math.max(score, 0.85);
    if (domain.includes('.gov')) score = Math.max(score, 0.80);
    if (domain.includes('.ac.')) score = Math.max(score, 0.80); // Academic domains

    // Cache the result
    this.domainReliabilityCache.set(domain, score);
    
    return score;
  }

  private calculateContentQuality(source: any): number {
    let score = 0.5; // Base score

    const content = source.content || '';
    const title = source.metadata?.title || '';
    
    // Content length scoring
    const wordCount = content.split(/\s+/).length;
    if (wordCount > 1000) score += 0.2;
    else if (wordCount > 500) score += 0.1;
    else if (wordCount < 100) score -= 0.2;

    // Title quality
    if (title.length > 10 && title.length < 100) score += 0.1;

    // Check for quality indicators
    const qualityIndicators = [
      'research', 'study', 'analysis', 'report', 'findings', 'evidence',
      'methodology', 'conclusion', 'abstract', 'bibliography', 'references'
    ];
    
    const lowerContent = content.toLowerCase();
    const indicatorCount = qualityIndicators
      .filter(indicator => lowerContent.includes(indicator)).length;
    
    score += (indicatorCount * 0.05); // Max 0.55 bonus

    // Check for author information
    if (source.metadata?.author) score += 0.1;

    // Check for publication date
    if (source.metadata?.publishDate) score += 0.05;

    return Math.min(score, 1.0);
  }

  private calculateRecencyScore(publishDate?: string): number {
    if (!publishDate) return 0.3; // Low score for undated content

    try {
      const pubDate = new Date(publishDate);
      const now = new Date();
      const daysSincePublish = (now.getTime() - pubDate.getTime()) / (1000 * 60 * 60 * 24);

      // Score based on recency
      if (daysSincePublish <= 30) return 1.0;        // Last month
      if (daysSincePublish <= 90) return 0.9;        // Last quarter
      if (daysSincePublish <= 365) return 0.7;       // Last year
      if (daysSincePublish <= 1095) return 0.5;      // Last 3 years
      if (daysSincePublish <= 1825) return 0.3;      // Last 5 years
      return 0.1; // Older than 5 years

    } catch {
      return 0.3; // Invalid date format
    }
  }

  private calculateAuthorCredibility(author?: string): number {
    if (!author) return 0.4; // No author information

    // Basic author credibility indicators
    const credibilityIndicators = [
      'dr.', 'prof.', 'professor', 'ph.d', 'phd', 'md', 'm.d.',
      'researcher', 'scientist', 'analyst', 'expert'
    ];

    const lowerAuthor = author.toLowerCase();
    const hasCredentials = credibilityIndicators
      .some(indicator => lowerAuthor.includes(indicator));

    return hasCredentials ? 0.8 : 0.5;
  }

  private async performFactChecking(source: any): Promise<FactCheckResult[]> {
    // This is a simplified fact-checking implementation
    // In a production system, this would integrate with fact-checking APIs
    
    const content = source.content || '';
    const results: FactCheckResult[] = [];
    
    // Extract potential claims (sentences ending with factual statements)
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
    
    // Simple pattern matching for factual claims
    const factualPatterns = [
      /(\d+)%/g, // Percentages
      /\$[\d,]+/g, // Money amounts
      /\b\d{4}\b/g, // Years
      /according to|studies show|research indicates|data shows/gi
    ];

    for (const sentence of sentences.slice(0, 5)) { // Limit to first 5 sentences
      const hasFactualClaim = factualPatterns.some(pattern => pattern.test(sentence));
      
      if (hasFactualClaim) {
        // Create a basic fact-check result
        results.push({
          claim: sentence.trim().substring(0, 200),
          verification: 'unverified', // Would be determined by actual fact-checking
          confidence: 0.5,
          supportingSources: [],
          contradictingSources: [],
          consensusLevel: 0.5
        });
      }
    }

    return results;
  }

  private async performCrossReferenceVerification(
    results: VerificationResults,
    progressCallback?: (progress: any) => void
  ): Promise<void> {
    
    const verifiedSources = results.verifiedSources;
    if (verifiedSources.length < 2) return; // Need at least 2 sources to cross-reference

    // Group sources by domain to avoid over-weighting single domains
    const sourcesByDomain = new Map<string, any[]>();
    verifiedSources.forEach(source => {
      const domain = this.getDomainFromUrl(source.url);
      if (!sourcesByDomain.has(domain)) {
        sourcesByDomain.set(domain, []);
      }
      sourcesByDomain.get(domain)!.push(source);
    });

    // Perform cross-reference analysis
    let processedCount = 0;
    const totalComparisons = verifiedSources.length * (verifiedSources.length - 1) / 2;

    for (let i = 0; i < verifiedSources.length; i++) {
      for (let j = i + 1; j < verifiedSources.length; j++) {
        processedCount++;
        
        if (progressCallback && processedCount % 10 === 0) {
          progressCallback({
            percentage: 65 + (processedCount / totalComparisons) * 15,
            sourcesProcessed: processedCount,
            currentCheck: 'Cross-referencing sources...'
          });
        }

        const source1 = verifiedSources[i];
        const source2 = verifiedSources[j];

        // Calculate content similarity
        const similarity = this.calculateContentSimilarity(
          source1.content || '',
          source2.content || ''
        );

        // Store cross-reference relationship
        if (!source1.crossReferences) source1.crossReferences = [];
        if (!source2.crossReferences) source2.crossReferences = [];

        source1.crossReferences.push({
          sourceUrl: source2.url,
          similarity,
          relationship: similarity > 0.7 ? 'supporting' : similarity < 0.3 ? 'contradicting' : 'neutral'
        });
      }
    }
  }

  private calculateContentSimilarity(content1: string, content2: string): number {
    // Simple similarity calculation using Jaccard similarity
    const words1 = new Set(content1.toLowerCase().split(/\s+/).filter(w => w.length > 3));
    const words2 = new Set(content2.toLowerCase().split(/\s+/).filter(w => w.length > 3));

    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);

    return union.size > 0 ? intersection.size / union.size : 0;
  }

  private async detectContradictions(verifiedSources: any[]): Promise<any[]> {
    const contradictions: any[] = [];
    
    // Look for opposing viewpoints in source contents
    for (let i = 0; i < verifiedSources.length; i++) {
      for (let j = i + 1; j < verifiedSources.length; j++) {
        const source1 = verifiedSources[i];
        const source2 = verifiedSources[j];

        const contradiction = this.findContentContradictions(
          source1.content || '',
          source2.content || ''
        );

        if (contradiction.level > 0.5) {
          contradictions.push({
            source1: source1.url,
            source2: source2.url,
            contradictionLevel: contradiction.level,
            details: contradiction.details,
            affectedClaims: contradiction.claims
          });
        }
      }
    }

    return contradictions;
  }

  private findContentContradictions(content1: string, content2: string) {
    // Simple contradiction detection based on opposing keywords
    const opposingPairs = [
      ['increase', 'decrease'],
      ['rise', 'fall'],
      ['improve', 'worsen'],
      ['success', 'failure'],
      ['positive', 'negative'],
      ['beneficial', 'harmful'],
      ['support', 'oppose'],
      ['agree', 'disagree']
    ];

    let contradictionScore = 0;
    const details: string[] = [];
    const claims: string[] = [];

    const lowerContent1 = content1.toLowerCase();
    const lowerContent2 = content2.toLowerCase();

    opposingPairs.forEach(([word1, word2]) => {
      const has1in1 = lowerContent1.includes(word1);
      const has2in1 = lowerContent1.includes(word2);
      const has1in2 = lowerContent2.includes(word1);
      const has2in2 = lowerContent2.includes(word2);

      if ((has1in1 && has2in2) || (has2in1 && has1in2)) {
        contradictionScore += 0.1;
        details.push(`Opposing views: "${word1}" vs "${word2}"`);
      }
    });

    return {
      level: Math.min(contradictionScore, 1.0),
      details,
      claims
    };
  }

  private async buildConsensus(verifiedSources: any[]) {
    if (verifiedSources.length === 0) {
      return { consensusLevel: 0, majorityView: 'No sources available' };
    }

    // Simple consensus building based on source agreement
    const totalSources = verifiedSources.length;
    const agreementThreshold = this.config.consensusThreshold || 0.75;
    
    // Calculate average reliability
    const avgReliability = verifiedSources.reduce((sum, source) => {
      return sum + (source.reliability?.overallReliability || 0);
    }, 0) / totalSources;

    // Count sources that support common themes
    const consensusLevel = avgReliability; // Simplified consensus based on average reliability
    
    return {
      consensusLevel,
      majorityView: consensusLevel > agreementThreshold ? 'Strong consensus' : 'Mixed views',
      supportingSourceCount: Math.round(totalSources * consensusLevel),
      totalSources,
      reliabilityScore: avgReliability
    };
  }

  private getDomainFromUrl(url: string): string {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return 'unknown';
    }
  }

  // Public utility methods
  getReliabilityThreshold(): number {
    return this.config.minimumReliabilityScore;
  }

  updateReliabilityThreshold(threshold: number) {
    this.config.minimumReliabilityScore = Math.max(0, Math.min(1, threshold));
    console.log(`[SourceVerification] Reliability threshold updated to ${this.config.minimumReliabilityScore}`);
  }

  getCachedDomainScores(): Map<string, number> {
    return new Map(this.domainReliabilityCache);
  }

  clearCache() {
    this.domainReliabilityCache.clear();
    this.factCheckCache.clear();
    console.log('[SourceVerification] Caches cleared');
  }

  getVerificationStatistics() {
    return {
      cachedDomains: this.domainReliabilityCache.size,
      cachedFactChecks: this.factCheckCache.size,
      reliabilityThreshold: this.config.minimumReliabilityScore,
      factCheckingEnabled: this.config.enableFactChecking,
      crossReferenceEnabled: this.config.crossReferenceEnabled
    };
  }
}
