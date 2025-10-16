import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { podcastKeywords, generateKeywordStructuredData } from '@/lib/podcast-keywords';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  Users, 
  TrendingUp, 
  Star, 
  Clock, 
  ThumbsUp,
  Share2,
  Bookmark,
  Search,
  Filter,
  Calendar,
  Eye,
  Heart
} from 'lucide-react';

interface KeywordPageProps {
  params: {
    slug: string;
  };
}

// Generate static params for all keyword pages
export async function generateStaticParams() {
  return podcastKeywords.map((keyword) => ({
    slug: keyword.url.replace('/', ''),
  }));
}

// Find keyword data by slug
function findKeywordBySlug(slug: string) {
  return podcastKeywords.find(keyword => 
    keyword.url.replace('/', '') === slug
  );
}

// Generate metadata for each keyword page
export async function generateMetadata({ params }: KeywordPageProps): Promise<Metadata> {
  const keyword = findKeywordBySlug(params.slug);
  
  if (!keyword) {
    return {
      title: 'Page Not Found',
      description: 'The requested page could not be found.',
    };
  }

  return {
    title: keyword.title,
    description: keyword.description,
    keywords: [
      keyword.keyword,
      'podcast community',
      'podcast discussion',
      'podcast forum',
      'podcast platform',
      'podcast network',
      'podcast directory',
      'podcast reviews',
      'podcast recommendations',
      'podcast discovery',
      'podcast sharing',
      'podcast listening',
      'podcast creators',
      'podcast hosting',
      'podcast equipment',
      'podcast marketing',
      'podcast analytics',
      'podcast monetization',
      'podcast editing',
      'podcast interviews',
      'podcast storytelling',
      'podcast branding',
      'podcast distribution',
      'podcast promotion',
      'podcast collaboration',
      'podcast trends',
      'podcast technology',
      'podcast industry',
      'podcast audience',
      'podcast content'
    ],
    authors: [{ name: 'PodDB Community' }],
    creator: 'PodDB Community',
    publisher: 'PodDB Community',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL('https://community.poddb.pro'),
    alternates: {
      canonical: `https://community.poddb.pro${keyword.url}`,
    },
    openGraph: {
      title: keyword.title,
      description: keyword.description,
      url: `https://community.poddb.pro${keyword.url}`,
      siteName: 'PodDB Community',
      images: [
        {
          url: `https://community.poddb.pro/api/og?title=${encodeURIComponent(keyword.title)}&description=${encodeURIComponent(keyword.description)}`,
          width: 1200,
          height: 630,
          alt: keyword.title,
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: keyword.title,
      description: keyword.description,
      images: [`https://community.poddb.pro/api/og?title=${encodeURIComponent(keyword.title)}&description=${encodeURIComponent(keyword.description)}`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: 'your-google-verification-code',
    },
  };
}

export default function KeywordPage({ params }: KeywordPageProps) {
  const keyword = findKeywordBySlug(params.slug);
  
  if (!keyword) {
    notFound();
  }

  const structuredData = generateKeywordStructuredData(
    keyword.keyword,
    keyword.title,
    keyword.description,
    keyword.url
  );

  // Mock data for demonstration
  const mockDiscussions = [
    {
      id: 1,
      title: `Best ${keyword.keyword} practices for beginners`,
      author: 'PodcastPro',
      replies: 24,
      views: 156,
      likes: 18,
      time: '2 hours ago',
      tags: ['beginner', 'tips', 'guide']
    },
    {
      id: 2,
      title: `How to find the perfect ${keyword.keyword} for your needs`,
      author: 'AudioExpert',
      replies: 31,
      views: 203,
      likes: 25,
      time: '4 hours ago',
      tags: ['recommendations', 'review', 'comparison']
    },
    {
      id: 3,
      title: `${keyword.keyword} trends in 2024`,
      author: 'TrendWatcher',
      replies: 19,
      views: 189,
      likes: 22,
      time: '6 hours ago',
      tags: ['trends', '2024', 'industry']
    },
    {
      id: 4,
      title: `My experience with different ${keyword.keyword} options`,
      author: 'UserReviewer',
      replies: 15,
      views: 134,
      likes: 12,
      time: '8 hours ago',
      tags: ['experience', 'review', 'personal']
    },
    {
      id: 5,
      title: `${keyword.keyword} vs alternatives - which is better?`,
      author: 'ComparisonGuru',
      replies: 28,
      views: 167,
      likes: 20,
      time: '10 hours ago',
      tags: ['comparison', 'alternatives', 'analysis']
    }
  ];

  const mockStats = {
    totalDiscussions: 1247,
    activeUsers: 342,
    totalViews: 15678,
    averageRating: 4.8
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
            <a href="/" className="hover:text-foreground">Home</a>
            <span>/</span>
            <span className="text-foreground font-medium">{keyword.keyword}</span>
          </nav>

          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {keyword.keyword}
              </Badge>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{mockStats.activeUsers} active users</span>
              </div>
            </div>
            
            <h1 className="text-4xl font-bold mb-4">{keyword.title}</h1>
            <p className="text-xl text-muted-foreground mb-6">{keyword.description}</p>
            
            <div className="flex flex-wrap gap-4 mb-6">
              <Button size="lg" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Start Discussion
              </Button>
              <Button variant="outline" size="lg" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Search Topics
              </Button>
              <Button variant="outline" size="lg" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filter Posts
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{mockStats.totalDiscussions}</p>
                    <p className="text-sm text-muted-foreground">Total Discussions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">{mockStats.activeUsers}</p>
                    <p className="text-sm text-muted-foreground">Active Users</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Eye className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="text-2xl font-bold">{mockStats.totalViews.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Views</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Star className="h-8 w-8 text-yellow-500" />
                  <div>
                    <p className="text-2xl font-bold">{mockStats.averageRating}</p>
                    <p className="text-sm text-muted-foreground">Average Rating</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Discussions List */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Latest Discussions</h2>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Trending
                  </Button>
                  <Button variant="outline" size="sm">
                    <Clock className="h-4 w-4 mr-2" />
                    Recent
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {mockDiscussions.map((discussion) => (
                  <Card key={discussion.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-lg font-semibold hover:text-blue-600 cursor-pointer">
                          {discussion.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Bookmark className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span>by {discussion.author}</span>
                        <span>{discussion.time}</span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-1">
                          <MessageSquare className="h-4 w-4" />
                          <span>{discussion.replies} replies</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          <span>{discussion.views} views</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <ThumbsUp className="h-4 w-4" />
                          <span>{discussion.likes} likes</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {discussion.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Popular Tags */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Popular Tags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {['beginner', 'tips', 'guide', 'review', 'comparison', 'trends', 'industry', 'tools', 'equipment', 'marketing'].map((tag) => (
                      <Badge key={tag} variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Related Topics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Related Topics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {podcastKeywords
                      .filter(k => k.keyword !== keyword.keyword)
                      .slice(0, 5)
                      .map((relatedKeyword) => (
                        <a
                          key={relatedKeyword.keyword}
                          href={relatedKeyword.url}
                          className="block p-3 rounded-lg border hover:bg-muted transition-colors"
                        >
                          <h4 className="font-medium text-sm">{relatedKeyword.keyword}</h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {relatedKeyword.description.substring(0, 80)}...
                          </p>
                        </a>
                      ))}
                  </div>
                </CardContent>
              </Card>

              {/* Community Guidelines */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Community Guidelines
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p>• Be respectful and constructive</p>
                    <p>• Stay on topic</p>
                    <p>• Share valuable insights</p>
                    <p>• Help fellow community members</p>
                    <p>• Follow our content policies</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </MainLayout>
    </>
  );
}
