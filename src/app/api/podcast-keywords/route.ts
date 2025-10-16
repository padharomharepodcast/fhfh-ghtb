import { NextRequest, NextResponse } from 'next/server';
import { podcastKeywords } from '@/lib/podcast-keywords';

export async function GET(request: NextRequest) {
    try {
        console.log('Fetching podcast keywords...');
        
        // Return all podcast keywords with their metadata
        const keywords = podcastKeywords.map(keyword => ({
            keyword: keyword.keyword,
            title: keyword.title,
            description: keyword.description,
            url: keyword.url,
            priority: keyword.priority,
            slug: keyword.url.replace('/', '')
        }));
        
        console.log('Podcast keywords fetched:', keywords.length);
        
        return NextResponse.json({
            success: true,
            data: keywords,
            count: keywords.length
        });
    } catch (error) {
        console.error('Error fetching podcast keywords:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch podcast keywords',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
