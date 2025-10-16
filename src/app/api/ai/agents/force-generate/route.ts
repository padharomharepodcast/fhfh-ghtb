import { NextRequest, NextResponse } from 'next/server';
import { createGeneratedContent, logAgentActivity } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    console.log('Force generating content...');
    
    // Create a simple test content
    const testContent = {
      type: 'question',
      title: 'Test Question - What makes a great podcast?',
      content: 'I\'ve been thinking about what makes a podcast truly great. Is it the host\'s personality, the quality of guests, the production value, or something else entirely? What do you think are the key ingredients for a memorable podcast episode?',
      tags: ['podcasting', 'quality', 'discussion'],
      agentId: 'test-agent',
      agentType: 'content_qna',
      status: 'generated',
      workflow: {
        generatedBy: 'test-agent',
        steps: [{
          agentId: 'test-agent',
          agentName: 'Test QnA Agent',
          action: 'generate',
          timestamp: new Date(),
          details: 'Generated test question content'
        }]
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Store in database
    const contentResult = await createGeneratedContent(testContent);
    
    // Also create activity log
    const activity = {
      agentId: 'test-agent',
      agentName: 'Test QnA Agent',
      action: 'generate',
      status: 'completed',
      message: 'Successfully generated test question content',
      itemsCreated: 1,
      timestamp: new Date(),
      duration: 1000,
      progress: 100,
      currentStep: 'Content generation completed',
      output: 'Generated question: "What makes a great podcast?"',
      thinking: 'Creating a thought-provoking question about podcast quality that will engage the community...',
      details: {
        contentType: 'question',
        contentId: contentResult.id
      }
    };

    await logAgentActivity(activity);

    console.log('Test content generated successfully:', contentResult.id);

    return NextResponse.json({
      success: true,
      message: 'Test content generated successfully',
      contentId: contentResult.id,
      content: testContent
    });

  } catch (error) {
    console.error('Error force generating content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to generate test content',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
