
import { EventEmitter } from 'events';
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import pLimit from 'p-limit';
import NodeCache from 'node-cache';

// Extend AxiosRequestConfig to include metadata
interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
  metadata?: {
    startTime: number;
  };
}

export interface DataCollectionConfig {
  enableParallelCollection: boolean;
  maxConcurrentRequests: number;
  enableCaching: boolean;
  cacheExpirationHours: number;
  enableContentExtraction: boolean;
  requestTimeout: number;
  retryAttempts: number;
  retryDelay: number;
}

export interface CollectedData {
  url: string;
  content: string;
  metadata: {
    title: string;
    author?: string;
    publishDate?: string;
    domain: string;
    contentType: string;
    wordCount: number;
    extractedAt: number;
  };
  quality: {
    score: number;
    reliability: number;
    relevance: number;
  };
}

export interface CollectionProgress {
  percentage: number;
  sourcesFound: number;
  searchesCompleted: number;
  currentAction: string;
  errors: number;
  successRate: number;
}

export class DataCollectionManager extends EventEmitter {
  private config: DataCollectionConfig;
  private httpClient: AxiosInstance;
  private cache: NodeCache;
  private concurrencyLimiter: any;
  private collectionStats = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    cacheHits: 0,
    averageResponseTime: 0
  };

  constructor(config: DataCollectionConfig) {
    super();
    
    this.config = {
      enableParallelCollection: true,
      maxConcurrentRequests: 5,
      enableCaching: true,
      cacheExpirationHours: 24,
      enableContentExtraction: true,
      requestTimeout: 30000,
      retryAttempts: 3,
      retryDelay: 1000,
      ...config
    };

    // Initialize cache
    this.cache = new NodeCache({ stdTTL: 3600 }); // 1 hour TTL

    // Initialize HTTP client
    this.httpClient = axios.create({
      timeout: this.config.requestTimeout,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DataCollectionBot/1.0; Research Purpose)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive'
      },
      validateStatus: (status) => status < 500
    });

    // Configure cache if enabled
    if (this.config.enableCaching) {
      this.cache = new NodeCache({
        stdTTL: this.config.cacheExpirationHours * 3600,
        checkperiod: 600, // Check for expired keys every 10 minutes
        useClones: false
      });
    }

    // Initialize concurrency limiter
    this.concurrencyLimiter = pLimit(this.config.maxConcurrentRequests);

    // Add request/response interceptors
    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.httpClient.interceptors.request.use(
      (config) => {
        this.collectionStats.totalRequests++;
        (config as any).metadata = { startTime: Date.now() };
        return config;
      },
      error => Promise.reject(error)
    );

    this.httpClient.interceptors.response.use(
      response => {
        const config = response.config as ExtendedAxiosRequestConfig;
        const duration = Date.now() - (config.metadata?.startTime || Date.now());
        this.updateAverageResponseTime(duration);
        this.collectionStats.successfulRequests++;
        return response;
      },
      error => {
        this.collectionStats.failedRequests++;
        return Promise.reject(error);
      }
    );
  }

  async collectFromSources(
    sources: Array<{ url: string; type: string; priority: number }>,
    progressCallback?: (progress: CollectionProgress) => void
  ): Promise<CollectedData[]> {
    
    console.log(`[DataCollection] Starting collection from ${sources.length} sources`);
    
    const results: CollectedData[] = [];
    const errors: Array<{ url: string; error: string }> = [];
    
    // Sort sources by priority
    const sortedSources = sources.sort((a, b) => b.priority - a.priority);
    
    if (this.config.enableParallelCollection) {
      // Parallel collection with concurrency limit
      const collectionPromises = sortedSources.map((source, index) => 
        this.concurrencyLimiter(() => this.collectFromSingleSource(
          source,
          index,
          sortedSources.length,
          progressCallback
        ))
      );

      const settledResults = await Promise.allSettled(collectionPromises);
      
      settledResults.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value) {
          results.push(result.value);
        } else if (result.status === 'rejected') {
          errors.push({
            url: sortedSources[index].url,
            error: result.reason?.message || 'Unknown error'
          });
        }
      });
    } else {
      // Sequential collection
      for (let i = 0; i < sortedSources.length; i++) {
        try {
          const result = await this.collectFromSingleSource(
            sortedSources[i],
            i,
            sortedSources.length,
            progressCallback
          );
          
          if (result) {
            results.push(result);
          }
        } catch (error) {
          errors.push({
            url: sortedSources[i].url,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
        
        // Brief delay between sequential requests
        if (i < sortedSources.length - 1) {
          await this.delay(500);
        }
      }
    }

    // Report final progress
    if (progressCallback) {
      progressCallback({
        percentage: 100,
        sourcesFound: results.length,
        searchesCompleted: sortedSources.length,
        currentAction: `Collection complete. ${results.length} sources collected successfully.`,
        errors: errors.length,
        successRate: (results.length / sortedSources.length) * 100
      });
    }

    console.log(`[DataCollection] Completed. ${results.length} successful, ${errors.length} failed`);
    
    // Emit completion event
    this.emit('collectionComplete', {
      totalSources: sortedSources.length,
      successfulSources: results.length,
      failedSources: errors.length,
      errors
    });

    return results;
  }

  private async collectFromSingleSource(
    source: { url: string; type: string; priority: number },
    index: number,
    total: number,
    progressCallback?: (progress: CollectionProgress) => void
  ): Promise<CollectedData | null> {
    
    const { url, type } = source;
    
    // Update progress
    if (progressCallback) {
      progressCallback({
        percentage: (index / total) * 100,
        sourcesFound: index,
        searchesCompleted: index,
        currentAction: `Collecting from: ${this.getDomainFromUrl(url)}`,
        errors: this.collectionStats.failedRequests,
        successRate: this.getSuccessRate()
      });
    }

    try {
      // Check cache first
      const cacheKey = `data_${this.generateCacheKey(url)}`;
      
      if (this.config.enableCaching && this.cache) {
        const cachedData = this.cache.get<CollectedData>(cacheKey);
        if (cachedData) {
          this.collectionStats.cacheHits++;
          console.log(`[DataCollection] Cache hit for ${url}`);
          return cachedData;
        }
      }

      // Fetch data with retry logic
      const response = await this.fetchWithRetry(url);
      
      if (!response || response.status !== 200) {
        console.warn(`[DataCollection] Failed to fetch ${url}: ${response?.status}`);
        return null;
      }

      // Extract content and metadata
      const collectedData = await this.extractContentAndMetadata(url, response.data, type);
      
      // Cache the result
      if (this.config.enableCaching && this.cache && collectedData) {
        this.cache.set(cacheKey, collectedData);
      }

      return collectedData;

    } catch (error) {
      console.error(`[DataCollection] Error collecting from ${url}:`, error);
      return null;
    }
  }

  private async fetchWithRetry(url: string, attempt: number = 1): Promise<any> {
    try {
      const response = await this.httpClient.get(url);
      return response;
    } catch (error) {
      if (attempt < this.config.retryAttempts) {
        console.log(`[DataCollection] Retry ${attempt} for ${url}`);
        await this.delay(this.config.retryDelay * attempt);
        return this.fetchWithRetry(url, attempt + 1);
      }
      throw error;
    }
  }

  private async extractContentAndMetadata(
    url: string,
    html: string,
    sourceType: string
  ): Promise<CollectedData | null> {
    
    if (!this.config.enableContentExtraction) {
      return {
        url,
        content: html.substring(0, 1000), // Basic truncation
        metadata: {
          title: 'Content extraction disabled',
          domain: this.getDomainFromUrl(url),
          contentType: sourceType,
          wordCount: 0,
          extractedAt: Date.now()
        },
        quality: {
          score: 0.5,
          reliability: 0.5,
          relevance: 0.5
        }
      };
    }

    try {
      const cheerio = require('cheerio');
      const $ = cheerio.load(html);

      // Extract title
      const title = $('title').text().trim() || 
                   $('h1').first().text().trim() || 
                   'No title found';

      // Extract main content
      const content = this.extractMainContent($);
      
      // Extract metadata
      const author = this.extractAuthor($);
      const publishDate = this.extractPublishDate($);
      
      // Calculate quality metrics
      const quality = this.calculateQualityMetrics(content, title, url, sourceType);
      
      return {
        url,
        content: content.substring(0, 10000), // Limit content length
        metadata: {
          title: title.substring(0, 200), // Limit title length
          author,
          publishDate,
          domain: this.getDomainFromUrl(url),
          contentType: sourceType,
          wordCount: content.split(/\s+/).length,
          extractedAt: Date.now()
        },
        quality
      };

    } catch (error) {
      console.error(`[DataCollection] Content extraction failed for ${url}:`, error);
      return null;
    }
  }

  private extractMainContent($: any): string {
    // Try different content selectors in order of preference
    const contentSelectors = [
      'article',
      '[role="main"]',
      'main',
      '.content',
      '.post-content',
      '.entry-content',
      '.article-content',
      '#content',
      '.main-content',
      '.story-body',
      '.article-body'
    ];

    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        // Clean up content
        element.find('script, style, nav, header, footer, aside, .ad, .advertisement').remove();
        const text = element.text().trim();
        if (text.length > 500) { // Minimum content length
          return text;
        }
      }
    }

    // Fallback to body content
    $('script, style, nav, header, footer, aside, .ad, .advertisement').remove();
    const bodyText = $('body').text().trim();
    
    // Clean up whitespace
    return bodyText.replace(/\s+/g, ' ').trim();
  }

  private extractAuthor($: any): string | undefined {
    const authorSelectors = [
      'meta[name="author"]',
      'meta[property="article:author"]',
      '.author',
      '.byline',
      '.post-author',
      '[rel="author"]',
      '.article-author',
      '.writer'
    ];

    for (const selector of authorSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        const author = element.attr('content') || element.text();
        if (author && author.trim().length > 0) {
          return author.trim().substring(0, 100);
        }
      }
    }

    return undefined;
  }

  private extractPublishDate($: any): string | undefined {
    const dateSelectors = [
      'meta[property="article:published_time"]',
      'meta[name="pubdate"]',
      'meta[name="date"]',
      'time[datetime]',
      '.publish-date',
      '.post-date',
      '.article-date',
      '.date'
    ];

    for (const selector of dateSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        const date = element.attr('content') || 
                    element.attr('datetime') || 
                    element.text();
        if (date) {
          try {
            return new Date(date).toISOString();
          } catch {
            // Return original string if parsing fails
            return date.substring(0, 50);
          }
        }
      }
    }

    return undefined;
  }

  private calculateQualityMetrics(
    content: string,
    title: string,
    url: string,
    sourceType: string
  ) {
    let score = 0;
    let reliability = 0;
    let relevance = 0;

    // Content quality scoring
    const wordCount = content.split(/\s+/).length;
    if (wordCount > 500) score += 0.3;
    if (wordCount > 1000) score += 0.2;
    if (title.length > 10) score += 0.1;

    // Domain reliability scoring
    const domain = this.getDomainFromUrl(url);
    const reliableDomains = [
      'wikipedia.org', 'bbc.com', 'reuters.com', 'nature.com',
      'sciencedirect.com', 'arxiv.org', 'mit.edu', 'stanford.edu',
      'harvard.edu', 'nytimes.com', 'theguardian.com', 'cnn.com'
    ];

    if (reliableDomains.some(reliable => domain.includes(reliable))) {
      reliability = 0.9;
    } else if (domain.includes('.edu') || domain.includes('.gov')) {
      reliability = 0.8;
    } else if (domain.includes('.org')) {
      reliability = 0.7;
    } else {
      reliability = 0.6;
    }

    // Source type relevance
    const typeScores: Record<string, number> = {
      'news': 0.8,
      'academic': 0.9,
      'social': 0.6,
      'technical': 0.7,
      'general': 0.5
    };

    relevance = typeScores[sourceType] || 0.5;

    return {
      score: Math.min(score, 1.0),
      reliability: Math.min(reliability, 1.0),
      relevance: Math.min(relevance, 1.0)
    };
  }

  private getDomainFromUrl(url: string): string {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return 'unknown';
    }
  }

  private generateCacheKey(url: string): string {
    // Simple hash function for cache keys
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
      const char = url.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  private updateAverageResponseTime(duration: number) {
    const total = this.collectionStats.totalRequests;
    const currentAvg = this.collectionStats.averageResponseTime;
    this.collectionStats.averageResponseTime = ((currentAvg * (total - 1)) + duration) / total;
  }

  private getSuccessRate(): number {
    const total = this.collectionStats.totalRequests;
    return total > 0 ? (this.collectionStats.successfulRequests / total) * 100 : 0;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Public methods for monitoring and management
  getCollectionStatistics() {
    return {
      ...this.collectionStats,
      cacheSize: this.cache?.getStats?.().keys || 0,
      cacheHitRate: this.collectionStats.totalRequests > 0 
        ? (this.collectionStats.cacheHits / this.collectionStats.totalRequests) * 100 
        : 0
    };
  }

  clearCache() {
    if (this.cache) {
      this.cache.flushAll();
      console.log('[DataCollection] Cache cleared');
    }
  }

  updateConfig(newConfig: Partial<DataCollectionConfig>) {
    this.config = { ...this.config, ...newConfig };
    
    // Update concurrency limiter if needed
    if (newConfig.maxConcurrentRequests) {
      this.concurrencyLimiter = pLimit(newConfig.maxConcurrentRequests);
    }

    console.log('[DataCollection] Configuration updated:', newConfig);
  }

  async healthCheck(): Promise<boolean> {
    try {
      // Test with a reliable URL
      const testUrl = 'https://httpbin.org/status/200';
      const response = await this.httpClient.get(testUrl, { timeout: 5000 });
      return response.status === 200;
    } catch {
      return false;
    }
  }
}
