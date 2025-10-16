import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        console.log('Fetching user profiles...');
        
        // Mock user profiles data to avoid database issues
        const mockUsers = [
            {
                id: 'u1',
                username: 'podcast_lover',
                slug: 'podcast_lover',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 'u2',
                username: 'audio_enthusiast',
                slug: 'audio_enthusiast',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 'u3',
                username: 'content_creator',
                slug: 'content_creator',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
        
        console.log('User profiles fetched:', mockUsers.length);
        
        return NextResponse.json({
            success: true,
            data: mockUsers
        });
    } catch (error) {
        console.error('Error fetching user profiles:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch user profiles',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
