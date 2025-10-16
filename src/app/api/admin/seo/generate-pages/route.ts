import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        // Generate SEO pages for different content types and categories
        const seoPages = [
            // Category-based pages
            { url: '/category/technology', priority: 0.8, type: 'seo-page' },
            { url: '/category/business', priority: 0.8, type: 'seo-page' },
            { url: '/category/entertainment', priority: 0.8, type: 'seo-page' },
            { url: '/category/education', priority: 0.8, type: 'seo-page' },
            { url: '/category/health', priority: 0.8, type: 'seo-page' },
            { url: '/category/science', priority: 0.8, type: 'seo-page' },
            { url: '/category/sports', priority: 0.8, type: 'seo-page' },
            { url: '/category/news', priority: 0.8, type: 'seo-page' },
            
            // Tag-based pages
            { url: '/tag/podcast', priority: 0.7, type: 'seo-page' },
            { url: '/tag/audio', priority: 0.7, type: 'seo-page' },
            { url: '/tag/interview', priority: 0.7, type: 'seo-page' },
            { url: '/tag/discussion', priority: 0.7, type: 'seo-page' },
            { url: '/tag/tutorial', priority: 0.7, type: 'seo-page' },
            { url: '/tag/review', priority: 0.7, type: 'seo-page' },
            
            // Archive pages
            { url: '/archive/2024', priority: 0.6, type: 'seo-page' },
            { url: '/archive/2023', priority: 0.6, type: 'seo-page' },
            { url: '/archive/2022', priority: 0.6, type: 'seo-page' },
            
            // Popular content pages
            { url: '/popular/questions', priority: 0.8, type: 'seo-page' },
            { url: '/popular/articles', priority: 0.8, type: 'seo-page' },
            { url: '/popular/polls', priority: 0.8, type: 'seo-page' },
            { url: '/trending', priority: 0.9, type: 'seo-page' },
            
            // Search result pages
            { url: '/search/podcast', priority: 0.7, type: 'seo-page' },
            { url: '/search/audio', priority: 0.7, type: 'seo-page' },
            { url: '/search/interview', priority: 0.7, type: 'seo-page' },
        ];

        return NextResponse.json({
            success: true,
            data: seoPages
        });
    } catch (error) {
        console.error('Error generating SEO pages:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to generate SEO pages',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
