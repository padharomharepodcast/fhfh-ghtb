
import axios, { AxiosInstance } from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import robotsTxtParser from 'robots-txt-parser';

export interface CrawlerConfig {
  maxResultsPerSearch: number;
  enableDeepCrawling: boolean;
  respectRobotsTxt: boolean;
  rateLimitDelay: number;
  userAgent: string;
  timeout?: number;
  enableContentExtraction?: boolean;
  extractImages?: boolean;
  extractVideos?: boolean;
}

export interface SearchResult {
  url: string;
  title: string;
  description: string;
  content?: string;
  publishDate?: string;
  author?: string;
  domain: string;
  rank: number;
  extractedAt: number;
}

export interface CrawlResults {
  sources: SearchResult[];
  totalFound: number;
  searchQuery: string;
  searchEngine: string;
  crawledAt: number;
  errors?: any[];
}

export class GoogleSearchCrawler {
  private config: CrawlerConfig;
  private httpClient: AxiosInstance;
  private robotsCache: Map<string, boolean> = new Map();
  
  // SERP API services for production use
  private serpApis = {
    serpApi: process.env.SERP_API_KEY,
    scrapfly: process.env.SCRAPFLY_API_KEY,
    searchApi: process.env.SEARCH_API_KEY,
    googleCustomSearch: process.env.GOOGLE_API_KEY,
    googleCustomSearchEngineId: process.env.GOOGLE_SEARCH_ENGINE_ID
  };

  constructor(config: CrawlerConfig) {
    this.config = {
      timeout: 30000,
      enableContentExtraction: true,
      extractImages: false,
      extractVideos: false,
      ...config
    };

    this.httpClient = axios.create({
      timeout: this.config.timeout,
      headers: {
        'User-Agent': this.config.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      },
      validateStatus: (status) => status < 500, // Accept 4xx errors but not 5xx
    });

    // Add request/response interceptors for monitoring
    this.httpClient.interceptors.request.use(
      config => {
        console.log(`[Crawler] Requesting: ${config.url}`);
        return config;
      },
      error => Promise.reject(error)
    );

    this.httpClient.interceptors.response.use(
      response => {
        console.log(`[Crawler] Response ${response.status}: ${response.config.url}`);
        return response;
      },
      error => {
        console.error(`[Crawler] Error: ${error.message}`);
        return Promise.reject(error);
      }
    );
  }

  async searchAndExtract(query: string, options: any = {}): Promise<CrawlResults> {
    const crawlResults: CrawlResults = {
      sources: [],
      totalFound: 0,
      searchQuery: query,
      searchEngine: 'google',
      crawledAt: Date.now(),
      errors: []
    };

    try {
      // Try multiple search methods in order of preference
      const searchResults = await this.performMultiMethodSearch(query, options);
      
      if (searchResults.length === 0) {
        console.warn(`No search results found for query: ${query}`);
        return crawlResults;
      }

      // Extract detailed content from each result
      const extractionPromises = searchResults.map((result, index) => 
        this.extractDetailedContent(result, index).catch(error => {
          crawlResults.errors?.push({
            url: result.url,
            error: error.message,
            timestamp: Date.now()
          });
          return null;
        })
      );

      const extractedResults = await Promise.allSettled(extractionPromises);
      
      crawlResults.sources = extractedResults
        .filter(result => result.status === 'fulfilled' && result.value !== null)
        .map(result => (result as PromiseFulfilledResult<SearchResult>).value);

      crawlResults.totalFound = crawlResults.sources.length;

      console.log(`[Crawler] Successfully extracted ${crawlResults.totalFound} sources for: ${query}`);
      return crawlResults;

    } catch (error) {
      console.error(`[Crawler] Search failed for query: ${query}`, error);
      crawlResults.errors?.push({
        query,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: Date.now()
      });
      return crawlResults;
    }
  }

  private async performMultiMethodSearch(query: string, options: any): Promise<any[]> {
    let results: any[] = [];

    // Method 1: Try Google Custom Search API (most reliable and official)
    if (this.serpApis.googleCustomSearch && this.serpApis.googleCustomSearchEngineId) {
      try {
        results = await this.searchWithGoogleCustomSearch(query, options);
        if (results.length > 0) {
          console.log(`[Crawler] Google Custom Search returned ${results.length} results`);
          return results;
        }
      } catch (error) {
        console.warn('[Crawler] Google Custom Search failed, trying alternatives');
      }
    }

    // Method 2: Try SerpAPI if available
    if (this.serpApis.serpApi) {
      try {
        results = await this.searchWithSerpAPI(query, options);
        if (results.length > 0) {
          console.log(`[Crawler] SerpAPI returned ${results.length} results`);
          return results;
        }
      } catch (error) {
        console.warn('[Crawler] SerpAPI failed, trying alternatives');
      }
    }

    // Method 2: Try ScrapFly if available
    if (this.serpApis.scrapfly) {
      try {
        results = await this.searchWithScrapFly(query, options);
        if (results.length > 0) {
          console.log(`[Crawler] ScrapFly returned ${results.length} results`);
          return results;
        }
      } catch (error) {
        console.warn('[Crawler] ScrapFly failed, trying direct scraping');
      }
    }

    // Method 3: Direct Google search with rate limiting protection
    try {
      // Add delay to prevent rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
      
      results = await this.directGoogleSearch(query, options);
      console.log(`[Crawler] Direct search returned ${results.length} results`);
      return results;
    } catch (error) {
      console.error('[Crawler] All search methods failed');
      
      // Return empty results instead of throwing error
      console.log('[Crawler] Returning empty results due to search failures');
      return [];
    }
  }

  private async searchWithGoogleCustomSearch(query: string, options: any): Promise<any[]> {
    console.log('[Crawler] Using Google Custom Search API');
    
    const url = 'https://www.googleapis.com/customsearch/v1';
    const params = {
      key: this.serpApis.googleCustomSearch,
      cx: this.serpApis.googleCustomSearchEngineId,
      q: query,
      num: Math.min(options.maxResults || 10, 10), // Google Custom Search max is 10 per request
      start: options.startIndex || 1,
      safe: 'active',
      fields: 'items(title,link,snippet,pagemap)'
    };

    try {
      const response = await this.httpClient.get(url, { params });
      
      if (!response.data.items) {
        console.log('[Crawler] No results from Google Custom Search');
        return [];
      }

      const results = response.data.items.map((item: any, index: number) => ({
        url: item.link,
        title: item.title,
        description: item.snippet,
        snippet: item.snippet, // Ensure snippet is available
        domain: new URL(item.link).hostname,
        rank: index + 1,
        extractedAt: Date.now(),
        source: 'google_custom_search',
        // Add some basic content from snippet for immediate use
        content: item.snippet || 'No content available'
      }));

      console.log(`[Crawler] Google Custom Search found ${results.length} results`);
      return results;

    } catch (error: any) {
      console.error('[Crawler] Google Custom Search API error:', error.response?.data || error.message);
      throw new Error(`Google Custom Search failed: ${error.message}`);
    }
  }

  private async searchWithSerpAPI(query: string, options: any): Promise<any[]> {
    const url = 'https://serpapi.com/search';
    const params = {
      engine: 'google',
      q: query,
      api_key: this.serpApis.serpApi,
      num: options.maxResults || this.config.maxResultsPerSearch,
      hl: options.language || 'en',
      gl: options.country || 'us',
      safe: 'active'
    };

    const response = await this.httpClient.get(url, { params });
    
    if (response.data.organic_results) {
      return response.data.organic_results.map((result: any, index: number) => ({
        url: result.link,
        title: result.title,
        description: result.snippet || '',
        domain: this.extractDomain(result.link),
        rank: index + 1,
        publishDate: result.date,
        extractedAt: Date.now()
      }));
    }

    return [];
  }

  private async searchWithScrapFly(query: string, options: any): Promise<any[]> {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=${options.maxResults || 20}`;
    
    const response = await this.httpClient.post('https://api.scrapfly.io/scrape', {
      url: searchUrl,
      render_js: false,
      country: options.country || 'US',
      asp: true // Anti-scraping protection
    }, {
      headers: {
        'Authorization': `Bearer ${this.serpApis.scrapfly}`
      }
    });

    return this.parseGoogleSERP(response.data.result.content);
  }

  private async directGoogleSearch(query: string, options: any): Promise<any[]> {
    // Warning: This method may be blocked by Google
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=${options.maxResults || 20}`;
    
    // Add random delay to appear more human-like
    await this.randomDelay();
    
    const response = await this.httpClient.get(searchUrl);
    
    if (response.status !== 200) {
      throw new Error(`Google search returned status: ${response.status}`);
    }

    return this.parseGoogleSERP(response.data);
  }

  private parseGoogleSERP(html: string): any[] {
    const $ = cheerio.load(html);
    const results: any[] = [];

    // Multiple selectors for different Google layouts
    const selectors = [
      'div.g',
      'div[data-sokoban-container]',
      '.tF2Cxc',
      '.g .rc'
    ];

    let resultElements = $();
    for (const selector of selectors) {
      resultElements = $(selector);
      if (resultElements.length > 0) break;
    }

    resultElements.each((index, element) => {
      const $el = $(element);
      
      // Extract URL
      const linkEl = $el.find('a[href]').first();
      const url = linkEl.attr('href');
      
      if (!url || url.startsWith('/search') || url.includes('google.com')) {
        return; // Skip internal Google links
      }

      // Extract title
      const title = linkEl.find('h3').text() || 
                   $el.find('h3').text() || 
                   linkEl.text().trim();

      // Extract description
      const description = $el.find('[data-sncf]').text() ||
                         $el.find('.s').text() ||
                         $el.find('.st').text() ||
                         '';

      if (title && url) {
        results.push({
          url: this.normalizeUrl(url),
          title: title.trim(),
          description: description.trim(),
          domain: this.extractDomain(url),
          rank: index + 1,
          extractedAt: Date.now()
        });
      }
    });

    return results;
  }

  private async extractDetailedContent(result: any, index: number): Promise<SearchResult> {
    if (!this.config.enableContentExtraction) {
      return result;
    }

    try {
      // Check robots.txt if configured
      if (this.config.respectRobotsTxt) {
        const canCrawl = await this.checkRobotsTxt(result.url);
        if (!canCrawl) {
          console.log(`[Crawler] Robots.txt disallows crawling: ${result.url}`);
          return result;
        }
      }

      // Add delay between requests
      if (index > 0) {
        await this.delay(this.config.rateLimitDelay);
      }

      const response = await this.httpClient.get(result.url, {
        timeout: 15000,
        headers: {
          'Referer': 'https://www.google.com/'
        }
      });

      if (response.status !== 200) {
        console.warn(`[Crawler] Failed to fetch content from ${result.url}: ${response.status}`);
        return result;
      }

      const $ = cheerio.load(response.data);
      
      // Extract main content
      const content = this.extractMainContent($);
      
      // Extract metadata
      const publishDate = this.extractPublishDate($);
      const author = this.extractAuthor($);

      return {
        ...result,
        content: content.substring(0, 5000), // Limit content length
        publishDate,
        author
      };

    } catch (error) {
      console.warn(`[Crawler] Content extraction failed for ${result.url}:`, (error as Error).message);
      // Return result with snippet as content if full extraction fails
      return {
        ...result,
        content: result.description || result.snippet || 'Content extraction failed, using search snippet',
        publishDate: null,
        author: null
      };
    }
  }

  private extractMainContent($: cheerio.CheerioAPI): string {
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
      '.main-content'
    ];

    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        // Clean up content
        element.find('script, style, nav, header, footer, aside').remove();
        const text = element.text().trim();
        if (text.length > 200) {
          return text;
        }
      }
    }

    // Fallback to body content
    $('script, style, nav, header, footer, aside').remove();
    const bodyText = $('body').text().trim();
    
    // Clean up whitespace
    return bodyText.replace(/\s+/g, ' ').trim();
  }

  private extractPublishDate($: cheerio.CheerioAPI): string | undefined {
    const dateSelectors = [
      'meta[property="article:published_time"]',
      'meta[name="pubdate"]',
      'meta[name="date"]',
      'time[datetime]',
      '.publish-date',
      '.post-date',
      '.article-date'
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
            // If parsing fails, return the original string
            return date;
          }
        }
      }
    }

    return undefined;
  }

  private extractAuthor($: cheerio.CheerioAPI): string | undefined {
    const authorSelectors = [
      'meta[name="author"]',
      'meta[property="article:author"]',
      '.author',
      '.byline',
      '.post-author',
      '[rel="author"]'
    ];

    for (const selector of authorSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        const author = element.attr('content') || element.text();
        if (author && author.trim().length > 0) {
          return author.trim();
        }
      }
    }

    return undefined;
  }

  private async checkRobotsTxt(url: string): Promise<boolean> {
    try {
      const domain = this.extractDomain(url);
      
      // Check cache first
      if (this.robotsCache.has(domain)) {
        return this.robotsCache.get(domain)!;
      }

      const robotsUrl = `https://${domain}/robots.txt`;
      const response = await this.httpClient.get(robotsUrl, {
        timeout: 5000
      });

      const parser = robotsTxtParser(response.data);
      
      const isAllowed = parser.canFetchSync(this.config.userAgent, new URL(url).pathname);
      this.robotsCache.set(domain, isAllowed);
      
      return isAllowed;
    } catch (error) {
      // If robots.txt is not accessible, assume crawling is allowed
      return true;
    }
  }

  private extractDomain(url: string): string {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return 'unknown';
    }
  }

  private normalizeUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      return urlObj.href;
    } catch {
      return url;
    }
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async randomDelay(): Promise<void> {
    const delay = 1000 + Math.random() * 2000; // 1-3 seconds
    return this.delay(delay);
  }

  // Public method to test connectivity and configuration
  async testConnection(): Promise<boolean> {
    try {
      const testResults = await this.searchAndExtract('test query', { maxResults: 1 });
      return testResults.sources.length > 0;
    } catch (error) {
      console.error('[Crawler] Connection test failed:', error);
      return false;
    }
  }
}
