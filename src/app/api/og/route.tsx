import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const title = searchParams.get('title') || 'PodDB Community';
    const type = searchParams.get('type') || 'default';
    const description = searchParams.get('description') || '';

    // Different styling based on content type
    const getTypeColor = (type: string) => {
      switch (type) {
        case 'question':
          return '#3B82F6'; // Blue
        case 'article':
          return '#10B981'; // Green
        case 'poll':
          return '#F59E0B'; // Amber
        case 'profile':
          return '#8B5CF6'; // Purple
        default:
          return '#EF4444'; // Red
      }
    };

    const getTypeIcon = (type: string) => {
      switch (type) {
        case 'question':
          return '❓';
        case 'article':
          return '📝';
        case 'poll':
          return '📊';
        case 'profile':
          return '👤';
        default:
          return '🎙️';
      }
    };

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#0F172A',
            backgroundImage: 'linear-gradient(45deg, #0F172A 0%, #1E293B 100%)',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '40px',
            }}
          >
            <div
              style={{
                fontSize: '48px',
                marginRight: '20px',
              }}
            >
              🎙️
            </div>
            <div
              style={{
                fontSize: '36px',
                fontWeight: 'bold',
                color: '#FFFFFF',
                textAlign: 'center',
              }}
            >
              PodDB Community
            </div>
          </div>

          {/* Content Type Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: getTypeColor(type),
              padding: '12px 24px',
              borderRadius: '25px',
              marginBottom: '30px',
            }}
          >
            <span
              style={{
                fontSize: '24px',
                marginRight: '8px',
              }}
            >
              {getTypeIcon(type)}
            </span>
            <span
              style={{
                fontSize: '18px',
                fontWeight: '600',
                color: '#FFFFFF',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              {type}
            </span>
          </div>

          {/* Title */}
          <div
            style={{
              fontSize: '48px',
              fontWeight: 'bold',
              color: '#FFFFFF',
              textAlign: 'center',
              maxWidth: '900px',
              lineHeight: '1.2',
              marginBottom: description ? '20px' : '0',
            }}
          >
            {title}
          </div>

          {/* Description */}
          {description && (
            <div
              style={{
                fontSize: '24px',
                color: '#94A3B8',
                textAlign: 'center',
                maxWidth: '800px',
                lineHeight: '1.4',
              }}
            >
              {description}
            </div>
          )}

          {/* Footer */}
          <div
            style={{
              position: 'absolute',
              bottom: '40px',
              right: '40px',
              fontSize: '18px',
              color: '#64748B',
            }}
          >
            community.poddb.pro
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (error) {
    console.error('Error generating OG image:', error);
    return new Response('Failed to generate image', { status: 500 });
  }
}
