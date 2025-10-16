import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      qualityThreshold, 
      maxConcurrentAgents, 
      contentGenerationLimit, 
      enableQualityControl, 
      enableAgentCoordination 
    } = body;

    // Validate settings
    if (qualityThreshold < 0 || qualityThreshold > 100) {
      return NextResponse.json({
        success: false,
        message: 'Quality threshold must be between 0 and 100'
      }, { status: 400 });
    }

    if (maxConcurrentAgents < 1 || maxConcurrentAgents > 10) {
      return NextResponse.json({
        success: false,
        message: 'Max concurrent agents must be between 1 and 10'
      }, { status: 400 });
    }

    if (contentGenerationLimit < 1 || contentGenerationLimit > 20) {
      return NextResponse.json({
        success: false,
        message: 'Content generation limit must be between 1 and 20'
      }, { status: 400 });
    }

    // Store settings (in a real app, you'd save these to a database)
    const settings = {
      qualityThreshold,
      maxConcurrentAgents,
      contentGenerationLimit,
      enableQualityControl,
      enableAgentCoordination,
      updatedAt: new Date()
    };

    // TODO: Save settings to database
    console.log('Updated AI settings:', settings);

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });

  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to update settings',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
