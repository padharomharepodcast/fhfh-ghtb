import { getArticleById, getCommentsByContent, getRightSidebarData } from '@/lib/database';
import { MainLayout } from '@/components/layout/main-layout';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { ArticlePageClient } from '@/components/articles/article-page-client';
import { notFound } from 'next/navigation';
import { generateArticleMetadata, generateArticleStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticleById(id);
  
  if (!article) {
    return {
      title: 'Article Not Found | PodDB Community',
      description: 'The article you are looking for could not be found.',
    };
  }
  
  return generateArticleMetadata(article);
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let article = null;
  let sidebarData: { trendingTags: any[]; usersToFollow: any[] } = { trendingTags: [], usersToFollow: [] };
  let comments: any[] = [];

  try {
    [article, sidebarData, comments] = await Promise.all([
      getArticleById(id),
      getRightSidebarData(),
      getCommentsByContent('articles', id),
    ]);
  } catch (error) {
    console.error("Failed to load article data:", error);
  }

  if (!article) {
    notFound();
  }

  return (
    <>
      {/* Structured Data for Article */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateArticleStructuredData(article))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbStructuredData([
            { name: 'Home', url: 'https://community.poddb.pro' },
            { name: 'Articles', url: 'https://community.poddb.pro/articles' },
            { name: article.title, url: `https://community.poddb.pro/articles/${article.id}` }
          ]))
        }}
      />
      
      <MainLayout sidebar={<RightSidebar trendingTags={sidebarData.trendingTags} usersToFollow={sidebarData.usersToFollow} />}>
        <ArticlePageClient article={article} comments={comments} articleId={id} />
      </MainLayout>
    </>
  );
}
