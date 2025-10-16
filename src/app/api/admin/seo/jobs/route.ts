import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        // Mock SEO jobs - simplified to avoid database issues
        const mockJobs = [
            {
                id: 'job-1',
                contentId: 'question-1',
                contentType: 'question' as const,
                status: 'completed',
                createdAt: new Date(Date.now() - 60000).toISOString(),
                completedAt: new Date(Date.now() - 30000).toISOString(),
                seoData: {
                    meta_title: 'Best Answer: How to start a podcast?',
                    meta_description: 'Find the best answer to "How to start a podcast?" from our community experts.',
                    keywords: ['podcast', 'question', 'answer', 'community'],
                    faqs: [
                        {
                            question: 'How to start a podcast?',
                            answer: 'Community discussion about this topic.'
                        }
                    ]
                }
            },
            {
                id: 'job-2',
                contentId: 'article-1',
                contentType: 'article' as const,
                status: 'processing',
                createdAt: new Date(Date.now() - 120000).toISOString(),
                seoData: undefined
            },
            {
                id: 'job-3',
                contentId: 'poll-1',
                contentType: 'poll' as const,
                status: 'pending',
                createdAt: new Date(Date.now() - 180000).toISOString(),
                seoData: undefined
            }
        ];

        return NextResponse.json({
            success: true,
            data: mockJobs
        });
    } catch (error) {
        console.error('Error fetching SEO jobs:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch SEO jobs',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
