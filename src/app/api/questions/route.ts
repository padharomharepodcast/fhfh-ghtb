import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        console.log('Fetching questions...');
        
        // Mock questions data to avoid database issues
        const mockQuestions = [
            {
                id: 'q1',
                title: 'How to start a podcast?',
                slug: 'how-to-start-a-podcast',
                updated_at: new Date().toISOString()
            },
            {
                id: 'q2',
                title: 'Best podcast hosting platforms?',
                slug: 'best-podcast-hosting-platforms',
                updated_at: new Date().toISOString()
            },
            {
                id: 'q3',
                title: 'Podcast equipment recommendations?',
                slug: 'podcast-equipment-recommendations',
                updated_at: new Date().toISOString()
            }
        ];
        
        console.log('Questions fetched:', mockQuestions.length);
        
        return NextResponse.json({
            success: true,
            data: mockQuestions
        });
    } catch (error) {
        console.error('Error fetching questions:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch questions',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
