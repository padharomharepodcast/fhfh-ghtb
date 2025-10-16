import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        console.log('Fetching articles...');
        
        // Mock articles data to avoid database issues
        const mockArticles = [
            {
                id: 'a1',
                title: 'Complete Guide to Podcasting',
                slug: 'complete-guide-to-podcasting',
                published_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                id: 'a2',
                title: 'Best Podcast Equipment for Beginners',
                slug: 'best-podcast-equipment-for-beginners',
                published_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                id: 'a3',
                title: 'How to Grow Your Podcast Audience',
                slug: 'how-to-grow-your-podcast-audience',
                published_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }
        ];
        
        console.log('Articles fetched:', mockArticles.length);
        
        return NextResponse.json({
            success: true,
            data: mockArticles
        });
    } catch (error) {
        console.error('Error fetching articles:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch articles',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
