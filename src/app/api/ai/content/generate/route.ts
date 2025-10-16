import { NextRequest, NextResponse } from 'next/server';
import { createGeneratedContent, getGeneratedContent } from '@/lib/database';

export interface GeneratedContent {
  id: string;
  type: 'question' | 'answer' | 'article' | 'poll' | 'comment' | 'user';
  title?: string;
  content: string;
  authorId?: string;
  tags: string[];
  metadata?: any;
  seoData?: any;
  status: 'draft' | 'generated' | 'reviewed' | 'published';
  createdAt: Date;
  updatedAt: Date;
  agentId: string;
  agentType: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agentId, agentType, contentType, count = 1 } = body;
    
    if (!agentId || !agentType || !contentType) {
      return NextResponse.json({
        success: false,
        message: 'Agent ID, agent type, and content type are required'
      }, { status: 400 });
    }
    
    const generatedContent: GeneratedContent[] = [];
    
    // Generate content based on type
    for (let i = 0; i < count; i++) {
      const content = await generateContentByType(contentType, agentType);
      
      const contentData = {
        ...content,
        agentId,
        agentType,
        status: 'generated', // Store as generated, not published
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const result = await createGeneratedContent(contentData);
      if (result.success) {
        generatedContent.push({
          id: result.id,
          ...contentData
        });
      }
    }
    
    // Log activity
    await addDoc(collection(db, 'ai_agent_activity'), {
      agentId,
      agentName: getAgentName(agentType),
      action: 'generate_content',
      status: 'success',
      message: `Generated ${count} ${contentType} items`,
      itemsCreated: count,
      timestamp: new Date(),
      duration: 0
    });
    
    return NextResponse.json({
      success: true,
      message: `Generated ${count} ${contentType} items successfully`,
      data: {
        itemsGenerated: count,
        contentType,
        content: generatedContent
      }
    });
    
  } catch (error) {
    console.error('Error generating content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to generate content'
    }, { status: 500 });
  }
}

async function generateContentByType(contentType: string, agentType: string): Promise<Partial<GeneratedContent>> {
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
        content: generateArticleContent(getRandomItem(contentTemplates.article)),
        tags: ['podcast', 'guide', 'tutorial'],
        metadata: { wordCount: 500, category: 'educational' }
      };
      
    case 'poll':
      return {
        type: 'poll',
        title: getRandomItem(contentTemplates.poll),
        content: generatePollOptions(getRandomItem(contentTemplates.poll)),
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
      throw new Error(`Unknown content type: ${contentType}`);
  }
}

function getRandomItem(array: any[]): any {
  return array[Math.floor(Math.random() * array.length)];
}

function generateArticleContent(title: string): string {
  const paragraphs = [
    `In today's rapidly evolving podcast landscape, ${title.toLowerCase()} has become increasingly important for creators and listeners alike.`,
    `The key to success in this area lies in understanding your audience and delivering value consistently.`,
    `Many podcasters struggle with this aspect, but with the right approach, it can be mastered effectively.`,
    `The future of podcasting will likely see continued innovation in this space, with new tools and techniques emerging regularly.`,
    `By focusing on quality content and authentic engagement, podcasters can build lasting relationships with their audience.`
  ];
  
  return paragraphs.join(' ');
}

function generatePollOptions(question: string): string {
  const optionSets = {
    "What's your preferred podcast length?": ["Under 15 minutes", "15-30 minutes", "30-60 minutes", "Over 60 minutes"],
    "How often do you listen to podcasts?": ["Daily", "Weekly", "Monthly", "Rarely"],
    "What's your favorite podcast genre?": ["True Crime", "Comedy", "Educational", "News"],
    "Do you prefer solo or interview-style podcasts?": ["Solo", "Interview", "Both equally", "Depends on topic"],
    "What time of day do you listen to podcasts?": ["Morning", "Afternoon", "Evening", "Night"]
  };
  
  const options = optionSets[question as keyof typeof optionSets] || ["Option 1", "Option 2", "Option 3", "Option 4"];
  return options.join('|');
}

function getAgentName(agentType: string): string {
  const agentNames = {
    'user_management': 'User Management Agent',
    'content_qna': 'QnA Content Agent',
    'content_poll': 'Poll Content Agent',
    'content_article': 'Article Content Agent',
    'content_engagement': 'Engagement Agent',
    'interaction': 'Interaction Agent',
    'manager': 'Manager Agent',
    'seo': 'SEO Agent'
  };
  
  return agentNames[agentType as keyof typeof agentNames] || 'Unknown Agent';
}
