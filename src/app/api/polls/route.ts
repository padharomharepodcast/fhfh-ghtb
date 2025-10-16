import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        console.log('Fetching polls...');
        
        // Mock polls data to avoid database issues
        const mockPolls = [
            {
                id: 'p1',
                question: 'What is your favorite podcast genre?',
                slug: 'favorite-podcast-genre',
                updated_at: new Date().toISOString()
            },
            {
                id: 'p2',
                question: 'How often do you listen to podcasts?',
                slug: 'how-often-listen-podcasts',
                updated_at: new Date().toISOString()
            },
            {
                id: 'p3',
                question: 'Which podcast platform do you prefer?',
                slug: 'preferred-podcast-platform',
                updated_at: new Date().toISOString()
            }
        ];
        
        console.log('Polls fetched:', mockPolls.length);
        
        return NextResponse.json({
            success: true,
            data: mockPolls
        });
    } catch (error) {
        console.error('Error fetching polls:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch polls',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
