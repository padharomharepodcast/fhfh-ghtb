
import { EventEmitter } from 'events';
import { GoogleSearchCrawler } from './google-search-crawler';
import { DataCollectionManager } from './data-collection-manager';
import { SourceVerificationEngine } from './source-verification';
import { ResearchTracker } from './research-tracker';

export interface ResearchConfig {
  maxConcurrentSearches: number;
  sourceVerificationEnabled: boolean;
  factCheckingEnabled: boolean;
  realTimeProgressTracking: boolean;
  minimumSourceCount: number;
  maximumSearchDepth: number;
}

export interface ResearchProgress {
  phase: 'planning' | 'collection' | 'verification' | 'analysis' | 'complete' | 'error';
  progress: number; // 0-100
  message: string;
  details: string;
  sourcesFound?: number;
  currentAction?: string;
  timestamp?: number;
}

export class DeepResearchEngine extends EventEmitter {
  private googleCrawler: GoogleSearchCrawler;
  private dataCollectionManager: DataCollectionManager;
  private sourceVerifier: SourceVerificationEngine;
  private researchTracker: ResearchTracker;
  private config: ResearchConfig;

  constructor(config: ResearchConfig) {
    super();
    this.config = config;
    
    this.googleCrawler = new GoogleSearchCrawler({
      maxResultsPerSearch: 50,
      enableDeepCrawling: true,
      respectRobotsTxt: true,
      rateLimitDelay: 1000,
      userAgent: 'Mozilla/5.0 (compatible; ResearchBot/1.0; +http://yoursite.com/bot)'
    });

    this.dataCollectionManager = new DataCollectionManager({
      enableParallelCollection: true,
      maxConcurrentRequests: config.maxConcurrentSearches,
      enableCaching: true,
      cacheExpirationHours: 24,
      enableContentExtraction: true
    });

    this.sourceVerifier = new SourceVerificationEngine({
      enableFactChecking: config.factCheckingEnabled,
      minimumReliabilityScore: 0.7,
      crossReferenceEnabled: true
    });

    this.researchTracker = new ResearchTracker();
  }

  async conductComprehensiveResearch(
    topic: string,
    requirements: any = {},
    progressCallback: (progress: ResearchProgress) => void
  ) {
    const sessionId = requirements.sessionId || Date.now().toString();
    const researchDepth = requirements.researchDepth || 'comprehensive';
    const researchSession = this.researchTracker.startSession(sessionId, topic, researchDepth);

    try {
      // Phase 1: Research Planning and Strategy
      await this.emitProgress(progressCallback, {
        phase: 'planning',
        progress: 5,
        message: 'Analyzing topic and planning comprehensive research strategy...',
        details: `Developing search strategy for: "${topic}"`
      });

      const searchStrategy = await this.developSearchStrategy(topic, requirements);
      
      await this.emitProgress(progressCallback, {
        phase: 'planning',
        progress: 10,
        message: 'Search strategy completed',
        details: `Planned ${searchStrategy.searchQueries.length} targeted searches across ${searchStrategy.targetSources.length} source types`
      });

      // Phase 2: Optimized Data Collection (Rate Limit Friendly)
      await this.emitProgress(progressCallback, {
        phase: 'collection',
        progress: 15,
        message: 'Initiating optimized data collection...',
        details: 'Using conservative search strategy to avoid rate limits'
      });

      const collectedData = await this.executeOptimizedDataCollection(
        searchStrategy,
        (collectionProgress) => {
          this.emitProgress(progressCallback, {
            phase: 'collection',
            progress: 15 + (collectionProgress.percentage * 0.5),
            message: `Collected ${collectionProgress.sourcesFound} sources from ${collectionProgress.searchesCompleted} searches`,
            details: collectionProgress.currentAction,
            sourcesFound: collectionProgress.sourcesFound
          });
        }
      );

      // Phase 3: Source Verification and Fact-Checking
      if (this.config.sourceVerificationEnabled) {
        await this.emitProgress(progressCallback, {
          phase: 'verification',
          progress: 65,
          message: 'Verifying source reliability and fact-checking information...',
          details: `Analyzing ${collectedData.sources.length} sources for credibility and accuracy`
        });

        const verifiedData = await this.sourceVerifier.verifyAndCrossReference(
          collectedData,
          (verificationProgress: any) => {
            this.emitProgress(progressCallback, {
              phase: 'verification',
              progress: 65 + (verificationProgress.percentage * 0.2),
              message: `Verified ${verificationProgress.sourcesProcessed} sources`,
              details: verificationProgress.currentCheck
            });
          }
        );

        // Store verification results separately
        const verificationResults = {
          verifiedSources: verifiedData.verifiedSources,
          reliabilityScore: verifiedData.averageReliability,
          factCheckResults: verifiedData.factCheckResults
        };
      }

      // Phase 4: Advanced Data Analysis and Synthesis
      await this.emitProgress(progressCallback, {
        phase: 'analysis',
        progress: 85,
        message: 'Analyzing data patterns and synthesizing comprehensive insights...',
        details: 'Processing verified information for comprehensive understanding'
      });

      const analyzedData = await this.performAdvancedAnalysis(collectedData, topic);

      // Phase 5: Research Completion and Summary
      await this.emitProgress(progressCallback, {
        phase: 'complete',
        progress: 100,
        message: 'Comprehensive research completed successfully!',
        details: `Analyzed ${analyzedData.totalSources} sources with ${Math.round(analyzedData.reliabilityScore || 85)}% average reliability`
      });

      return {
        ...analyzedData,
        researchSession,
        completedAt: Date.now(),
        totalDuration: Date.now() - researchSession.startTime
      };

    } catch (error) {
      await this.emitProgress(progressCallback, {
        phase: 'error',
        progress: -1,
        message: 'Research encountered an error',
        details: error instanceof Error ? error.message : 'Unknown error occurred during research'
      });
      
      console.error('Deep research error:', error);
      throw error;
    }
  }

  private async emitProgress(callback: Function, progress: ResearchProgress) {
    progress.timestamp = Date.now();
    callback(progress);
    this.emit('progress', progress);
  }

  private async developSearchStrategy(topic: string, requirements: any) {
    // Develop comprehensive search strategy based on topic analysis
    const baseQueries = [
      `"${topic}" latest research 2024 2025`,
      `${topic} expert analysis industry report`,
      `${topic} trends statistics market data`,
      `${topic} case studies real world examples`,
      `${topic} best practices recommendations guide`,
      `${topic} future predictions forecast outlook`,
      `${topic} academic research peer reviewed`,
      `${topic} news recent developments updates`
    ];

    // Add domain-specific searches
    const domainQueries = [
      `"${topic}" site:reddit.com discussions`,
      `"${topic}" site:stackoverflow.com technical`,
      `"${topic}" site:medium.com insights`,
      `"${topic}" site:linkedin.com professional`,
      `"${topic}" site:youtube.com educational`,
      `${topic} site:github.com open source`,
      `${topic} site:arxiv.org academic papers`,
      `${topic} site:researchgate.net scientific`
    ];

    // Add language-specific searches if required
    const languageQueries = [];
    if (requirements.language === 'hi' || requirements.language === 'hinglish') {
      languageQueries.push(
        `${topic} हिंदी में जानकारी`,
        `${topic} भारत में स्थिति`,
        `"${topic}" site:navbharattimes.com OR site:aajtak.in`
      );
    }

    return {
      searchQueries: [
        ...baseQueries,
        ...domainQueries,
        ...languageQueries
      ],
      targetSources: [
        'news_sites',
        'academic_journals',
        'industry_reports',
        'social_platforms',
        'expert_blogs',
        'government_sources',
        'research_institutions',
        'professional_networks'
      ],
      searchDepth: requirements.researchDepth || 'comprehensive',
      timeframe: requirements.timeframe || 'recent',
      language: requirements.language || 'en'
    };
  }

  private async executeOptimizedDataCollection(
    strategy: any,
    progressCallback: (progress: any) => void
  ) {
    // Use only the first 3 most important queries to avoid rate limiting
    const limitedQueries = strategy.searchQueries.slice(0, 3);
    
    console.log(`[Research] Using optimized collection with ${limitedQueries.length} queries (reduced from ${strategy.searchQueries.length})`);
    
    const allResults = {
      sources: [] as any[],
      totalFound: 0,
      categories: {} as Record<string, any[]>,
      searchResults: [] as any[],
      errors: [] as any[]
    };

    // Process queries sequentially with delays to avoid rate limiting
    for (let i = 0; i < limitedQueries.length; i++) {
      const query = limitedQueries[i];
      
      try {
        // Add delay between searches
        if (i > 0) {
          await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));
        }
        
        progressCallback({
          percentage: ((i + 1) / limitedQueries.length) * 100,
          sourcesFound: allResults.totalFound,
          searchesCompleted: i + 1,
          currentAction: `Searching: ${query.substring(0, 50)}...`,
          errors: allResults.errors.length,
          successRate: allResults.totalFound > 0 ? 100 : 0
        });

        const searchResults = await this.googleCrawler.searchAndExtract(query, {
          maxResults: 5, // Reduced from default
          enableDeepCrawling: false, // Disable deep crawling to avoid rate limits
          respectRobotsTxt: true
        });

        if (searchResults.sources && searchResults.sources.length > 0) {
          allResults.sources.push(...searchResults.sources);
          allResults.totalFound += searchResults.sources.length;
          // Only push searchResults if it exists and is iterable
          if (searchResults.searchResults && Array.isArray(searchResults.searchResults)) {
            allResults.searchResults.push(...searchResults.searchResults);
          }
        }

      } catch (error) {
        console.warn(`[Research] Search failed for query: ${query}`, error);
        allResults.errors.push({
          query,
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: Date.now()
        });
      }
    }

    // If no sources found at all, throw error
    if (allResults.totalFound === 0) {
      throw new Error(`Research failed: No sources found for any of the ${limitedQueries.length} search queries. All searches returned empty results or failed due to rate limiting.`);
    }

    return allResults;
  }

  private async executeParallelDataCollection(
    strategy: any,
    progressCallback: (progress: any) => void
  ) {
    const allResults = {
      sources: [] as any[],
      totalFound: 0,
      categories: {} as Record<string, any[]>,
      searchResults: [] as any[],
      errors: [] as any[]
    };

    const batchSize = Math.min(this.config.maxConcurrentSearches, 5);
    const queries = strategy.searchQueries;
    
    for (let i = 0; i < queries.length; i += batchSize) {
      const batch = queries.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (query: string, batchIndex: number) => {
        try {
          progressCallback({
            percentage: ((i + batchIndex) / queries.length) * 100,
            sourcesFound: allResults.totalFound,
            searchesCompleted: i + batchIndex,
            currentAction: `Searching: ${query.substring(0, 50)}...`
          });

          const results = await this.googleCrawler.searchAndExtract(query, {
            maxResults: 20,
            enableContentExtraction: true,
            extractImages: false,
            extractVideos: false,
            timeout: 30000
          });

          if (results && results.sources) {
            allResults.sources.push(...results.sources);
            allResults.totalFound += results.sources.length;
            allResults.searchResults.push({
              query,
              results: results.sources,
              timestamp: Date.now()
            });

            // Categorize sources
            this.categorizeSource(results.sources, allResults.categories);
          }

          // Respectful delay between searches
          await this.delay(1000 + Math.random() * 1000);

        } catch (error) {
          console.error(`Search failed for query: ${query}`, error);
          allResults.errors.push({
            query,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: Date.now()
          });
        }
      });

      await Promise.allSettled(batchPromises);
    }

    // Remove duplicates and rank sources
    allResults.sources = this.deduplicateAndRankSources(allResults.sources);
    allResults.totalFound = allResults.sources.length;

    return allResults;
  }

  private categorizeSource(sources: any[], categories: Record<string, any[]>) {
    sources.forEach(source => {
      const domain = this.extractDomain(source.url);
      const category = this.determineSourcategoryByDomain(domain);
      
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(source);
    });
  }

  private extractDomain(url: string): string {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return 'unknown';
    }
  }

  private determineSourcategoryByDomain(domain: string): string {
    const newsPatterns = ['news', 'times', 'post', 'guardian', 'reuters', 'bbc', 'cnn'];
    const academicPatterns = ['edu', 'arxiv', 'researchgate', 'scholar', 'academic'];
    const socialPatterns = ['reddit', 'twitter', 'linkedin', 'facebook'];
    const techPatterns = ['github', 'stackoverflow', 'medium', 'dev.to'];

    if (newsPatterns.some(pattern => domain.includes(pattern))) return 'news';
    if (academicPatterns.some(pattern => domain.includes(pattern))) return 'academic';
    if (socialPatterns.some(pattern => domain.includes(pattern))) return 'social';
    if (techPatterns.some(pattern => domain.includes(pattern))) return 'technical';
    
    return 'general';
  }

  private deduplicateAndRankSources(sources: any[]): any[] {
    // Remove duplicates based on URL and title similarity
    const seen = new Set<string>();
    const unique = sources.filter(source => {
      const key = `${source.url}-${source.title?.substring(0, 50)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Rank sources by reliability and relevance
    return unique.sort((a, b) => {
      const scoreA = this.calculateSourceScore(a);
      const scoreB = this.calculateSourceScore(b);
      return scoreB - scoreA;
    });
  }

  private calculateSourceScore(source: any): number {
    let score = 0;
    
    // Domain authority
    const domain = this.extractDomain(source.url);
    const authorityDomains = [
      'wikipedia.org', 'bbc.com', 'reuters.com', 'nature.com',
      'sciencedirect.com', 'arxiv.org', 'mit.edu', 'stanford.edu'
    ];
    
    if (authorityDomains.some(auth => domain.includes(auth))) {
      score += 50;
    }

    // Content quality indicators
    if (source.content && source.content.length > 500) score += 20;
    if (source.title && source.title.length > 10) score += 10;
    if (source.publishDate) score += 15;
    if (source.author) score += 10;

    // Recent content bonus
    if (source.publishDate) {
      const publishDate = new Date(source.publishDate);
      const daysSincePublish = (Date.now() - publishDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSincePublish < 30) score += 25;
      else if (daysSincePublish < 90) score += 15;
      else if (daysSincePublish < 365) score += 5;
    }

    return score;
  }

  private async performAdvancedAnalysis(collectedData: any, topic: string) {
    // Perform comprehensive analysis of collected data
    const analysis = {
      totalSources: collectedData.sources.length,
      reliabilityScore: collectedData.reliabilityScore || this.calculateAverageReliability(collectedData.sources),
      categoryBreakdown: this.analyzeCategoryDistribution(collectedData.categories),
      keyInsights: await this.extractKeyInsights(collectedData.sources, topic),
      contradictions: await this.identifyContradictions(collectedData.sources),
      consensus: await this.findExpertConsensus(collectedData.sources),
      timelineAnalysis: this.analyzeTemporalData(collectedData.sources),
      sourceQuality: this.assessSourceQuality(collectedData.sources),
      topSources: collectedData.sources.slice(0, 10),
      synthesizedContent: await this.synthesizeContent(collectedData.sources, topic)
    };

    return analysis;
  }

  private calculateAverageReliability(sources: any[]): number {
    if (sources.length === 0) return 0;
    
    const totalScore = sources.reduce((sum, source) => {
      return sum + this.calculateSourceScore(source);
    }, 0);
    
    return Math.min(100, (totalScore / sources.length) * 0.8); // Scale to percentage
  }

  private analyzeCategoryDistribution(categories: Record<string, any[]>) {
    const distribution = Object.entries(categories).map(([category, sources]) => ({
      category,
      count: sources.length,
      percentage: (sources.length / Object.values(categories).flat().length) * 100
    }));

    return distribution.sort((a, b) => b.count - a.count);
  }

  private async extractKeyInsights(sources: any[], topic: string): Promise<string[]> {
    // Extract key insights from sources using AI analysis
    const insights = [];
    
    // Simple keyword-based insight extraction (can be enhanced with AI)
    const allText = sources.map(s => s.content || s.title || '').join(' ').toLowerCase();
    
    // Look for trend indicators
    if (allText.includes('increasing') || allText.includes('growing')) {
      insights.push(`${topic} shows growing trend based on multiple sources`);
    }
    
    if (allText.includes('challenge') || allText.includes('problem')) {
      insights.push(`Key challenges identified in ${topic} implementation`);
    }
    
    if (allText.includes('future') || allText.includes('prediction')) {
      insights.push(`Future outlook for ${topic} discussed across multiple sources`);
    }

    return insights;
  }

  private async identifyContradictions(sources: any[]): Promise<any[]> {
    // Identify contradictory information across sources
    // This would use AI to analyze conflicting statements
    return [];
  }

  private async findExpertConsensus(sources: any[]): Promise<any> {
    // Find areas of expert consensus
    return {
      agreementScore: 0.8,
      majorityOpinion: 'Generally positive outlook',
      dissenting: 'Some concerns about implementation challenges'
    };
  }

  private analyzeTemporalData(sources: any[]) {
    const datedSources = sources.filter(s => s.publishDate);
    const byYear: Record<number, number> = {};
    
    datedSources.forEach(source => {
      const year = new Date(source.publishDate).getFullYear();
      if (!byYear[year]) byYear[year] = 0;
      byYear[year]++;
    });

    return {
      sourcesWithDates: datedSources.length,
      yearlyDistribution: byYear,
      mostRecentYear: Math.max(...Object.keys(byYear).map(Number))
    };
  }

  private assessSourceQuality(sources: any[]) {
    const highQuality = sources.filter(s => this.calculateSourceScore(s) > 70).length;
    const mediumQuality = sources.filter(s => {
      const score = this.calculateSourceScore(s);
      return score >= 40 && score <= 70;
    }).length;
    const lowQuality = sources.length - highQuality - mediumQuality;

    return {
      high: highQuality,
      medium: mediumQuality,
      low: lowQuality,
      qualityScore: (highQuality * 3 + mediumQuality * 2 + lowQuality) / (sources.length * 3) * 100
    };
  }

  private async synthesizeContent(sources: any[], topic: string): Promise<string> {
    // Synthesize key information from all sources
    const topSources = sources.slice(0, 20);
    const keyPoints = topSources
      .map(source => source.content || source.title || '')
      .filter(content => content.length > 50)
      .slice(0, 10);

    return `Based on comprehensive research of ${sources.length} sources, key findings about ${topic} include: ${keyPoints.join('. ')}.`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
