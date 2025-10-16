import { NextRequest, NextResponse } from 'next/server';
import { createGeneratedContent } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    // Create some test content
    const testContent = [
      {
        type: 'question',
        title: 'What is your favorite podcast?',
        content: 'I love listening to podcasts and I\'m curious about what others enjoy. What\'s your favorite podcast and why do you like it?',
        tags: ['podcast', 'favorite', 'recommendation'],
        status: 'generated',
        agentId: 'test-agent-1',
        agentType: 'content_qna',
        workflow: {
          generatedBy: 'test-agent-1',
          steps: [{
            agentId: 'test-agent-1',
            agentName: 'QnA Agent',
            action: 'generate',
            timestamp: new Date(),
            details: 'Generated question content'
          }]
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        type: 'article',
        title: 'The Future of Podcasting',
        content: 'Podcasting has evolved significantly over the years. From simple audio recordings to sophisticated multimedia experiences, the medium continues to grow and adapt to new technologies and audience preferences.',
        tags: ['podcast', 'future', 'technology'],
        status: 'seo_optimized',
        agentId: 'test-agent-2',
        agentType: 'content_article',
        workflow: {
          generatedBy: 'test-agent-2',
          steps: [
            {
              agentId: 'test-agent-2',
              agentName: 'Article Agent',
              action: 'generate',
              timestamp: new Date(Date.now() - 60000),
              details: 'Generated article content'
            },
            {
              agentId: 'seo-agent',
              agentName: 'SEO Agent',
              action: 'seo_optimize',
              timestamp: new Date(),
              details: 'Added relevant keywords and meta description'
            }
          ]
        },
        createdAt: new Date(Date.now() - 60000),
        updatedAt: new Date()
      },
      {
        type: 'poll',
        title: 'What\'s your preferred podcast length?',
        content: 'Under 15 minutes|15-30 minutes|30-60 minutes|Over 60 minutes',
        tags: ['podcast', 'length', 'preference'],
        status: 'monitored',
        agentId: 'test-agent-3',
        agentType: 'content_poll',
        workflow: {
          generatedBy: 'test-agent-3',
          steps: [
            {
              agentId: 'test-agent-3',
              agentName: 'Poll Agent',
              action: 'generate',
              timestamp: new Date(Date.now() - 120000),
              details: 'Generated poll content'
            },
            {
              agentId: 'seo-agent',
              agentName: 'SEO Agent',
              action: 'seo_optimize',
              timestamp: new Date(Date.now() - 60000),
              details: 'Optimized for engagement'
            },
            {
              agentId: 'manager-agent',
              agentName: 'Manager Agent',
              action: 'monitor',
              timestamp: new Date(),
              details: 'Reviewed and approved content quality'
            }
          ]
        },
        createdAt: new Date(Date.now() - 120000),
        updatedAt: new Date()
      }
    ];

    // Add test content to database
    const addedContent = [];
    for (const content of testContent) {
      const result = await createGeneratedContent(content);
      if (result.success) {
        addedContent.push({
          id: result.id,
          ...content
        });
      }
    }

    // Create some test activities
    const testActivities = [
      {
        agentId: 'test-agent-1',
        agentName: 'QnA Agent',
        action: 'generate_content',
        status: 'success',
        message: 'Generated 1 question',
        itemsCreated: 1,
        timestamp: new Date(),
        duration: 1500
      },
      {
        agentId: 'test-agent-2',
        agentName: 'Article Agent',
        action: 'generate_content',
        status: 'success',
        message: 'Generated 1 article',
        itemsCreated: 1,
        timestamp: new Date(Date.now() - 60000),
        duration: 2000
      },
      {
        agentId: 'seo-agent',
        agentName: 'SEO Agent',
        action: 'seo_optimize',
        status: 'success',
        message: 'Optimized 1 article',
        itemsCreated: 0,
        timestamp: new Date(Date.now() - 30000),
        duration: 800
      },
      {
        agentId: 'test-agent-3',
        agentName: 'Poll Agent',
        action: 'generate_content',
        status: 'success',
        message: 'Generated 1 poll',
        itemsCreated: 1,
        timestamp: new Date(Date.now() - 120000),
        duration: 1200
      },
      {
        agentId: 'manager-agent',
        agentName: 'Manager Agent',
        action: 'monitor',
        status: 'success',
        message: 'Reviewed and improved 1 poll',
        itemsCreated: 0,
        timestamp: new Date(Date.now() - 10000),
        duration: 3000
      }
    ];

    // Add test activities to database
    for (const activity of testActivities) {
      await addDoc(collection(db, 'ai_agent_activity'), activity);
    }

    return NextResponse.json({
      success: true,
      message: `Created ${addedContent.length} test content items and ${testActivities.length} test activities`,
      content: addedContent,
      activities: testActivities
    });

  } catch (error) {
    console.error('Error creating test content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to create test content'
    }, { status: 500 });
  }
}
