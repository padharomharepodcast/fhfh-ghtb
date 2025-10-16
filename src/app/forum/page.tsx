import { MainLayout } from '@/components/layout/main-layout';
import { getQuestions, getRightSidebarData } from '@/lib/database';
import { RightSidebar } from '@/components/layout/right-sidebar';
import type { Tag, User, Question } from '@/lib/types';
import { ForumPageClient } from '@/components/qa/forum-page-client';
import { generateForumMetadata, generateForumStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateForumMetadata();

export default async function ForumPage() {
  let questionsData: Question[] = [];
  let sidebarData: { trendingTags: Tag[]; usersToFollow: User[] } = { trendingTags: [], usersToFollow: [] };

  try {
    [questionsData, sidebarData] = await Promise.all([
      getQuestions(),
      getRightSidebarData(),
    ]);
  } catch (error) {
    console.error("Failed to load forum page data:", error);
    // Render the page with empty data if the database fails
  }
  
  const popular = [...questionsData].sort((a, b) => b.upvotes - a.upvotes);
  
  // Ensure author is not null before accessing its properties
  const following = questionsData.filter(q => q.author && (q.author.id === 'user-2' || q.author.id === 'user-3'));

  return (
    <>
      {/* Structured Data for Forum */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateForumStructuredData(questionsData))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbStructuredData([
            { name: 'Home', url: 'https://community.poddb.pro' },
            { name: 'Forum', url: 'https://community.poddb.pro/forum' }
          ]))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": "Podcast Community Forum",
            "description": "Join discussions, ask questions, and share knowledge with the podcast community",
            "url": "https://community.poddb.pro/forum",
            "mainEntity": {
              "@type": "ItemList",
              "name": "Community Questions",
              "numberOfItems": questionsData.length,
              "itemListElement": questionsData.slice(0, 20).map((question, index) => ({
                "@type": "ListItem",
                "position": index + 1,
                "item": {
                  "@type": "Question",
                  "name": question.title,
                  "text": question.content,
                  "url": `https://community.poddb.pro/question/${question.id}`,
                  "author": {
                    "@type": "Person",
                    "name": question.author.name
                  },
                  "dateCreated": question.createdAt,
                  "answerCount": question.answers.length
                }
              }))
            }
          })
        }}
      />
      
      <MainLayout sidebar={<RightSidebar trendingTags={sidebarData.trendingTags} usersToFollow={sidebarData.usersToFollow} />}>
        <ForumPageClient 
          allQuestions={questionsData}
          popularQuestions={popular}
          followingQuestions={following}
        />
      </MainLayout>
    </>
  );
}
