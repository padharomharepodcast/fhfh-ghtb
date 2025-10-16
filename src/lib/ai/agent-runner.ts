import { 
  getAIAgents, 
  getAIAgentById, 
  updateAIAgent, 
  getActiveAIAgents, 
  logAgentActivity, 
  createGeneratedContent, 
  getGeneratedContentById, 
  updateGeneratedContent 
} from '@/lib/database';
import { HumanizerAgent } from './agents/humanizer-agent';
import { SEOAgent } from './agents/seo-agent';
import { GeneratedContent } from './types';

export interface AgentRunner {
  runAgent(agentId: string): Promise<void>;
  runAllActiveAgents(): Promise<void>;
  scheduleAgentRuns(): void;
}

export class AIAgentRunner implements AgentRunner {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;

  async runAgent(agentId: string): Promise<void> {
    try {
      console.log(`Running agent: ${agentId}`);
      
      // Get agent data
      const agentData = await getAIAgentById(agentId);
      if (!agentData) {
        throw new Error('Agent not found');
      }
      
      const agentType = agentData.type;
      
      // Update agent status to running
      await updateAIAgent(agentId, {
        status: 'running',
        lastRun: new Date()
      });
      
      // Generate content based on agent type
      const generatedContent = await this.generateContentForAgent(agentType, 1, agentId);
      
      // Update agent stats
      const newStats = {
        totalRuns: (agentData.stats?.totalRuns || 0) + 1,
        successfulRuns: (agentData.stats?.successfulRuns || 0) + 1,
        itemsCreated: (agentData.stats?.itemsCreated || 0) + generatedContent.length,
        failedRuns: agentData.stats?.failedRuns || 0
      };
      
      await updateAIAgent(agentId, {
        stats: newStats,
        status: 'idle'
      });
      
      // Log activity
      await logAgentActivity({
        agentId,
        agentName: agentData.name,
        action: 'generate_content',
        status: 'success',
        message: `Generated ${generatedContent.length} items`,
        itemsCreated: generatedContent.length,
        duration: 0
      });
      
      console.log(`Agent ${agentId} completed successfully, generated ${generatedContent.length} items`);
      
    } catch (error) {
      console.error(`Error running agent ${agentId}:`, error);
      
      // Update agent status to error
      await updateAIAgent(agentId, {
        status: 'error',
        'stats.lastError': error instanceof Error ? error.message : 'Unknown error'
      });
      
      // Log error activity
      await logAgentActivity({
        agentId,
        agentName: 'Unknown Agent',
        action: 'generate_content',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
        itemsCreated: 0,
        duration: 0,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async runAllActiveAgents(): Promise<void> {
    try {
      console.log('Running all active agents...');
      
      // Get all active agents
      const activeAgents = await getActiveAIAgents();
      
      if (activeAgents.length === 0) {
        console.log('No active agents found');
        return;
      }
      
      console.log(`Found ${activeAgents.length} active agents`);
      
      // Run all agents in parallel
      const agentPromises = activeAgents.map(agent => 
        this.runAgent(agent.id)
      );
      
      await Promise.all(agentPromises);
      
      console.log('All active agents completed');
      
    } catch (error) {
      console.error('Error running all active agents:', error);
    }
  }

  scheduleAgentRuns(): void {
    if (this.isRunning) {
      console.log('Agent runner is already running');
      return;
    }
    
    this.isRunning = true;
    console.log('Starting agent scheduler...');
    
    // Run every minute
    this.intervalId = setInterval(async () => {
      try {
        await this.runAllActiveAgents();
      } catch (error) {
        console.error('Error in scheduled agent run:', error);
      }
    }, 60000); // 1 minute
    
    console.log('Agent scheduler started');
  }

  stopScheduler(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.isRunning = false;
      console.log('Agent scheduler stopped');
    }
  }

  private async generateContentForAgent(agentType: string, count: number, agentId: string): Promise<any[]> {
    const contentTypes = this.getContentTypesForAgent(agentType);
    const generatedContent = [];

    // Always generate only one piece of content
    const contentType = contentTypes[Math.floor(Math.random() * contentTypes.length)];
    const content = await this.generateSingleContent(contentType, agentType);
    
    // Create workflow tracking
    const workflow = {
      history: [{
        agentId,
        agentType: agentType,
        action: 'generate',
        timestamp: new Date(),
        notes: `Generated ${contentType} content`,
        content: content.content
      }],
      status: 'draft'
    };
    
    // Store content in database
    const result = await createGeneratedContent({
      ...content,
      agentId,
      agentType,
      workflow
    });
    
    if (!result.success || !result.id) {
      throw new Error('Failed to create generated content');
    }
    
    const newContent = {
      id: result.id,
      ...content,
      workflow,
      createdAt: new Date(),
      updatedAt: new Date()
    } as GeneratedContent;

    generatedContent.push(newContent);
    
    // Trigger other agents to work on this content
    await this.triggerWorkflowAgents(result.id, newContent, agentType);
    
    return generatedContent;
  }

  private getContentTypesForAgent(agentType: string): string[] {
    const agentContentMap = {
      'user_management': ['user'],
      'content_qna': ['question', 'answer'],
      'content_poll': ['poll'],
      'content_article': ['article'],
      'content_engagement': ['comment'],
      'interaction': ['comment', 'question'],
      'manager': ['comment', 'answer'],
      'seo': ['article', 'question']
    };
    
    return agentContentMap[agentType as keyof typeof agentContentMap] || ['question'];
  }

  private async generateSingleContent(contentType: string, agentType: string): Promise<any> {
    const contentTemplates = {
      question: [
        "What's your favorite podcast episode and why?",
        "How do you discover new podcasts?",
        "What makes a podcast episode memorable?",
        "Do you prefer short or long podcast episodes?",
        "What's the best podcasting advice you've received?",
        "How has podcasting changed your perspective?",
        "What's your go-to podcast for learning?",
        "What's the most interesting podcast topic you've heard?",
        "How do you stay focused while listening to podcasts?",
        "What's your dream podcast collaboration?"
      ],
      answer: [
        "I think the key to a great podcast is authentic storytelling and engaging conversations.",
        "My favorite way to discover podcasts is through recommendations from friends and social media.",
        "A memorable podcast episode usually has a compelling narrative and relatable content.",
        "I prefer shorter episodes (20-30 minutes) as they fit better into my daily routine.",
        "The best advice I've received is to be consistent with your publishing schedule.",
        "Podcasting has opened my mind to new perspectives and ideas I never considered before.",
        "I love educational podcasts that teach me something new in an entertaining way.",
        "The most interesting topic I've heard was about the psychology of decision-making.",
        "I stay focused by taking notes and listening during my commute or workout.",
        "My dream collaboration would be with industry experts who share my passion."
      ],
      article: [
        "The Future of Podcasting: Trends and Innovations",
        "How to Build a Loyal Podcast Audience",
        "The Art of Podcast Interviewing: Best Practices",
        "Monetizing Your Podcast: Strategies That Work",
        "The Psychology Behind Successful Podcasts",
        "Podcast Production: From Concept to Launch",
        "The Impact of AI on Podcast Creation",
        "Building Community Through Podcasting",
        "The Evolution of Podcast Platforms",
        "Creating Compelling Podcast Content"
      ],
      poll: [
        "What's your preferred podcast length?",
        "How often do you listen to podcasts?",
        "What's your favorite podcast genre?",
        "Do you prefer solo or interview-style podcasts?",
        "What time of day do you listen to podcasts?",
        "How do you discover new podcasts?",
        "What's most important in a podcast?",
        "Do you prefer video or audio-only podcasts?",
        "How many podcasts do you subscribe to?",
        "What's your favorite podcast platform?"
      ],
      comment: [
        "Great point! I totally agree with this perspective.",
        "This is exactly what I was thinking about recently.",
        "Thanks for sharing this insight - very helpful!",
        "I've had a similar experience and can relate to this.",
        "This is such an important topic that needs more discussion.",
        "I love how you explained this complex concept so clearly.",
        "This has given me a lot to think about - thank you!",
        "I completely disagree but I respect your opinion.",
        "This is a game-changer for how I approach this topic.",
        "I'm so glad someone finally said this out loud!"
      ],
      user: {
        names: [
          "Alex Johnson", "Sarah Chen", "Mike Rodriguez", "Emma Thompson", "David Kim",
          "Lisa Wang", "James Brown", "Maria Garcia", "Tom Wilson", "Anna Smith",
          "Chris Taylor", "Rachel Green", "Mark Davis", "Jennifer Lee", "Ryan Murphy"
        ],
        bios: [
          "Passionate about technology and innovation",
          "Love exploring new ideas and perspectives",
          "Always learning something new",
          "Interested in personal development and growth",
          "Fascinated by human psychology and behavior",
          "Enjoy deep conversations and meaningful connections",
          "Curious about the world and how things work",
          "Believe in the power of storytelling",
          "Love sharing knowledge and experiences",
          "Always up for a good discussion"
        ],
        interests: [
          ["Technology", "Innovation", "Startups"],
          ["Psychology", "Philosophy", "Self-improvement"],
          ["Business", "Leadership", "Entrepreneurship"],
          ["Science", "Research", "Discovery"],
          ["Arts", "Culture", "Creativity"],
          ["Health", "Fitness", "Wellness"],
          ["Education", "Learning", "Teaching"],
          ["Travel", "Adventure", "Exploration"],
          ["Food", "Cooking", "Nutrition"],
          ["Music", "Entertainment", "Media"]
        ]
      }
    };
    
    const getRandomItem = (array: any[]) => array[Math.floor(Math.random() * array.length)];
    
    switch (contentType) {
      case 'question':
        return {
          type: 'question',
          title: getRandomItem(contentTemplates.question),
          content: getRandomItem(contentTemplates.question),
          tags: ['podcast', 'discussion', 'community'],
          metadata: { difficulty: 'easy', category: 'general' }
        };
        
      case 'answer':
        return {
          type: 'answer',
          content: getRandomItem(contentTemplates.answer),
          tags: ['podcast', 'advice', 'experience'],
          metadata: { helpful: true, verified: false }
        };
        
      case 'article':
        return {
          type: 'article',
          title: getRandomItem(contentTemplates.article),
          content: this.generateArticleContent(getRandomItem(contentTemplates.article)),
          tags: ['podcast', 'guide', 'tutorial'],
          metadata: { wordCount: 500, category: 'educational' }
        };
        
      case 'poll':
        return {
          type: 'poll',
          title: getRandomItem(contentTemplates.poll),
          content: this.generatePollOptions(getRandomItem(contentTemplates.poll)),
          tags: ['podcast', 'poll', 'community'],
          metadata: { options: 4, category: 'engagement' }
        };
        
      case 'comment':
        return {
          type: 'comment',
          content: getRandomItem(contentTemplates.comment),
          tags: ['podcast', 'comment', 'engagement'],
          metadata: { sentiment: 'positive', helpful: true }
        };
        
      case 'user':
        const userData = contentTemplates.user;
        return {
          type: 'user',
          title: getRandomItem(userData.names),
          content: getRandomItem(userData.bios),
          tags: getRandomItem(userData.interests),
          metadata: { 
            joinDate: new Date(),
            isActive: true,
            avatarGenerated: true
          }
        };
        
      default:
        return {
          type: 'question',
          title: 'Default question',
          content: 'This is a default question generated by the AI agent.',
          tags: ['default'],
          metadata: {}
        };
    }
  }

  private generateArticleContent(title: string): string {
    // This is a placeholder. In a real implementation, you would use an API call to an LLM.
    // For this simulation, I'll generate a longer, more structured article.
    const intro = `The world of podcasting is a vast and ever-expanding universe of audio content. For creators, the challenge is not just to produce high-quality audio, but to craft compelling narratives that capture and hold the listener's attention. In this deep dive, we'll explore the nuances of **${title}**, a topic that is crucial for anyone looking to make their mark in the podcasting landscape.`;

    const body = [
      "One of the most significant trends we're seeing is the rise of niche podcasting. Gone are the days when broad, general-interest shows dominated the charts. Today, listeners are seeking out content that caters to their specific passions, whether it's a podcast about vintage synthesizers or a deep dive into 18th-century French literature. This shift presents a massive opportunity for creators to connect with a dedicated and engaged audience.",
      "Another key aspect to consider is the importance of community building. A successful podcast is more than just a series of episodes; it's a community of like-minded individuals who share a common interest. Creators who actively foster this sense of community through social media, live events, and interactive content are the ones who will thrive in the long run.",
      "Monetization is, of course, a hot topic in the podcasting world. While advertising remains the primary source of revenue for many, we're seeing a growing number of creators exploring alternative models, such as premium content, merchandise, and listener donations. The key is to find a monetization strategy that aligns with your brand and provides real value to your audience.",
      "Finally, let's talk about the technology. The tools for creating and distributing podcasts have never been more accessible, but that doesn't mean that quality should take a backseat. Investing in a good microphone, learning the basics of audio editing, and choosing a reliable hosting platform are all essential steps in creating a professional-sounding podcast that will stand out from the crowd."
    ];

    const conclusion = `In conclusion, the podcasting landscape is more competitive than ever, but it's also ripe with opportunity. By focusing on a niche audience, building a strong community, exploring diverse monetization strategies, and investing in quality production, creators can carve out their own space in this exciting and dynamic medium. The future of podcasting is bright, and we can't wait to see what comes next.`;

    return `${intro}\n\n${body.join('\n\n')}\n\n${conclusion}`;
  }

  private generatePollOptions(question: string): string {
    const optionSets: Record<string, string[]> = {
      "What's your preferred podcast length?": ["Under 15 minutes", "15-30 minutes", "30-60 minutes", "Over 60 minutes"],
      "How often do you listen to podcasts?": ["Daily", "Weekly", "Monthly", "Rarely"],
      "What's your favorite podcast genre?": ["True Crime", "Comedy", "Educational", "News"],
      "Do you prefer solo or interview-style podcasts?": ["Solo", "Interview", "Both equally", "Depends on topic"],
      "What time of day do you listen to podcasts?": ["Morning", "Afternoon", "Evening", "Night"]
    };
    
    const options = optionSets[question] || ["Option 1", "Option 2", "Option 3", "Option 4"];
    return options.join('|');
  }

  private getAgentName(agentType: string): string {
    const agentNames = {
      'user_management': 'User Management Agent',
      'content_qna': 'QnA Agent',
      'content_poll': 'Poll Agent',
      'content_article': 'Article Agent',
      'content_engagement': 'Engagement Agent',
      'interaction': 'Interaction Agent',
      'manager': 'Manager Agent',
      'seo': 'SEO Agent',
      'humanizer': 'Humanizer Agent'
    };
    return agentNames[agentType as keyof typeof agentNames] || 'Unknown Agent';
  }

  private async triggerWorkflowAgents(contentId: string, content: GeneratedContent, originalAgentType: string): Promise<void> {
    try {
      const activeAgents = await getActiveAIAgents();
      
      // Start with the humanizer agent
      const humanizerAgent = activeAgents.find(agent => agent.type === 'humanizer');
      if (humanizerAgent) {
        await this.processContentWithAgent(contentId, content, humanizerAgent.id, humanizerAgent.type);
      } else {
        console.log('No active humanizer agent found, proceeding to SEO.');
        // If no humanizer, go directly to SEO
        const seoAgent = activeAgents.find(agent => agent.type === 'seo');
        if (seoAgent) {
          await this.processContentWithAgent(contentId, content, seoAgent.id, seoAgent.type);
        } else {
          console.log('No active SEO agent found.');
        }
      }
    } catch (error) {
      console.error('Error triggering workflow agents:', error);
    }
  }

  private async processContentWithAgent(contentId: string, content: GeneratedContent, agentId: string, agentType: string): Promise<void> {
    try {
      console.log(`Processing content ${contentId} with agent ${agentType} (${agentId})`);
      
      const latestContent = await getGeneratedContentById(contentId);
      
      if (!latestContent) {
        console.error(`Content with id ${contentId} not found.`);
        return;
      }
      
      let nextAgentType: string | null = null;

      switch (agentType) {
        case 'humanizer': {
          const humanizerAgent = new HumanizerAgent({}, agentId);
          await humanizerAgent.humanizeContent(latestContent);
          nextAgentType = 'seo';
          break;
        }
        case 'seo': {
          const seoAgent = new SEOAgent({}, agentId);
          await seoAgent.optimizeContent(latestContent);
          nextAgentType = 'manager';
          break;
        }
        case 'manager': {
          const review = await this.managerReviewContent(latestContent);
          
          const currentWorkflow = latestContent.workflow || { history: [], status: 'review' };
          const updatedWorkflow = {
            ...currentWorkflow,
            status: review.approved ? 'approved' : 'rejected',
            feedback: review.feedback,
            history: [...currentWorkflow.history, {
              agentId,
              agentType: 'manager',
              action: 'review',
              timestamp: new Date(),
              notes: review.feedback,
            }]
          };

          await updateGeneratedContent(contentId, {
            workflow: updatedWorkflow,
            status: review.approved ? 'approved' : 'rejected'
          });

          if (!review.approved) {
            nextAgentType = 'humanizer';
          } else {
            nextAgentType = null; // End of workflow
          }
          break;
        }
      }

      if (nextAgentType) {
        const activeAgents = await getActiveAIAgents();
        const nextAgent = activeAgents.find(agent => agent.type === nextAgentType);
        if (nextAgent) {
          const updatedContent = await getGeneratedContentById(contentId);
          if (updatedContent) {
            await this.processContentWithAgent(contentId, updatedContent as GeneratedContent, nextAgent.id, nextAgent.type);
          }
        } else {
          console.log(`No active agent found for the next step: ${nextAgentType}`);
        }
      }

    } catch (error) {
      console.error(`Error processing content with agent ${agentType}:`, error);
    }
  }

  private async managerReviewContent(content: any): Promise<{ approved: boolean; feedback: string }> {
    // Simulate a stricter manager review
    let approved = true;
    let feedback = 'Content meets all quality standards.';

    // Check 1: Content Length (for articles)
    if (content.type === 'article' && content.content.length < 500) {
      approved = false;
      feedback = 'Article is too short. Please expand on the topic and provide more detail. Minimum 500 words.';
      return { approved, feedback };
    }

    // Check 2: Presence of Introduction and Conclusion
    const hasIntro = content.content.toLowerCase().includes('introduction') || content.content.toLowerCase().includes('deep dive');
    const hasConclusion = content.content.toLowerCase().includes('conclusion') || content.content.toLowerCase().includes('in summary');

    if (content.type === 'article' && (!hasIntro || !hasConclusion)) {
      approved = false;
      feedback = 'Article is missing a clear introduction or conclusion. Please structure the content with a proper beginning and end.';
      return { approved, feedback };
    }

    // Check 3: Human-like quality (placeholder)
    // In a real scenario, you might use another LLM call to rate the human-likeness of the text.
    // For now, we'll just approve it if it passes the other checks.

    return { approved, feedback };
  }
}

// Global agent runner instance
export const agentRunner = new AIAgentRunner();
