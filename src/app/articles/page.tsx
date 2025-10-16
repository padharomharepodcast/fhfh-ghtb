import { MainLayout } from '@/components/layout/main-layout';
import { getArticles, getRightSidebarData } from '@/lib/database';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { ArticleCard } from '@/components/articles/article-card';
import { ArticlesPageClient } from '@/components/articles/articles-page-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Plus, 
  Clock, 
  TrendingUp,
  Users
} from 'lucide-react';
import type { Article, User, Tag } from '@/lib/types';
import Link from 'next/link';
import { generateArticlesMetadata, generateBreadcrumbStructuredData } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateArticlesMetadata();

export default async function ArticlesPage() {
  let articlesData: Article[] = [];
  let sidebarData: { trendingTags: Tag[]; usersToFollow: User[] } = { trendingTags: [], usersToFollow: [] };

  try {
    [articlesData, sidebarData] = await Promise.all([
      getArticles(),
      getRightSidebarData(),
    ]);
  } catch (error) {
    console.error("Failed to load articles page data:", error);
  }

  // Create different content views
  const allArticles = [...articlesData].sort((a, b) => {
    return new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime();
  });

  const popularArticles = [...articlesData].sort((a, b) => b.upvotes - a.upvotes);
  
  const followingArticles = articlesData.filter(article => 
    article.author && (article.author.id === 'user-2' || article.author.id === 'user-3')
  );

  return (
    <>
      {/* Structured Data for Articles Page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbStructuredData([
            { name: 'Home', url: 'https://community.poddb.pro' },
            { name: 'Articles', url: 'https://community.poddb.pro/articles' }
          ]))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Podcast Articles & Guides",
            "description": "Expert articles and guides on podcasting from the community",
            "url": "https://community.poddb.pro/articles",
            "numberOfItems": articlesData.length,
            "itemListElement": articlesData.slice(0, 20).map((article, index) => ({
              "@type": "ListItem",
              "position": index + 1,
              "item": {
                "@type": "Article",
                "headline": article.title,
                "description": article.description,
                "url": `https://community.poddb.pro/articles/${article.id}`,
                "author": {
                  "@type": "Person",
                  "name": article.author.name,
                  "url": `https://community.poddb.pro/profile/${article.author.id}`
                },
                "datePublished": article.createdAt,
                "articleSection": article.type,
                "keywords": article.tags.map(tag => tag.name).join(', ')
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
              <h1 className="text-2xl md:text-3xl font-bold font-headline">Podcasting Articles</h1>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Your one-stop destination for quality podcasting articles, tools, and guides
              </p>
            </div>
          </div>

          {/* Articles Tabs */}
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
              {allArticles.length > 0 ? (
                <ArticlesPageClient articles={allArticles} />
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No articles found</h3>
                    <p className="text-muted-foreground mb-4">
                      Be the first to write an article!
                    </p>
                    <Button asChild>
                      <Link href="/ask?tab=article">
                        <Plus className="mr-2 h-4 w-4" />
                        Write Article
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="popular">
              {popularArticles.length > 0 ? (
                <ArticlesPageClient articles={popularArticles} />
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No popular articles</h3>
                    <p className="text-muted-foreground">
                      Popular articles will appear here based on community engagement
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="following">
              {followingArticles.length > 0 ? (
                <ArticlesPageClient articles={followingArticles} />
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Not following anyone yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Follow users to see their articles in your personalized feed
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