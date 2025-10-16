import { MainLayout } from '@/components/layout/main-layout';
import { getPolls, getRightSidebarData } from '@/lib/database';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { PollCard } from '@/components/polls/poll-card';
import { PollsPageClient } from '@/components/polls/polls-page-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Poll, User, Tag } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  Plus,
  Clock,
  TrendingUp,
  Users
} from 'lucide-react';
import Link from 'next/link';
import { generatePollsMetadata, generateBreadcrumbStructuredData } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generatePollsMetadata();

export default async function PollsPage() {
  let pollsData: Poll[] = [];

  try {
    console.log('🗳️ [Polls Page] Starting to fetch polls data...');
    pollsData = await getPolls();
    console.log('🗳️ [Polls Page] Fetched polls:', pollsData.length, 'polls');
    console.log('🗳️ [Polls Page] Polls data:', pollsData);
  } catch (error) {
    console.error("❌ [Polls Page] Failed to load polls page data:", error);
  }

  // Filter and sort polls
  const filteredPolls = pollsData.filter(poll => {
    // All polls are always active - no expiration
    return true;
  });

  // Create different content views
  const allPolls = [...filteredPolls].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const popularPolls = [...filteredPolls].sort((a, b) => b.totalVotes - a.totalVotes);
  
  const followingPolls = filteredPolls.filter(poll => 
    poll.author && (poll.author.id === 'user-2' || poll.author.id === 'user-3')
  );

  return (
    <>
      {/* Structured Data for Polls Page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbStructuredData([
            { name: 'Home', url: 'https://community.poddb.pro' },
            { name: 'Polls', url: 'https://community.poddb.pro/polls' }
          ]))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Community Polls",
            "description": "Polls and surveys from the podcast community",
            "url": "https://community.poddb.pro/polls",
            "numberOfItems": pollsData.length,
            "itemListElement": pollsData.slice(0, 20).map((poll, index) => ({
              "@type": "ListItem",
              "position": index + 1,
              "item": {
                "@type": "Question",
                "name": poll.question,
                "url": `https://community.poddb.pro/polls/${poll.id}`,
                "author": {
                  "@type": "Person",
                  "name": poll.author.name,
                  "url": `https://community.poddb.pro/profile/${poll.author.id}`
                },
                "dateCreated": poll.createdAt,
                "answerCount": poll.totalVotes
              }
            }))
          })
        }}
      />
      
      <MainLayout sidebar={<RightSidebar />}>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-h-[100px] md:min-h-[120px]">
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-2xl md:text-3xl font-bold font-headline">Community Polls</h1>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Share your opinion and see what the community thinks about podcasting topics
              </p>
            </div>
          </div>

          {/* Polls Content */}
          <Tabs defaultValue="latest" className="w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-6 min-h-[50px] md:min-h-[60px]">
              <TabsList className="grid w-full grid-cols-3 md:w-[400px] h-10 md:h-11">
                <TabsTrigger value="latest" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                  <Clock className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Latest</span>
                  <span className="sm:hidden">New</span>
                </TabsTrigger>
                <TabsTrigger value="popular" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                  <TrendingUp className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Popular</span>
                  <span className="sm:hidden">Hot</span>
                </TabsTrigger>
                <TabsTrigger value="following" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                  <Users className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Following</span>
                  <span className="sm:hidden">Feed</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="latest">
              {allPolls.length > 0 ? (
                <PollsPageClient polls={allPolls} />
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No polls found</h3>
                    <p className="text-muted-foreground mb-4">
                      Be the first to create a poll!
                    </p>
                    <Button asChild>
                      <Link href="/ask?tab=poll">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Poll
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="popular">
              {popularPolls.length > 0 ? (
                <PollsPageClient polls={popularPolls} />
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No popular polls</h3>
                    <p className="text-muted-foreground">
                      Popular polls will appear here based on community engagement
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="following">
              {followingPolls.length > 0 ? (
                <PollsPageClient polls={followingPolls} />
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Not following anyone yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Follow users to see their polls in your personalized feed
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </MainLayout>
    </>
  );
}