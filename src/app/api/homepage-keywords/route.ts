import { NextRequest, NextResponse } from 'next/server';
import { homepageKeywords } from '@/lib/homepage-keywords';

export async function GET(request: NextRequest) {
    try {
        console.log('Fetching homepage keywords...');
        
        // Return all homepage keywords with their metadata
        const keywords = homepageKeywords.map(keyword => ({
            keyword: keyword.keyword,
            title: keyword.title,
            description: keyword.description,
            url: keyword.url,
            priority: keyword.priority,
            type: keyword.type,
            slug: keyword.url.split('=')[1] || ''
        }));
        
        console.log('Homepage keywords fetched:', keywords.length);
        
        return NextResponse.json({
            success: true,
            data: keywords,
            count: keywords.length
        });
    } catch (error) {
        console.error('Error fetching homepage keywords:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch homepage keywords',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
