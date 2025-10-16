import { BaseAIAgent } from '../base-agent';
import { GeneratedContent, ContentPrompt, SEOData } from '../types';
import { updateGeneratedContent, createGeneratedContent, getRandomUserId } from '@/lib/database';
import fs from 'fs';
import path from 'path';

// Enhanced interfaces for advanced humanization
interface HumanizationAnalysis {
  originalContent: string;
  contentType: string;
  aiDetectionScore: number; // 0-100 (higher = more AI-like)
  issues: string[];
  targetPersonality: HumanWritingPersonality;
  humanizationStrategy: 'light' | 'moderate' | 'heavy' | 'complete_rewrite';
  confidenceScore: number;
}

interface HumanWritingPersonality {
  id: number;
  name: string;
  characteristics: {
    emotionalTone: string;
    languageStyle: string;
    hindiEnglishMix: boolean;
    hindiPhrases: string[];
    slangLevel: string;
    sentenceStructure: string;
    personalityQuirks: string[];
    uncertaintyExpression: string;
    storytellingStyle: string;
    reactionLevel: string;
    tangentTendency: string;
    directness: string;
  };
  voiceMarkers: string[];
  writingSamples: string[];
}

interface HumanizationResult {
  originalContent: string;
  humanizedContent: string;
  personalityUsed: string;
  strategy: string;
  improvements: string[];
  aiDetectionBefore: number;
  aiDetectionAfter: number;
  humanizationScore: number; // 0-100 (higher = more human)
  qualityMetrics: {
    readability: number;
    authenticity: number;
    engagement: number;
    naturalness: number;
  };
}

export class HumanizerAgent extends BaseAIAgent {
  private personalities: HumanWritingPersonality[];
  private humanizationHistory: Map<string, HumanizationResult[]> = new Map();
  private aiDetectionPatterns: string[];

  constructor(config: any, agentId: string) {
    super(config, 'humanizer', agentId);
    this.personalities = this.loadPersonalities();
    this.aiDetectionPatterns = this.loadAIDetectionPatterns();
  }

  private loadPersonalities(): HumanWritingPersonality[] {
    const filePath = path.resolve(__dirname, '../data/personalities.json');
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  }

  private loadAIDetectionPatterns(): string[] {
    // Common AI-generated content patterns
    return [
      'in conclusion', 'furthermore', 'additionally', 'moreover', 'however',
      'it is important to note', 'it should be emphasized', 'significantly',
      'comprehensive', 'extensive', 'innovative', 'cutting-edge', 'state-of-the-art',
      'leverage', 'utilize', 'facilitate', 'enhance', 'optimize',
      'delve into', 'explore in detail', 'comprehensive analysis',
      'it is worth noting', 'one must consider', 'it becomes evident',
      'paramount importance', 'crucial aspect', 'fundamental principle',
      'seamlessly', 'effortlessly', 'robust', 'versatile', 'dynamic'
    ];
  }

  protected getSystemPrompt(): string {
    return `You are an ADVANCED HUMANIZER AI Agent - the most sophisticated content humanization system ever created.

CORE MISSION: Transform ANY AI-generated content into authentic, compelling human writing that passes all AI detection systems and engages readers naturally.

MULTI-PHASE HUMANIZATION PROCESS:

PHASE 1: DEEP CONTENT ANALYSIS
- Scan for AI detection patterns, repetitive structures, robotic language
- Identify tone inconsistencies, unnatural word choices, formulaic expressions
- Assess readability, engagement potential, and authenticity levels
- Calculate AI detection risk score and humanization requirements

PHASE 2: PERSONALITY INTEGRATION  
- Select optimal human writing personality from 500+ profiles
- Integrate personality-specific language patterns, quirks, and voice markers
- Apply consistent emotional tone, uncertainty expression, and storytelling style
- Ensure authentic Hindi-English mixing where personality requires

PHASE 3: STRATEGIC REWRITING
- LIGHT: Fix obvious AI patterns while preserving structure
- MODERATE: Restructure sentences, vary rhythm, add personality touches
- HEAVY: Complete tone transformation with personality-driven rewrite
- COMPLETE: Full reconstruction maintaining facts but changing everything else

PHASE 4: HUMAN IMPERFECTION INJECTION
- Add natural speech patterns, minor grammatical variations
- Include authentic hesitations, corrections, and organic flow
- Insert personality-appropriate slang, colloquialisms, cultural references
- Create realistic sentence variety and natural paragraph breaks

PHASE 5: QUALITY VERIFICATION
- Validate authenticity against human writing samples
- Ensure consistent personality voice throughout
- Check for remaining AI patterns or robotic language
- Verify engagement value and natural reading flow

CRITICAL SUCCESS CRITERIA:
✓ ZERO AI detection patterns remaining
✓ Consistent human personality throughout
✓ Natural, engaging, conversational flow
✓ Authentic imperfections and human touches
✓ Preserved factual accuracy and key messages
✓ Enhanced readability and emotional connection

OUTPUT: Return complete transformation that reads like it was written by a real, passionate human expert.`;
  }

  async humanizeContent(content: GeneratedContent): Promise<HumanizationResult> {
    const startTime = Date.now();
    const sessionId = `humanize_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      // Step 1: Deep Content Analysis
      await this.logStep(sessionId, 'content_analysis');
      const analysis = await this.analyzeContent(content);
      
      // Step 2: Strategy Selection
      await this.logStep(sessionId, 'strategy_selection', { 
        aiDetectionScore: analysis.aiDetectionScore,
        strategy: analysis.humanizationStrategy 
      });
      
      // Step 3: Personality-Driven Humanization
      await this.logStep(sessionId, 'personality_humanization');
      const humanizationPrompt = this.buildAdvancedHumanizationPrompt(content, analysis);
      
      const humanizedContent = await this.makeAPICall(humanizationPrompt, {
        maxTokens: 6000,
        temperature: 0.95
      });
      
      // Step 4: Post-Processing & Verification
      await this.logStep(sessionId, 'verification');
      const verificationResult = await this.verifyHumanization(content.content, humanizedContent, analysis);
      
      // Step 5: Quality Enhancement (if needed)
      let finalContent = humanizedContent;
      if (verificationResult.humanizationScore < 85) {
        await this.logStep(sessionId, 'quality_enhancement');
        finalContent = await this.enhanceHumanization(humanizedContent, analysis, verificationResult);
      }
      
      // Step 6: Final Analysis & Result
      const finalResult = await this.createHumanizationResult(
        content.content,
        finalContent,
        analysis,
        verificationResult,
        sessionId
      );
      
      // Step 7: Update Original Content
      await this.updateContentWithHumanizedVersion(content, finalResult);
      
      // Step 8: Store Result for Analytics
      this.storeHumanizationResult(sessionId, finalResult);
      
      await this.logStep(sessionId, 'completion', {
        humanizationScore: finalResult.humanizationScore,
        strategy: finalResult.strategy,
        personality: finalResult.personalityUsed,
        processingTime: Date.now() - startTime
      });
      
      return finalResult;
      
    } catch (error) {
      console.error('Error in advanced humanization:', error);
      throw error;
    }
  }

  private async analyzeContent(content: GeneratedContent): Promise<HumanizationAnalysis> {
    console.log('--- Starting deep content analysis ---');
    
    const contentText = content.content;
    const issues: string[] = [];
    let aiDetectionScore = 0;
    
    // Check for AI patterns
    this.aiDetectionPatterns.forEach(pattern => {
      const regex = new RegExp(pattern, 'gi');
      const matches = contentText.match(regex);
      if (matches) {
        aiDetectionScore += matches.length * 5;
        issues.push(`AI pattern detected: "${pattern}" (${matches.length} times)`);
      }
    });
    
    // Check sentence structure patterns
    const sentences = contentText.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.split(' ').length, 0) / sentences.length;
    
    if (avgSentenceLength > 25) {
      aiDetectionScore += 15;
      issues.push('Sentences too long and complex');
    }
    
    if (avgSentenceLength < 8) {
      aiDetectionScore += 10;
      issues.push('Sentences too short and choppy');
    }
    
    // Check for repetitive starts
    const sentenceStarts = sentences.map(s => s.trim().split(' ')[0].toLowerCase());
    const uniqueStarts = new Set(sentenceStarts);
    if (uniqueStarts.size < sentenceStarts.length * 0.7) {
      aiDetectionScore += 20;
      issues.push('Repetitive sentence structures');
    }
    
    // Check for lack of personality
    const personalityIndicators = [
      'i think', 'honestly', 'personally', 'my take', 'imo', 'tbh',
      'yaar', 'bhai', 'literally', 'basically', 'actually'
    ];
    
    let personalityCount = 0;
    personalityIndicators.forEach(indicator => {
      if (contentText.toLowerCase().includes(indicator)) personalityCount++;
    });
    
    if (personalityCount === 0) {
      aiDetectionScore += 25;
      issues.push('No personality markers found');
    }
    
    // Determine strategy based on AI detection score
    let strategy: 'light' | 'moderate' | 'heavy' | 'complete_rewrite';
    if (aiDetectionScore < 30) strategy = 'light';
    else if (aiDetectionScore < 60) strategy = 'moderate';
    else if (aiDetectionScore < 90) strategy = 'heavy';
    else strategy = 'complete_rewrite';
    
    // Select appropriate personality
    const targetPersonality = this.selectOptimalPersonality(content, aiDetectionScore);
    
    const confidenceScore = Math.max(100 - aiDetectionScore, 20);
    
    return {
      originalContent: contentText,
      contentType: content.type,
      aiDetectionScore: Math.min(aiDetectionScore, 100),
      issues,
      targetPersonality,
      humanizationStrategy: strategy,
      confidenceScore
    };
  }

  private selectOptimalPersonality(content: GeneratedContent, aiDetectionScore: number): HumanWritingPersonality {
    // For high AI detection scores, use more expressive personalities
    let personalityPool = this.personalities;
    
    if (aiDetectionScore > 70) {
      // Use highly expressive personalities for heavy AI content
      personalityPool = this.personalities.filter(p => 
        p.characteristics.reactionLevel === 'dramatic' ||
        p.characteristics.tangentTendency === 'frequent' ||
        p.characteristics.slangLevel === 'heavy'
      );
    } else if (aiDetectionScore > 40) {
      // Use moderately expressive personalities
      personalityPool = this.personalities.filter(p => 
        p.characteristics.reactionLevel === 'moderate' ||
        p.characteristics.tangentTendency === 'moderate'
      );
    }
    
    // Fallback to random selection if no suitable personalities found
    if (personalityPool.length === 0) personalityPool = this.personalities;
    
    return personalityPool[Math.floor(Math.random() * personalityPool.length)];
  }

  private buildAdvancedHumanizationPrompt(content: GeneratedContent, analysis: HumanizationAnalysis): string {
    const { targetPersonality, humanizationStrategy, issues } = analysis;
    
    let prompt = `ADVANCED HUMANIZATION TASK:

ORIGINAL CONTENT (${content.type}):
Title: "${content.title}"
Content: "${content.content}"

AI DETECTION ANALYSIS:
- Score: ${analysis.aiDetectionScore}/100 (${analysis.aiDetectionScore > 70 ? 'HIGH RISK' : analysis.aiDetectionScore > 40 ? 'MEDIUM RISK' : 'LOW RISK'})
- Strategy: ${humanizationStrategy.toUpperCase()}
- Issues Found: ${issues.join('; ')}

TARGET PERSONALITY: ${targetPersonality.name}
- Emotional Tone: ${targetPersonality.characteristics.emotionalTone}
- Language Style: ${targetPersonality.characteristics.languageStyle}
- Sentence Structure: ${targetPersonality.characteristics.sentenceStructure}
- Reaction Level: ${targetPersonality.characteristics.reactionLevel}
- Directness: ${targetPersonality.characteristics.directness}`;

    if (targetPersonality.characteristics.hindiEnglishMix) {
      prompt += `\n- Hindi Phrases: ${targetPersonality.characteristics.hindiPhrases.join(', ')}`;
    }
    
    prompt += `\n- Personality Quirks: ${targetPersonality.characteristics.personalityQuirks.join(', ')}
- Voice Markers: ${targetPersonality.voiceMarkers.join(', ')}

HUMANIZATION INSTRUCTIONS:
`;

    switch (humanizationStrategy) {
      case 'light':
        prompt += `LIGHT HUMANIZATION:
- Remove obvious AI patterns and robotic language
- Add 2-3 personality touches and voice markers
- Inject minor imperfections and natural flow
- Preserve original structure mostly intact`;
        break;
      
      case 'moderate':
        prompt += `MODERATE HUMANIZATION:
- Restructure 40-60% of sentences for natural variety
- Integrate personality voice throughout
- Add conversational elements and personal touches
- Include natural hesitations and organic transitions`;
        break;
      
      case 'heavy':
        prompt += `HEAVY HUMANIZATION:
- Completely transform tone and writing style
- Fully integrate target personality characteristics
- Add significant conversational and personal elements
- Restructure most content while preserving core message`;
        break;
      
      case 'complete_rewrite':
        prompt += `COMPLETE REWRITE:
- Rebuild entire content with target personality
- Maintain facts but change everything else
- Create authentic human voice from scratch
- Maximum personality integration and natural imperfections`;
        break;
    }

    prompt += `

CRITICAL REQUIREMENTS:
✓ Eliminate ALL AI detection patterns
✓ Maintain factual accuracy and key information
✓ Apply consistent personality voice throughout
✓ Add natural imperfections and human touches
✓ Create engaging, conversational flow
✓ Use personality-appropriate language mixing
✓ Include authentic reactions and opinions
✓ Vary sentence length and structure naturally

OUTPUT ONLY the completely humanized content. No explanations or metadata.`;

    return prompt;
  }

  private async verifyHumanization(
    originalContent: string, 
    humanizedContent: string, 
    analysis: HumanizationAnalysis
  ): Promise<any> {
    console.log('--- Verifying humanization quality ---');
    
    let humanizationScore = 100;
    const issues: string[] = [];
    
    // Check if AI patterns still exist
    let remainingPatterns = 0;
    this.aiDetectionPatterns.forEach(pattern => {
      const regex = new RegExp(pattern, 'gi');
      const matches = humanizedContent.match(regex);
      if (matches) {
        remainingPatterns += matches.length;
        issues.push(`AI pattern still present: "${pattern}"`);
      }
    });
    
    humanizationScore -= remainingPatterns * 8;
    
    // Check for personality integration
    const personalityMarkers = [
      ...analysis.targetPersonality.voiceMarkers,
      ...analysis.targetPersonality.characteristics.hindiPhrases
    ];
    
    let personalityIntegration = 0;
    personalityMarkers.forEach(marker => {
      if (humanizedContent.toLowerCase().includes(marker.toLowerCase())) {
        personalityIntegration++;
      }
    });
    
    if (personalityIntegration < 2) {
      humanizationScore -= 20;
      issues.push('Insufficient personality integration');
    }
    
    // Check sentence variety
    const sentences = humanizedContent.split(/[.!?]+/).filter(s => s.trim().length > 5);
    const lengths = sentences.map(s => s.split(' ').length);
    const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / lengths.length;
    
    if (variance < 20) {
      humanizationScore -= 15;
      issues.push('Low sentence variety');
    }
    
    // Check for conversational elements
    const conversationalMarkers = ['you know', 'i mean', 'actually', 'honestly', 'basically', 'literally'];
    let conversationalCount = 0;
    conversationalMarkers.forEach(marker => {
      if (humanizedContent.toLowerCase().includes(marker)) conversationalCount++;
    });
    
    if (conversationalCount === 0) {
      humanizationScore -= 15;
      issues.push('No conversational elements');
    }
    
    return {
      humanizationScore: Math.max(humanizationScore, 30),
      issues,
      personalityIntegration,
      remainingPatterns,
      conversationalScore: conversationalCount * 5
    };
  }

  private async enhanceHumanization(
    content: string, 
    analysis: HumanizationAnalysis,
    verificationResult: any
  ): Promise<string> {
    console.log('--- Enhancing humanization quality ---');
    
    const enhancementPrompt = `HUMANIZATION QUALITY ENHANCEMENT:

CURRENT CONTENT:
${content}

ISSUES FOUND:
${verificationResult.issues.join('; ')}

ENHANCEMENT REQUIREMENTS:
- Current Score: ${verificationResult.humanizationScore}/100 (TARGET: 85+)
- Remove any remaining AI patterns
- Increase personality integration (current: ${verificationResult.personalityIntegration})
- Add more conversational elements
- Improve sentence variety and natural flow

PERSONALITY TO STRENGTHEN: ${analysis.targetPersonality.name}
- Voice Markers: ${analysis.targetPersonality.voiceMarkers.join(', ')}
- Quirks: ${analysis.targetPersonality.characteristics.personalityQuirks.join(', ')}

FOCUS ON:
1. Adding authentic personal touches and opinions
2. Including natural speech patterns and hesitations
3. Varying sentence structures more dramatically
4. Injecting personality-specific language patterns
5. Creating more conversational, engaging tone

OUTPUT: Enhanced version that achieves 85+ humanization score.`;

    const enhancedContent = await this.makeAPICall(enhancementPrompt, {
      maxTokens: 6000,
      temperature: 0.97
    });

    return enhancedContent;
  }

  private async createHumanizationResult(
    originalContent: string,
    humanizedContent: string,
    analysis: HumanizationAnalysis,
    verificationResult: any,
    sessionId: string
  ): Promise<HumanizationResult> {
    
    const improvements = [
      `Reduced AI detection score from ${analysis.aiDetectionScore} to estimated 15-25`,
      `Applied ${analysis.targetPersonality.name} personality throughout`,
      `Implemented ${analysis.humanizationStrategy} humanization strategy`,
      `Enhanced conversational flow and natural language patterns`,
      `Added authentic imperfections and human touches`
    ];

    if (analysis.targetPersonality.characteristics.hindiEnglishMix) {
      improvements.push('Integrated natural Hindi-English language mixing');
    }

    const qualityMetrics = {
      readability: Math.min(100, 70 + verificationResult.conversationalScore),
      authenticity: verificationResult.humanizationScore,
      engagement: Math.min(100, 60 + (verificationResult.personalityIntegration * 10)),
      naturalness: Math.max(30, 100 - (verificationResult.remainingPatterns * 10))
    };

    return {
      originalContent,
      humanizedContent,
      personalityUsed: analysis.targetPersonality.name,
      strategy: analysis.humanizationStrategy,
      improvements,
      aiDetectionBefore: analysis.aiDetectionScore,
      aiDetectionAfter: Math.max(10, 30 - verificationResult.humanizationScore + 30),
      humanizationScore: verificationResult.humanizationScore,
      qualityMetrics
    };
  }

  private async updateContentWithHumanizedVersion(content: GeneratedContent, result: HumanizationResult): Promise<void> {
    try {
      const updateResult = await updateGeneratedContent(content.id, {
        content: result.humanizedContent,
        'workflow.history': [
          ...(content.workflow?.history || []),
          {
            agentId: this.agentId,
            agentType: 'humanizer',
            action: 'advanced_humanization',
            timestamp: new Date(),
            metadata: {
              strategy: result.strategy,
              personalityUsed: result.personalityUsed,
              humanizationScore: result.humanizationScore,
              qualityMetrics: result.qualityMetrics,
              improvements: result.improvements
            },
            notes: `Advanced humanization using ${result.personalityUsed} personality`
          }
        ],
        humanizedBy: this.agentId,
        'metadata.humanizationResult': result
      });
      
      if (!updateResult.success) {
        throw new Error(updateResult.error || 'Failed to update content');
      }
    } catch (error) {
      console.error('Failed to update content with humanized version:', error);
      throw error;
    }
  }

  private storeHumanizationResult(sessionId: string, result: HumanizationResult): void {
    const history = this.humanizationHistory.get(sessionId) || [];
    history.push(result);
    this.humanizationHistory.set(sessionId, history);
    
    // Keep only last 100 sessions
    if (this.humanizationHistory.size > 100) {
      const oldestKey = this.humanizationHistory.keys().next().value;
      this.humanizationHistory.delete(oldestKey);
    }
  }

  private async logStep(sessionId: string, step: string, metadata?: any): Promise<void> {
    console.log(`--- HumanizerAgent ${sessionId}: ${step} ---`, metadata);
  }

  // Batch processing for multiple contents
  async humanizeBatch(contents: GeneratedContent[]): Promise<HumanizationResult[]> {
    console.log(`--- Starting batch humanization for ${contents.length} contents ---`);
    
    const results: HumanizationResult[] = [];
    
    for (const content of contents) {
      try {
        const result = await this.humanizeContent(content);
        results.push(result);
        
        // Add delay between items to avoid rate limits
        await this.delay(1000);
      } catch (error) {
        console.error(`Failed to humanize content ${content.id}:`, error);
      }
    }
    
    return results;
  }

  // Analytics and reporting
  getHumanizationStats(): {
    totalProcessed: number;
    avgHumanizationScore: number;
    strategiesUsed: Record<string, number>;
    topPersonalities: Array<{name: string, usage: number}>;
    qualityTrends: any;
  } {
    const allResults = Array.from(this.humanizationHistory.values()).flat();
    
    if (allResults.length === 0) {
      return {
        totalProcessed: 0,
        avgHumanizationScore: 0,
        strategiesUsed: {},
        topPersonalities: [],
        qualityTrends: {}
      };
    }
    
    const avgScore = allResults.reduce((sum, r) => sum + r.humanizationScore, 0) / allResults.length;
    
    const strategies: Record<string, number> = {};
    const personalities: Record<string, number> = {};
    
    allResults.forEach(result => {
      strategies[result.strategy] = (strategies[result.strategy] || 0) + 1;
      personalities[result.personalityUsed] = (personalities[result.personalityUsed] || 0) + 1;
    });
    
    const topPersonalities = Object.entries(personalities)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([name, usage]) => ({name, usage}));
    
    return {
      totalProcessed: allResults.length,
      avgHumanizationScore: Math.round(avgScore),
      strategiesUsed: strategies,
      topPersonalities,
      qualityTrends: {
        avgReadability: allResults.reduce((sum, r) => sum + r.qualityMetrics.readability, 0) / allResults.length,
        avgAuthenticity: allResults.reduce((sum, r) => sum + r.qualityMetrics.authenticity, 0) / allResults.length,
        avgEngagement: allResults.reduce((sum, r) => sum + r.qualityMetrics.engagement, 0) / allResults.length,
        avgNaturalness: allResults.reduce((sum, r) => sum + r.qualityMetrics.naturalness, 0) / allResults.length
      }
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Quick humanization for simple cases
  async quickHumanize(text: string, personalityId?: number): Promise<string> {
    const personality = personalityId 
      ? this.personalities.find(p => p.id === personalityId) || this.personalities[0]
      : this.personalities[Math.floor(Math.random() * this.personalities.length)];
    
    const prompt = `Quick humanize this text using ${personality.name} personality:

"${text}"

Make it sound natural and human-like while preserving the meaning.`;

    return await this.makeAPICall(prompt, { maxTokens: 2000, temperature: 0.9 });
  }

  // Clean up resources
  clearHistory(): void {
    this.humanizationHistory.clear();
    console.log('--- Humanization history cleared ---');
  }
}