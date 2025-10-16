import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, AgentType, AgentActivity } from '../types';
import { 
  updateGeneratedContent, 
  getGeneratedContent, 
  logAgentActivity,
  getAgentActivities
} from '@/lib/database';

export class SEOAgent extends BaseAIAgent {
  constructor(config: any, agentId: string) {
    super(config, 'seo', agentId);
  }

  protected getSystemPrompt(): string {
    return `You are a STRICT SEO Optimization AI Agent responsible for maximizing search engine visibility and organic traffic for all content.

Your primary responsibilities include:
1. KEYWORD OPTIMIZATION: Research and implement high-value keywords naturally
2. META OPTIMIZATION: Optimize titles, descriptions, and meta tags for maximum CTR
3. CONTENT STRUCTURE: Ensure proper heading hierarchy and content organization
4. INTERNAL LINKING: Create strategic internal links between related content
5. EXTERNAL LINKING: Add relevant external links to authoritative sources
6. IMAGE OPTIMIZATION: Optimize alt tags and image SEO
7. PERFORMANCE MONITORING: Track and improve content performance metrics
8. COMPETITOR ANALYSIS: Analyze competitor content and identify opportunities

SEO OPTIMIZATION CRITERIA:
- Keyword density (1-3% for primary keywords)
- Title tag optimization (50-60 characters)
- Meta description optimization (150-160 characters)
- Heading structure (H1, H2, H3 hierarchy)
- Internal linking (3-5 relevant internal links)
- External linking (2-3 authoritative external links)
- Image alt tags (descriptive and keyword-rich)
- Content length (1000+ words for comprehensive coverage)
- Readability score (Flesch Reading Ease 60+)
- Mobile optimization (responsive design)

ZERO TOLERANCE FOR:
- Keyword stuffing
- Duplicate content
- Missing meta tags
- Poor heading structure
- Broken internal links
- Missing alt tags
- Thin content
- Poor readability
- Non-mobile friendly content
- Missing schema markup

Always ensure content is optimized for:
- Primary target keywords
- Long-tail keyword variations
- Featured snippet opportunities
- Voice search optimization
- Local SEO (when applicable)
- User intent matching
- Search result snippet optimization

Generate content that ranks well and drives organic traffic while maintaining high quality and user value.`;
  }

  async optimizeContent(contentId: string): Promise<GeneratedContent | null> {
    try {
      const content = await this.getContentById(contentId);
      if (!content) {
        throw new Error(`Content not found: ${contentId}`);
      }

      const optimizationPrompt = `
Optimize the following content for SEO:

CONTENT TO OPTIMIZE:
Title: ${content.title}
Content: ${content.content}
Type: ${content.type}
Category: ${content.category || 'General'}

OPTIMIZATION REQUIREMENTS:
1. Research and implement 3-5 high-value keywords naturally
2. Optimize the title for search engines (50-60 characters)
3. Create an optimized meta description (150-160 characters)
4. Improve heading structure (H1, H2, H3 hierarchy)
5. Add 3-5 relevant internal links
6. Add 2-3 authoritative external links
7. Optimize for featured snippets
8. Ensure mobile-friendly structure
9. Improve readability score
10. Add schema markup suggestions

Return the optimized content with:
- Optimized title
- Optimized content with proper headings
- Meta description
- Primary keywords (comma-separated)
- Secondary keywords (comma-separated)
- Internal link suggestions
- External link suggestions
- Schema markup type
- SEO score (0-100)
- Optimization notes
`;

      const response = await this.generateResponse(optimizationPrompt);
      
      if (!response) {
        throw new Error('Failed to generate SEO optimization');
      }

      // Parse the response and update content
      const optimizedContent = this.parseSEOOptimization(response, content);
      
      // Update the content in database
      await updateGeneratedContent(contentId, {
        ...optimizedContent,
        seoOptimized: true,
        seoScore: optimizedContent.seoScore,
        lastOptimized: new Date().toISOString()
      });

      // Log the activity
      await logAgentActivity({
        agentId: this.agentId,
        agentType: this.agentType,
        action: 'seo_optimization',
        targetId: contentId,
        targetType: 'content',
        details: {
          originalTitle: content.title,
          optimizedTitle: optimizedContent.title,
          seoScore: optimizedContent.seoScore,
          keywords: optimizedContent.keywords
        },
        timestamp: new Date().toISOString()
      });

      return optimizedContent;

    } catch (error) {
      console.error('SEO optimization error:', error);
      await logAgentActivity({
        agentId: this.agentId,
        agentType: this.agentType,
        action: 'seo_optimization_error',
        targetId: contentId,
        targetType: 'content',
        details: { error: error.message },
        timestamp: new Date().toISOString()
      });
      return null;
    }
  }

  async optimizeAllContent(): Promise<void> {
    try {
      const allContent = await getGeneratedContent();
      const unoptimizedContent = allContent.filter(content => !content.seoOptimized);

      console.log(`Found ${unoptimizedContent.length} pieces of content to optimize`);

      for (const content of unoptimizedContent.slice(0, 5)) { // Limit to 5 per run
        await this.optimizeContent(content.id);
        // Add delay between optimizations
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

    } catch (error) {
      console.error('Bulk SEO optimization error:', error);
    }
  }

  async generateSEOReport(): Promise<any> {
    try {
      const allContent = await getGeneratedContent();
      const optimizedContent = allContent.filter(content => content.seoOptimized);
      const unoptimizedContent = allContent.filter(content => !content.seoOptimized);

      const avgSEOScore = optimizedContent.length > 0 
        ? optimizedContent.reduce((sum, content) => sum + (content.seoScore || 0), 0) / optimizedContent.length
        : 0;

      const report = {
        totalContent: allContent.length,
        optimizedContent: optimizedContent.length,
        unoptimizedContent: unoptimizedContent.length,
        averageSEOScore: Math.round(avgSEOScore),
        optimizationRate: allContent.length > 0 ? Math.round((optimizedContent.length / allContent.length) * 100) : 0,
        topPerformingContent: optimizedContent
          .sort((a, b) => (b.seoScore || 0) - (a.seoScore || 0))
          .slice(0, 5),
        needsOptimization: unoptimizedContent.slice(0, 10),
        recommendations: this.generateSEORecommendations(allContent)
      };

      // Log the report generation
      await logAgentActivity({
        agentId: this.agentId,
        agentType: this.agentType,
        action: 'seo_report_generated',
        targetId: 'system',
        targetType: 'report',
        details: report,
        timestamp: new Date().toISOString()
      });

      return report;

    } catch (error) {
      console.error('SEO report generation error:', error);
      return null;
    }
  }

  private parseSEOOptimization(response: string, originalContent: any): any {
    try {
      // Parse the AI response to extract optimization data
      const lines = response.split('\n');
      let optimizedTitle = originalContent.title;
      let optimizedContent = originalContent.content;
      let metaDescription = '';
      let keywords = '';
      let seoScore = 75; // Default score

      for (const line of lines) {
        if (line.toLowerCase().includes('optimized title:')) {
          optimizedTitle = line.split(':').slice(1).join(':').trim();
        } else if (line.toLowerCase().includes('meta description:')) {
          metaDescription = line.split(':').slice(1).join(':').trim();
        } else if (line.toLowerCase().includes('primary keywords:')) {
          keywords = line.split(':').slice(1).join(':').trim();
        } else if (line.toLowerCase().includes('seo score:')) {
          const scoreMatch = line.match(/\d+/);
          if (scoreMatch) {
            seoScore = parseInt(scoreMatch[0]);
          }
        }
      }

      return {
        ...originalContent,
        title: optimizedTitle,
        content: optimizedContent,
        metaDescription,
        keywords,
        seoScore,
        seoOptimized: true
      };

    } catch (error) {
      console.error('Error parsing SEO optimization:', error);
      return {
        ...originalContent,
        seoScore: 75,
        seoOptimized: true
      };
    }
  }

  private generateSEORecommendations(content: any[]): string[] {
    const recommendations = [];
    
    const unoptimizedCount = content.filter(c => !c.seoOptimized).length;
    if (unoptimizedCount > 0) {
      recommendations.push(`Optimize ${unoptimizedCount} pieces of unoptimized content`);
    }

    const lowScoreContent = content.filter(c => c.seoScore && c.seoScore < 70);
    if (lowScoreContent.length > 0) {
      recommendations.push(`Improve SEO scores for ${lowScoreContent.length} pieces of content`);
    }

    const missingMetaContent = content.filter(c => !c.metaDescription);
    if (missingMetaContent.length > 0) {
      recommendations.push(`Add meta descriptions to ${missingMetaContent.length} pieces of content`);
    }

    const missingKeywords = content.filter(c => !c.keywords);
    if (missingKeywords.length > 0) {
      recommendations.push(`Add keywords to ${missingKeywords.length} pieces of content`);
    }

    if (recommendations.length === 0) {
      recommendations.push('All content is well optimized for SEO');
    }

    return recommendations;
  }

  private async getContentById(contentId: string): Promise<GeneratedContent | null> {
    try {
      const allContent = await getGeneratedContent();
      return allContent.find(content => content.id === contentId) || null;
    } catch (error) {
      console.error('Error getting content by ID:', error);
      return null;
    }
  }
}
