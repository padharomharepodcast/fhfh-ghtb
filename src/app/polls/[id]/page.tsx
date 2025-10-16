import { MainLayout } from '@/components/layout/main-layout';
import { getPollById, getRightSidebarData, getCommentsByContent } from '@/lib/database';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { Separator } from '@/components/ui/separator';
import type { Tag, User } from '@/lib/types';
import { PollDetailClient } from '@/components/polls/poll-detail-client';
import { CommentsSection } from '@/components/comments/comments-section';
import { generatePollMetadata, generatePollStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const poll = await getPollById(id);
  
  if (!poll) {
    return {
      title: 'Poll Not Found | PodDB Community',
      description: 'The poll you are looking for could not be found.',
    };
  }
  
  return generatePollMetadata(poll);
}

export default async function PollDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let pollData = null;
  let sidebarData: { trendingTags: Tag[]; usersToFollow: User[] } = { trendingTags: [], usersToFollow: [] };
  let comments: any[] = [];

  try {
    [pollData, sidebarData, comments] = await Promise.all([
      getPollById(id),
      getRightSidebarData(),
      getCommentsByContent('polls', id),
    ]);
  } catch (error) {
    console.error("Failed to load poll data:", error);
    // Render the page with empty data if the database fails
  }

  if (!pollData) {
    return (
      <MainLayout sidebar={<RightSidebar trendingTags={sidebarData.trendingTags} usersToFollow={sidebarData.usersToFollow} />}>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold mb-4">Poll Not Found</h1>
          <p className="text-muted-foreground">The poll you're looking for doesn't exist or has been removed.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <>
      {/* Structured Data for Poll */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generatePollStructuredData(pollData))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbStructuredData([
            { name: 'Home', url: 'https://community.poddb.pro' },
            { name: 'Polls', url: 'https://community.poddb.pro/polls' },
            { name: pollData.question, url: `https://community.poddb.pro/polls/${pollData.id}` }
          ]))
        }}
      />
      
      <MainLayout sidebar={<RightSidebar trendingTags={sidebarData.trendingTags} usersToFollow={sidebarData.usersToFollow} />}>
        <div className="space-y-6">
          <PollDetailClient poll={pollData} />
          
          {/* Comments Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold font-headline">
                Comments
              </h2>
            </div>
            
            <CommentsSection 
              initialComments={comments}
              contentType="polls"
              contentId={id}
            />
          </div>
        </div>
      </MainLayout>
    </>
  );
}
