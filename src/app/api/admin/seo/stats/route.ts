import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        // Mock SEO stats - simplified to avoid database issues
        const seoStats = {
            totalGenerated: 150, // Mock data
            pendingJobs: 5,
            completedJobs: 140,
            failedJobs: 5,
            averageScore: 8.5,
            totalCost: 45.67
        };

        return NextResponse.json({
            success: true,
            data: seoStats
        });
    } catch (error) {
        console.error('Error fetching SEO stats:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to fetch SEO stats',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
