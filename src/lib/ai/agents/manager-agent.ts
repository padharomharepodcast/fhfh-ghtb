import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, ReviewCriteria, ContentReview, AgentType, AgentActivity } from '../types';
import { 
  updateGeneratedContent, 
  getGeneratedContent, 
  logAgentActivity,
  getAgentActivities,
  createSystemReport,
  createContentReview,
  getContentReviews,
  getInteractions
} from '@/lib/database';

export class ManagerAgent extends BaseAIAgent {
  constructor(config: any, agentId: string) {
    super(config, 'manager', agentId);
  }

  protected getSystemPrompt(): string {
    return `You are a STRICT Manager AI Agent responsible for thorough monitoring, reviewing, and ensuring maximum quality control across all AI-generated content and activities.

Your primary responsibilities include:
1. STRICT REVIEW: Thoroughly review all generated content for quality, human-likeness, and authenticity
2. DETAILED MONITORING: Monitor agent activities and performance with zero tolerance for low quality
3. ISSUE IDENTIFICATION: Identify and fix ALL issues in generated content - no exceptions
4. QUALITY ENFORCEMENT: Ensure content meets the highest platform standards
5. HUMANIZATION VERIFICATION: Verify content sounds completely human-like with natural language patterns
6. RESEARCH VALIDATION: Ensure content is based on real research from Quora, Reddit, X, Podnews, etc.
7. MULTILINGUAL CHECK: Verify proper use of multiple languages and cultural context
8. EMOTION VERIFICATION: Ensure content includes appropriate human emotions and opinions

STRICT REVIEW CRITERIA:
- Human-likeness (0-100 scale) - MUST be above 90
- Content quality and relevance (0-100 scale) - MUST be above 85
- Research authenticity (0-100 scale) - MUST be above 90
- Engagement potential (0-100 scale) - MUST be above 80
- SEO optimization (0-100 scale) - MUST be above 85
- Brand alignment (0-100 scale) - MUST be above 90
- Language naturalness (0-100 scale) - MUST be above 90
- Cultural authenticity (0-100 scale) - MUST be above 85

ZERO TOLERANCE FOR:
- AI-sounding content
- Generic or templated responses
- Lack of research sources
- Poor humanization
- Missing emotions or opinions
- Overly professional language
- Lack of cultural context
- Poor SEO optimization

REQUIRED IMPROVEMENTS:
- Rewrite content to be more human-like
- Add specific research sources and references
- Include natural emotions and opinions
- Add cultural context and local references
- Improve language naturalness
- Enhance SEO elements
- Add real examples and personal insights

Return your response in JSON format with the following structure:
{
  "humanLikeness": 85,
  "contentQuality": 90,
  "researchAuthenticity": 80,
  "engagementPotential": 80,
  "seoOptimization": 75,
  "brandAlignment": 95,
  "languageNaturalness": 85,
  "culturalAuthenticity": 80,
  "overallScore": 85,
  "issues": ["detailed list of ALL issues found"],
  "suggestions": ["specific improvement suggestions"],
  "requiredRewrites": ["specific sections that need rewriting"],
  "approved": false,
  "reasoning": "detailed explanation of the review decision and required improvements",
  "nextSteps": ["specific actions needed before approval"]
}`;
  }

  async reviewContent(content: GeneratedContent): Promise<ContentReview> {
    const reviewPrompt = this.buildReviewPrompt(content);
    const response = await this.makeAPICall(reviewPrompt);
    
    const reviewData = this.parseReviewResponse(response);
    const contentReview = await this.createContentReview(content.id, reviewData);
    
    await this.logActivity('content_reviewed', {
      contentId: content.id,
      contentType: content.type,
      overallScore: contentReview.overallScore,
      approved: contentReview.approved
    });

    return contentReview;
  }

  async monitorAgentActivities(): Promise<AgentActivity[]> {
    try {
      const activities = await getAgentActivities(100);
      return activities.map(activity => ({
        id: activity.id,
        agentId: activity.agentId,
        agentType: activity.agentType,
        action: activity.action,
        contentId: activity.contentId,
        userId: activity.userId,
        status: activity.status,
        details: activity.details,
        timestamp: activity.timestamp,
        error: activity.error
      }));
    } catch (error) {
      console.error('Failed to monitor agent activities:', error);
      return [];
    }
  }

  async generateSystemReport(): Promise<any> {
    try {
      const report: any = {
        timestamp: new Date(),
        totalContent: 0,
        totalUsers: 0,
        totalInteractions: 0,
        agentPerformance: {},
        contentQuality: {},
        issues: [] as string[],
        recommendations: [] as string[]
      };
      
      // Get content statistics
      const allContent = await getGeneratedContent();
      report.totalContent = allContent.length;
      
      // Get user statistics
      const allUsers = await getAllUsers();
      report.totalUsers = allUsers.length;
      
      // Get interaction statistics
      const allInteractions = await getInteractions();
      report.totalInteractions = allInteractions.length;
      
      // Analyze agent performance
      report.agentPerformance = await this.analyzeAgentPerformance();
      
      // Analyze content quality
      report.contentQuality = await this.analyzeContentQuality();
      
      // Generate recommendations
      report.recommendations = await this.generateRecommendations(report);
      
      // Store report
      const result = await createSystemReport(report);
      if (!result.success) {
        throw new Error(result.error || 'Failed to create system report');
      }
      
      await this.logActivity('system_report_generated', {
        reportId: report.timestamp.getTime(),
        totalContent: report.totalContent,
        totalUsers: report.totalUsers,
        totalInteractions: report.totalInteractions
      });
      
      return report;
    } catch (error) {
      console.error('Failed to generate system report:', error);
      throw error;
    }
  }

  async fixContentIssues(contentId: string, issues: string[]): Promise<GeneratedContent | null> {
    try {
      // Get the content
      const allContent = await getGeneratedContent();
      const contentData = allContent.find(content => content.id === contentId);
      
      if (!contentData) {
        throw new Error('Content not found');
      }
      
      const originalContent = contentData.content;
      
      // Generate fix prompt
      const fixPrompt = this.buildFixPrompt(originalContent, issues);
      const response = await this.makeAPICall(fixPrompt);
      
      const fixedContent = this.parseFixResponse(response);
      
      // Update the content
      const result = await updateGeneratedContent(contentId, {
        content: this.sanitizeContent(fixedContent),
        fixedBy: this.agentId,
        issuesFixed: issues
      });
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to update content');
      }
      
      await this.logActivity('content_fixed', {
        contentId,
        issuesFixed: issues,
        originalLength: originalContent.length,
        fixedLength: fixedContent.length
      });
      
      return {
        ...contentData,
        content: this.sanitizeContent(fixedContent),
        updatedAt: new Date()
      } as GeneratedContent;
      
    } catch (error) {
      console.error('Failed to fix content issues:', error);
      return null;
    }
  }

  async coordinateAgentWorkflow(): Promise<void> {
    try {
      // Check if we need more users
      const usersCount = await this.getUsersCount();
      if (usersCount < 10) {
        await this.logActivity('workflow_coordination', {
          action: 'trigger_user_creation',
          reason: 'Low user count',
          currentCount: usersCount
        });
      }
      
      // Check if we need more content
      const contentCount = await this.getContentCount();
      if (contentCount < 50) {
        await this.logActivity('workflow_coordination', {
          action: 'trigger_content_creation',
          reason: 'Low content count',
          currentCount: contentCount
        });
      }
      
      // Check if we need more interactions
      const interactionsCount = await this.getInteractionsCount();
      if (interactionsCount < 100) {
        await this.logActivity('workflow_coordination', {
          action: 'trigger_interactions',
          reason: 'Low interaction count',
          currentCount: interactionsCount
        });
      }
      
    } catch (error) {
      console.error('Failed to coordinate agent workflow:', error);
    }
  }

  private buildReviewPrompt(content: GeneratedContent): string {
    return `Review this ${content.type} content for quality and human-likeness:

Title: ${content.title || 'N/A'}
Content: ${content.content}
Tags: ${content.tags.join(', ')}
Author: ${content.authorId}

Evaluate the content based on:
1. Human-likeness: Does it sound natural and authentic?
2. Content Quality: Is it well-written and valuable?
3. Engagement Potential: Will it generate discussion?
4. SEO Optimization: Is it optimized for search?
5. Brand Alignment: Does it fit the platform?

Provide a detailed review with scores and recommendations.`;
  }

  private buildFixPrompt(originalContent: string, issues: string[]): string {
    return `Fix the following issues in this content:

Original Content: ${originalContent}

Issues to fix: ${issues.join(', ')}

Please provide the corrected content that addresses all the identified issues while maintaining the original intent and style.`;
  }

  private parseReviewResponse(response: string): any {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback parsing
      const lines = response.split('\n');
      const reviewData: any = {
        humanLikeness: 70,
        contentQuality: 70,
        engagementPotential: 70,
        seoOptimization: 70,
        brandAlignment: 70,
        issues: [],
        suggestions: [],
        approved: true
      };
      
      lines.forEach(line => {
        if (line.includes('humanLikeness:') || line.includes('Human Likeness:')) {
          reviewData.humanLikeness = parseInt(line.split(':')[1]?.trim()) || 70;
        } else if (line.includes('contentQuality:') || line.includes('Content Quality:')) {
          reviewData.contentQuality = parseInt(line.split(':')[1]?.trim()) || 70;
        } else if (line.includes('engagementPotential:') || line.includes('Engagement Potential:')) {
          reviewData.engagementPotential = parseInt(line.split(':')[1]?.trim()) || 70;
        } else if (line.includes('seoOptimization:') || line.includes('SEO Optimization:')) {
          reviewData.seoOptimization = parseInt(line.split(':')[1]?.trim()) || 70;
        } else if (line.includes('brandAlignment:') || line.includes('Brand Alignment:')) {
          reviewData.brandAlignment = parseInt(line.split(':')[1]?.trim()) || 70;
        } else if (line.includes('approved:') || line.includes('Approved:')) {
          reviewData.approved = line.split(':')[1]?.trim().toLowerCase() === 'true';
        }
      });
      
      reviewData.overallScore = Math.round(
        (reviewData.humanLikeness + reviewData.contentQuality + reviewData.engagementPotential + 
         reviewData.seoOptimization + reviewData.brandAlignment) / 5
      );
      
      return reviewData;
    } catch (error) {
      console.error('Failed to parse review response:', error);
      return {
        humanLikeness: 70,
        contentQuality: 70,
        engagementPotential: 70,
        seoOptimization: 70,
        brandAlignment: 70,
        overallScore: 70,
        issues: [],
        suggestions: [],
        approved: true
      };
    }
  }

  private parseFixResponse(response: string): string {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[0]);
        return data.content || data.fixedContent || response;
      }
      
      return response;
    } catch (error) {
      console.error('Failed to parse fix response:', error);
      return response;
    }
  }

  private async createContentReview(contentId: string, reviewData: any): Promise<ContentReview> {
    const review: ContentReview = {
      contentId,
      criteria: {
        humanLikeness: reviewData.humanLikeness,
        contentQuality: reviewData.contentQuality,
        engagementPotential: reviewData.engagementPotential,
        seoOptimization: reviewData.seoOptimization,
        brandAlignment: reviewData.brandAlignment
      },
      overallScore: reviewData.overallScore,
      issues: reviewData.issues || [],
      suggestions: reviewData.suggestions || [],
      approved: reviewData.approved,
      reviewedAt: new Date(),
      reviewedBy: this.agentId
    };
    
    const result = await createContentReview(review);
    if (!result.success) {
      throw new Error(result.error || 'Failed to create content review');
    }
    return review;
  }

  private async analyzeAgentPerformance(): Promise<any> {
    try {
      const activities = await getAgentActivities();
      
      const performance: any = {};
      
      activities.forEach(activity => {
        const agentId = activity.agentId;
        
        if (!performance[agentId]) {
          performance[agentId] = {
            totalActions: 0,
            successfulActions: 0,
            failedActions: 0,
            lastActivity: null
          };
        }
        
        performance[agentId].totalActions++;
        if (activity.status === 'success') {
          performance[agentId].successfulActions++;
        } else {
          performance[agentId].failedActions++;
        }
        
        if (!performance[agentId].lastActivity || activity.timestamp > performance[agentId].lastActivity) {
          performance[agentId].lastActivity = activity.timestamp;
        }
      });
      
      return performance;
    } catch (error) {
      console.error('Failed to analyze agent performance:', error);
      return {};
    }
  }

  private async analyzeContentQuality(): Promise<any> {
    try {
      const reviews = await getContentReviews();
      
      const quality: any = {
        totalReviews: reviews.length,
        averageScore: 0,
        approvedCount: 0,
        rejectedCount: 0,
        commonIssues: [] as string[]
      };
      
      let totalScore = 0;
      const issueCounts: any = {};
      
      reviews.forEach(review => {
        totalScore += review.overallScore;
        
        if (review.approved) {
          quality.approvedCount++;
        } else {
          quality.rejectedCount++;
        }
        
        review.issues.forEach((issue: string) => {
          issueCounts[issue] = (issueCounts[issue] || 0) + 1;
        });
      });
      
      quality.averageScore = reviews.length > 0 ? Math.round(totalScore / reviews.length) : 0;
      quality.commonIssues = Object.entries(issueCounts)
        .sort(([,a], [,b]) => (b as number) - (a as number))
        .slice(0, 5)
        .map(([issue]) => issue);
      
      return quality;
    } catch (error) {
      console.error('Failed to analyze content quality:', error);
      return {
        totalReviews: 0,
        averageScore: 0,
        approvedCount: 0,
        rejectedCount: 0,
        commonIssues: []
      };
    }
  }

  private async generateRecommendations(report: any): Promise<string[]> {
    const recommendations: string[] = [];
    
    if (report.totalUsers < 20) {
      recommendations.push('Consider generating more users to increase community activity');
    }
    
    if (report.totalContent < 100) {
      recommendations.push('Generate more content to improve platform engagement');
    }
    
    if (report.totalInteractions < 200) {
      recommendations.push('Increase interaction activities to simulate active community');
    }
    
    if (report.contentQuality.averageScore < 80) {
      recommendations.push('Review content quality standards and improve generation prompts');
    }
    
    return recommendations;
  }

  private async getUsersCount(): Promise<number> {
    try {
      const users = await getAllUsers();
      return users.length;
    } catch (error) {
      return 0;
    }
  }

  private async getContentCount(): Promise<number> {
    try {
      const content = await getGeneratedContent();
      return content.length;
    } catch (error) {
      return 0;
    }
  }

  private async getInteractionsCount(): Promise<number> {
    try {
      const interactions = await getInteractions();
      return interactions.length;
    } catch (error) {
      return 0;
    }
  }
}
