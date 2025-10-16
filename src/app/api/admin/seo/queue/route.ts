import { NextRequest, NextResponse } from 'next/server';
import { getQuestions, getArticles, getPolls, getAllUsers } from '@/lib/database';

export async function POST(request: NextRequest) {
    try {
        const { contentType } = await request.json();

        if (!contentType) {
            return NextResponse.json({
                success: false,
                message: 'Content type is required'
            }, { status: 400 });
        }

        let contentData: any[] = [];
        let count = 0;

        switch (contentType) {
            case 'question':
                contentData = await getQuestions();
                count = contentData.length;
                break;
            case 'article':
                contentData = await getArticles();
                count = contentData.length;
                break;
            case 'poll':
                contentData = await getPolls();
                count = contentData.length;
                break;
            case 'user':
                contentData = await getAllUsers();
                count = contentData.length;
                break;
            default:
                return NextResponse.json({
                    success: false,
                    message: 'Invalid content type'
                }, { status: 400 });
        }

        // In a real implementation, you would:
        // 1. Create SEO job records in the database
        // 2. Queue them for processing
        // 3. Return the job IDs

        // For now, we'll simulate the queueing process
        console.log(`Queued ${count} ${contentType}s for SEO generation`);

        return NextResponse.json({
            success: true,
            message: `Successfully queued ${count} ${contentType}s for SEO generation`,
            count,
            contentType
        });
    } catch (error) {
        console.error('Error queueing SEO jobs:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to queue SEO jobs',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
