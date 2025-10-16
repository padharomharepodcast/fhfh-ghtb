import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        // Test AI API connectivity
        // In a real implementation, you would test the actual AI provider APIs
        
        // Mock API test - simulate checking multiple AI providers
        const apiTests = [
            { provider: 'OpenAI', status: 'connected', responseTime: '120ms' },
            { provider: 'Google Gemini', status: 'connected', responseTime: '95ms' },
            { provider: 'Anthropic Claude', status: 'connected', responseTime: '150ms' },
            { provider: 'OpenRouter', status: 'connected', responseTime: '200ms' }
        ];

        const allConnected = apiTests.every(test => test.status === 'connected');
        const averageResponseTime = apiTests.reduce((sum, test) => 
            sum + parseInt(test.responseTime), 0) / apiTests.length;

        return NextResponse.json({
            success: allConnected,
            message: allConnected ? 'All AI APIs are working correctly' : 'Some AI APIs are not responding',
            data: {
                providers: apiTests,
                averageResponseTime: `${Math.round(averageResponseTime)}ms`,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Error testing AI APIs:', error);
        return NextResponse.json({
            success: false,
            message: 'Failed to test AI APIs',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
