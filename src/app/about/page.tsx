import { Metadata } from 'next';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Mic, 
  Users, 
  Database, 
  Globe, 
  Target, 
  Heart, 
  TrendingUp, 
  MessageSquare,
  FileText,
  BarChart3,
  Shield,
  Zap,
  Award,
  Lightbulb
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'About PodDB Community - The Official Podcast Community Platform',
  description: 'Learn about PodDB Community, the official community platform of PodDB Pro - the leading podcast database company. Connect with podcast industry professionals and enthusiasts.',
  keywords: [
    'PodDB Community',
    'PodDB Pro',
    'podcast community',
    'podcast database',
    'podcast industry',
    'podcast professionals',
    'podcast platform',
    'podcast networking',
    'podcast creators',
    'podcast tools',
    'podcast resources'
  ],
  openGraph: {
    title: 'About PodDB Community - The Official Podcast Community Platform',
    description: 'Learn about PodDB Community, the official community platform of PodDB Pro - the leading podcast database company.',
    url: 'https://community.poddb.pro/about',
    type: 'website',
    images: [{
      url: '/api/og?title=About PodDB Community&type=default',
      width: 1200,
      height: 630,
      alt: 'About PodDB Community',
    }],
  },
  twitter: {
    title: 'About PodDB Community - The Official Podcast Community Platform',
    description: 'Learn about PodDB Community, the official community platform of PodDB Pro - the leading podcast database company.',
    images: ['/api/og?title=About PodDB Community&type=default'],
  },
  alternates: {
    canonical: '/about',
  },
};

export default function AboutPage() {
  return (
    <>
      {/* Structured Data for About Page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "name": "About PodDB Community",
            "description": "Learn about PodDB Community, the official community platform of PodDB Pro - the leading podcast database company.",
            "url": "https://community.poddb.pro/about",
            "mainEntity": {
              "@type": "Organization",
              "name": "PodDB Community",
              "description": "The official community platform for podcasters worldwide",
              "url": "https://community.poddb.pro",
              "foundingDate": "2024",
              "sameAs": [
                "https://twitter.com/poddbcommunity",
                "https://facebook.com/poddbcommunity",
                "https://linkedin.com/company/poddb-community"
              ]
            }
          })
        }}
      />
      
      <MainLayout>
        <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Mic className="h-12 w-12 text-accent mr-4" />
            <h1 className="text-4xl font-bold font-headline">About PodDB Community</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The official community platform of PodDB Pro - connecting podcast industry professionals and enthusiasts worldwide.
          </p>
          <Badge variant="outline" className="text-sm mt-4">
            Powered by PodDB Pro
          </Badge>
        </div>

        {/* Company Overview Alert */}
        <Alert className="mb-8">
          <Database className="h-4 w-4" />
          <AlertDescription>
            <strong>PodDB Pro</strong> is a leading podcast database company that provides comprehensive podcast data, analytics, and industry insights. 
            PodDB Community is our official platform for the podcast industry to connect, learn, and grow together.
          </AlertDescription>
        </Alert>

        {/* What is PodDB Community */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Globe className="h-5 w-5 mr-2" />
              What is PodDB Community?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              PodDB Community is the official community platform of PodDB Pro, designed specifically for podcast industry professionals, 
              creators, and enthusiasts. We provide a comprehensive space where the podcast community can connect, share knowledge, 
              and collaborate on industry-related topics.
            </p>
            <p className="text-muted-foreground">
              As part of the PodDB Pro ecosystem, we leverage our extensive podcast database and industry expertise to create 
              meaningful connections and valuable discussions within the podcasting world.
            </p>
          </CardContent>
        </Card>

        {/* Our Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                To create the world's most comprehensive and engaging community platform for podcast industry professionals, 
                fostering knowledge sharing, collaboration, and innovation in the podcasting space.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Heart className="h-5 w-5 mr-2" />
                Our Vision
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                To be the central hub where podcast creators, industry professionals, and enthusiasts come together to 
                shape the future of podcasting through meaningful connections and shared expertise.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* What We Offer */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Zap className="h-5 w-5 mr-2" />
              What We Offer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MessageSquare className="h-5 w-5 text-accent mt-1" />
                  <div>
                    <h4 className="font-semibold">Community Forum</h4>
                    <p className="text-sm text-muted-foreground">
                      Ask questions, share insights, and get expert advice from podcast industry professionals.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <FileText className="h-5 w-5 text-accent mt-1" />
                  <div>
                    <h4 className="font-semibold">Expert Articles</h4>
                    <p className="text-sm text-muted-foreground">
                      Access in-depth articles and guides written by industry experts and successful podcasters.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <BarChart3 className="h-5 w-5 text-accent mt-1" />
                  <div>
                    <h4 className="font-semibold">Industry Polls</h4>
                    <p className="text-sm text-muted-foreground">
                      Participate in polls and surveys to understand industry trends and community opinions.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Users className="h-5 w-5 text-accent mt-1" />
                  <div>
                    <h4 className="font-semibold">Professional Network</h4>
                    <p className="text-sm text-muted-foreground">
                      Connect with podcast creators, producers, marketers, and industry professionals.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <TrendingUp className="h-5 w-5 text-accent mt-1" />
                  <div>
                    <h4 className="font-semibold">Industry Insights</h4>
                    <p className="text-sm text-muted-foreground">
                      Stay updated with the latest trends, technologies, and opportunities in podcasting.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-accent mt-1" />
                  <div>
                    <h4 className="font-semibold">Trusted Platform</h4>
                    <p className="text-sm text-muted-foreground">
                      Built by PodDB Pro with industry expertise and commitment to quality content.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About PodDB Pro */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="h-5 w-5 mr-2" />
              About PodDB Pro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              <strong><a href="https://poddb.pro" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">PodDB Pro</a></strong> is a leading podcast database company that has been at the forefront of podcast industry data and analytics. 
              Our comprehensive database contains information about millions of podcasts, episodes, and industry metrics.
            </p>
            <p className="text-muted-foreground">
              With years of experience in the podcast industry, <a href="https://poddb.pro" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">PodDB Pro</a> has built trusted relationships with podcast creators, 
              networks, and industry professionals worldwide. Our data-driven approach and industry expertise make us a reliable 
              source for podcast insights and analytics.
            </p>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Fun Fact:</strong> You can find <a href="https://poddb.pro" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">PodDB Pro</a> on Google and other search engines, where we're recognized as a 
                trusted source for podcast industry data and insights.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Our Values */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 mr-2" />
              Our Values
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-accent/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="h-6 w-6 text-accent" />
                </div>
                <h4 className="font-semibold mb-2">Community First</h4>
                <p className="text-sm text-muted-foreground">
                  We prioritize the needs and growth of our community members above all else.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-accent/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Lightbulb className="h-6 w-6 text-accent" />
                </div>
                <h4 className="font-semibold mb-2">Innovation</h4>
                <p className="text-sm text-muted-foreground">
                  We continuously innovate to provide the best tools and experiences for our community.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-accent/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <h4 className="font-semibold mb-2">Trust & Quality</h4>
                <p className="text-sm text-muted-foreground">
                  We maintain the highest standards of trust, quality, and professionalism in everything we do.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Join Our Community */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mic className="h-5 w-5 mr-2" />
              Join Our Community
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Whether you're a seasoned podcast professional, an aspiring creator, or simply passionate about podcasting, 
              PodDB Community welcomes you. Join thousands of industry professionals who are already part of our growing community.
            </p>
            <div className="bg-accent/10 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Ready to Get Started?</h4>
              <p className="text-sm text-muted-foreground">
                Create your account today and start connecting with the podcast community. Share your expertise, 
                ask questions, and be part of the conversation that's shaping the future of podcasting.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="h-5 w-5 mr-2" />
              Get in Touch
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Have questions about PodDB Community or want to learn more about PodDB Pro? We'd love to hear from you:
            </p>
            <div className="space-y-2">
              <p className="text-sm"><strong>Community Support:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Business Inquiries:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Partnership Opportunities:</strong> support@poddb.pro</p>
            </div>
          </CardContent>
        </Card>

        {/* Footer Note */}
        <div className="text-center text-sm text-muted-foreground border-t pt-6 mt-8">
          <p>
            PodDB Community is proudly powered by <a href="https://poddb.pro" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">PodDB Pro</a> - the leading podcast database company. 
            Join us in building the future of podcasting together.
          </p>
        </div>
      </div>
    </MainLayout>
    </>
  );
}
