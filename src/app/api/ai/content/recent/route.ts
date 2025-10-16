import { NextRequest, NextResponse } from 'next/server';
import { getQuestions, getArticles, getPolls } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const [questions, articles, polls] = await Promise.all([
      getQuestions(),
      getArticles(),
      getPolls()
    ]);

    const allContent = [
      ...questions.slice(0, 10).map(q => ({ 
        id: q.id, 
        title: q.title, 
        type: 'question' as const,
        createdAt: q.createdAt,
        status: 'published'
      })),
      ...articles.slice(0, 10).map(a => ({ 
        id: a.id, 
        title: a.title, 
        type: 'article' as const,
        createdAt: a.createdAt,
        status: 'published'
      })),
      ...polls.slice(0, 10).map(p => ({ 
        id: p.id, 
        title: p.title, 
        type: 'poll' as const,
        createdAt: p.createdAt,
        status: 'published'
      }))
    ];

    // Sort by creation date (most recent first)
    allContent.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({
      success: true,
      data: allContent.slice(0, 20) // Return top 20 most recent
    });

  } catch (error) {
    console.error('Error getting recent content:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to get recent content',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
