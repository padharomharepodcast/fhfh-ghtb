import { GeneratedContent } from './types';
import { getGeneratedContent } from '@/lib/database';

export interface QualityMetrics {
  uniqueness: number; // 0-100
  readability: number; // 0-100
  engagement: number; // 0-100
  relevance: number; // 0-100
  overallScore: number; // 0-100
}

export interface ContentSimilarity {
  contentId: string;
  similarity: number; // 0-100
  reason: string;
}

export class QualityControlSystem {
  private static instance: QualityControlSystem;
  private contentCache: Map<string, GeneratedContent> = new Map();
  private lastCacheUpdate: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  static getInstance(): QualityControlSystem {
    if (!QualityControlSystem.instance) {
      QualityControlSystem.instance = new QualityControlSystem();
    }
    return QualityControlSystem.instance;
  }

  async evaluateContentQuality(content: GeneratedContent): Promise<QualityMetrics> {
    try {
      // Check uniqueness against existing content
      const uniqueness = await this.checkUniqueness(content);
      
      // Evaluate readability
      const readability = this.evaluateReadability(content);
      
      // Evaluate engagement potential
      const engagement = this.evaluateEngagement(content);
      
      // Evaluate relevance
      const relevance = this.evaluateRelevance(content);
      
      // Calculate overall score
      const overallScore = Math.round((uniqueness + readability + engagement + relevance) / 4);
      
      return {
        uniqueness,
        readability,
        engagement,
        relevance,
        overallScore
      };
    } catch (error) {
      console.error('Error evaluating content quality:', error);
      return {
        uniqueness: 0,
        readability: 0,
        engagement: 0,
        relevance: 0,
        overallScore: 0
      };
    }
  }

  async checkUniqueness(content: GeneratedContent): Promise<number> {
    try {
      await this.updateContentCache();
      
      let maxSimilarity = 0;
      const similarities: ContentSimilarity[] = [];
      
      for (const [id, existingContent] of this.contentCache) {
        if (id === content.id) continue; // Skip self-comparison
        
        const similarity = this.calculateSimilarity(content, existingContent);
        if (similarity > maxSimilarity) {
          maxSimilarity = similarity;
        }
        
        if (similarity > 30) { // Only track significant similarities
          similarities.push({
            contentId: id,
            similarity,
            reason: this.getSimilarityReason(content, existingContent)
          });
        }
      }
      
      // Return uniqueness score (100 - max similarity)
      const uniquenessScore = Math.max(0, 100 - maxSimilarity);
      
      if (similarities.length > 0) {
        console.log(`Content ${content.id} has similarities:`, similarities);
      }
      
      return uniquenessScore;
    } catch (error) {
      console.error('Error checking uniqueness:', error);
      return 50; // Default moderate score on error
    }
  }

  private calculateSimilarity(content1: GeneratedContent, content2: GeneratedContent): number {
    // Compare titles
    const titleSimilarity = this.calculateTextSimilarity(content1.title || '', content2.title || '');
    
    // Compare content
    const contentSimilarity = this.calculateTextSimilarity(content1.content, content2.content);
    
    // Compare tags
    const tagsSimilarity = this.calculateTagsSimilarity(content1.tags || [], content2.tags || []);
    
    // Weighted average
    return Math.round((titleSimilarity * 0.4) + (contentSimilarity * 0.5) + (tagsSimilarity * 0.1));
  }

  private calculateTextSimilarity(text1: string, text2: string): number {
    if (!text1 || !text2) return 0;
    
    const words1 = this.tokenize(text1);
    const words2 = this.tokenize(text2);
    
    if (words1.length === 0 || words2.length === 0) return 0;
    
    const commonWords = words1.filter(word => words2.includes(word));
    const totalWords = new Set([...words1, ...words2]).size;
    
    return Math.round((commonWords.length / totalWords) * 100);
  }

  private calculateTagsSimilarity(tags1: string[], tags2: string[]): number {
    if (tags1.length === 0 || tags2.length === 0) return 0;
    
    const commonTags = tags1.filter(tag => tags2.includes(tag));
    const totalTags = new Set([...tags1, ...tags2]).size;
    
    return Math.round((commonTags.length / totalTags) * 100);
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2)
      .slice(0, 50); // Limit to first 50 words for performance
  }

  private getSimilarityReason(content1: GeneratedContent, content2: GeneratedContent): string {
    const reasons: string[] = [];
    
    if (content1.title && content2.title) {
      const titleSim = this.calculateTextSimilarity(content1.title, content2.title);
      if (titleSim > 50) {
        reasons.push(`Similar titles (${titleSim}%)`);
      }
    }
    
    const contentSim = this.calculateTextSimilarity(content1.content, content2.content);
    if (contentSim > 30) {
      reasons.push(`Similar content (${contentSim}%)`);
    }
    
    if (content1.tags && content2.tags) {
      const tagsSim = this.calculateTagsSimilarity(content1.tags, content2.tags);
      if (tagsSim > 50) {
        reasons.push(`Similar tags (${tagsSim}%)`);
      }
    }
    
    return reasons.join(', ') || 'General similarity';
  }

  private evaluateReadability(content: GeneratedContent): number {
    const text = `${content.title || ''} ${content.content}`;
    const words = text.split(/\s+/).length;
    const sentences = text.split(/[.!?]+/).length;
    const avgWordsPerSentence = words / sentences;
    
    // Simple readability score based on sentence length
    let score = 100;
    if (avgWordsPerSentence > 20) score -= 20;
    if (avgWordsPerSentence > 30) score -= 20;
    if (words < 50) score -= 30; // Too short
    if (words > 1000) score -= 10; // Too long
    
    return Math.max(0, Math.min(100, score));
  }

  private evaluateEngagement(content: GeneratedContent): number {
    let score = 50; // Base score
    
    // Check for engaging elements
    const text = content.content.toLowerCase();
    
    if (text.includes('?')) score += 10; // Questions
    if (text.includes('!')) score += 5; // Excitement
    if (text.includes('you')) score += 5; // Direct address
    if (text.includes('think') || text.includes('opinion')) score += 10; // Opinion seeking
    if (text.includes('share') || text.includes('experience')) score += 10; // Sharing prompts
    
    // Check title quality
    if (content.title) {
      if (content.title.length > 30 && content.title.length < 80) score += 10;
      if (content.title.includes('?')) score += 5;
    }
    
    return Math.min(100, score);
  }

  private evaluateRelevance(content: GeneratedContent): number {
    // For now, return a base score - can be enhanced with topic analysis
    const podcastKeywords = ['podcast', 'episode', 'show', 'host', 'guest', 'interview', 'discussion'];
    const text = content.content.toLowerCase();
    
    let score = 30; // Base score
    
    podcastKeywords.forEach(keyword => {
      if (text.includes(keyword)) score += 10;
    });
    
    return Math.min(100, score);
  }

  private async updateContentCache(): Promise<void> {
    const now = Date.now();
    if (now - this.lastCacheUpdate < this.CACHE_DURATION) {
      return; // Cache is still fresh
    }
    
    try {
      const allContent = await getGeneratedContent();
      this.contentCache.clear();
      
      allContent.forEach(content => {
        this.contentCache.set(content.id, content);
      });
      
      this.lastCacheUpdate = now;
      console.log(`Updated content cache with ${allContent.length} items`);
    } catch (error) {
      console.error('Error updating content cache:', error);
    }
  }

  async shouldApproveContent(content: GeneratedContent): Promise<{ approved: boolean; reason: string; metrics: QualityMetrics }> {
    const metrics = await this.evaluateContentQuality(content);
    
    // Quality thresholds
    const minUniqueness = 60;
    const minOverallScore = 70;
    
    const approved = metrics.uniqueness >= minUniqueness && metrics.overallScore >= minOverallScore;
    
    let reason = '';
    if (!approved) {
      const issues: string[] = [];
      if (metrics.uniqueness < minUniqueness) {
        issues.push(`Low uniqueness (${metrics.uniqueness}%)`);
      }
      if (metrics.overallScore < minOverallScore) {
        issues.push(`Low overall quality (${metrics.overallScore}%)`);
      }
      reason = `Content rejected: ${issues.join(', ')}`;
    } else {
      reason = `Content approved with quality score: ${metrics.overallScore}%`;
    }
    
    return { approved, reason, metrics };
  }

  async getQualityReport(): Promise<{
    totalContent: number;
    averageQuality: number;
    lowQualityCount: number;
    duplicateCount: number;
  }> {
    await this.updateContentCache();
    
    let totalQuality = 0;
    let lowQualityCount = 0;
    let duplicateCount = 0;
    
    for (const content of this.contentCache.values()) {
      const metrics = await this.evaluateContentQuality(content);
      totalQuality += metrics.overallScore;
      
      if (metrics.overallScore < 70) lowQualityCount++;
      if (metrics.uniqueness < 60) duplicateCount++;
    }
    
    return {
      totalContent: this.contentCache.size,
      averageQuality: this.contentCache.size > 0 ? Math.round(totalQuality / this.contentCache.size) : 0,
      lowQualityCount,
      duplicateCount
    };
  }
}
