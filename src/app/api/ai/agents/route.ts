import { NextRequest, NextResponse } from 'next/server';
import { getAIAgents, createAIAgent, updateAIAgent, deleteAIAgent } from '@/lib/database';

export interface AIAgent {
  id: string;
  name: string;
  type: 'user_management' | 'content_qna' | 'content_poll' | 'content_article' | 'content_engagement' | 'interaction' | 'manager' | 'seo';
  description: string;
  isActive: boolean;
  status: 'running' | 'stopped' | 'error' | 'idle';
  lastRun?: Date;
  nextRun?: Date;
  stats: {
    totalRuns: number;
    successfulRuns: number;
    failedRuns: number;
    itemsCreated: number;
    lastError?: string;
  };
  config: {
    interval: number; // minutes
    batchSize: number;
    enabledFeatures: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export async function GET(request: NextRequest) {
  try {
    const agents = await getAIAgents();
    
    const formattedAgents: AIAgent[] = agents.map(agent => ({
      id: agent.id,
      name: agent.name,
      type: agent.type,
      description: agent.description,
      isActive: agent.isActive,
      status: agent.status || 'idle',
      lastRun: agent.lastRun?.toDate ? agent.lastRun.toDate() : agent.lastRun,
      nextRun: agent.nextRun?.toDate ? agent.nextRun.toDate() : agent.nextRun,
      stats: agent.stats || {
        totalRuns: 0,
        successfulRuns: 0,
        failedRuns: 0,
        itemsCreated: 0
      },
      config: agent.config || {
        interval: 60,
        batchSize: 5,
        enabledFeatures: []
      },
      createdAt: agent.createdAt?.toDate ? agent.createdAt.toDate() : agent.createdAt,
      updatedAt: agent.updatedAt?.toDate ? agent.updatedAt.toDate() : agent.updatedAt
    }));
    
    return NextResponse.json({
      success: true,
      data: formattedAgents
    });
  } catch (error) {
    console.error('Error getting AI agents:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get AI agents'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, description, config } = body;
    
    if (!name || !type || !description) {
      return NextResponse.json({
        success: false,
        message: 'Name, type, and description are required'
      }, { status: 400 });
    }
    
    const agentData = {
      name,
      type,
      description,
      isActive: false,
      status: 'idle',
      stats: {
        totalRuns: 0,
        successfulRuns: 0,
        failedRuns: 0,
        itemsCreated: 0
      },
      config: config || {
        interval: 60,
        batchSize: 5,
        enabledFeatures: []
      }
    };
    
    const result = await createAIAgent(agentData);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'AI agent created successfully',
        data: { id: result.id }
      });
    } else {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to create AI agent'
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Error creating AI agent:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to create AI agent'
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, isActive, status, config, stats } = body;
    
    if (!id) {
      return NextResponse.json({
        success: false,
        message: 'Agent ID is required'
      }, { status: 400 });
    }
    
    const updateData: any = {};
    
    if (isActive !== undefined) updateData.isActive = isActive;
    if (status !== undefined) updateData.status = status;
    if (config !== undefined) updateData.config = config;
    if (stats !== undefined) updateData.stats = stats;
    
    const result = await updateAIAgent(id, updateData);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'AI agent updated successfully'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to update AI agent'
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Error updating AI agent:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to update AI agent'
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({
        success: false,
        message: 'Agent ID is required'
      }, { status: 400 });
    }
    
    const result = await deleteAIAgent(id);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'AI agent deleted successfully'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: result.error || 'Failed to delete AI agent'
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Error deleting AI agent:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to delete AI agent'
    }, { status: 500 });
  }
}