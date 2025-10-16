'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuestionCard } from '@/components/qa/question-card';
import { ArticleCard } from '@/components/articles/article-card';
import { PollCard } from '@/components/polls/poll-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Question, Article, Poll } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { getSuggestionsForUser } from '@/lib/suggestions';
import { useAuth } from '@/contexts/auth-context';
import { 
  Home,
  Clock,
  TrendingUp,
  Users,
  Sparkles
} from 'lucide-react';

type ContentItem = (Question | Article | Poll) & { contentType: 'question' | 'article' | 'poll' };

type HomePageClientProps = {
  allQuestions: Question[];
  allArticles: Article[];
  allPolls: Poll[];
  popularQuestions: Question[];
  popularArticles: Article[];
  popularPolls: Poll[];
  followingQuestions: Question[];
  followingArticles: Article[];
  followingPolls: Poll[];
};

export function HomePageClient({ 
  allQuestions, 
  allArticles, 
  allPolls,
  popularQuestions,
  popularArticles,
  popularPolls,
  followingQuestions,
  followingArticles,
  followingPolls
}: HomePageClientProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<ContentItem[]>([]);

  useEffect(() => {
    async function fetchSuggestions() {
      if (user && user.id) {
        setIsLoading(true);
        const userSuggestions = await getSuggestionsForUser(user.id);
        setSuggestions(userSuggestions);
        setIsLoading(false);
      }
    }
    fetchSuggestions();
  }, [user]);

  // Combine content by type
  const combineContent = (questions: Question[], articles: Article[], polls: Poll[]) => {
    return [
      ...questions.map(q => ({ ...q, type: 'question' as const, createdAt: q.createdAt })),
      ...articles.map(a => ({ ...a, type: 'article' as const, createdAt: a.createdAt })),
      ...polls.map(p => ({ ...p, type: 'poll' as const, createdAt: p.createdAt }))
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const allContent = combineContent(allQuestions, allArticles, allPolls);
  const popularContent = combineContent(popularQuestions, popularArticles, popularPolls);
  const followingContent = combineContent(followingQuestions, followingArticles, followingPolls);

  const renderContentItem = (item: any) => {
    switch (item.type) {
      case 'question':
        return (
          <QuestionCard
            key={`question-${item.id}`}
            id={item.id}
            title={item.title}
            author={item.author}
            createdAt={item.createdAt}
            upvotes={item.upvotes}
            downvotes={item.downvotes}
            tags={item.tags}
            answerCount={item.answers.length}
            user={user}
          />
        );
      case 'article':
        return (
          <ArticleCard
            key={`article-${item.id}`}
            article={item}
            user={user}
          />
        );
      case 'poll':
        return (
          <PollCard
            key={`poll-${item.id}`}
            poll={item}
            user={user}
          />
        );
      default:
        return null;
    }
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-h-[100px] md:min-h-[120px]">
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-2xl md:text-3xl font-bold font-headline">Welcome to PodDB Community</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            The official podcast community platform - Connect, learn, and grow with fellow podcasters, discover trending content, and share your expertise in the world of podcasting
          </p>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="latest" className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-6 min-h-[50px] md:min-h-[60px]">
          <TabsList className="grid w-full grid-cols-4 md:w-[500px] h-10 md:h-11">
            <TabsTrigger value="for-you" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Sparkles className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">For You</span>
              <span className="sm:hidden">For You</span>
            </TabsTrigger>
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

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <>
            <TabsContent value="latest">
              <div className="space-y-3 md:space-y-4">
                {allContent.length > 0 ? (
                  allContent.map(renderContentItem)
                ) : (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No content yet</h3>
                      <p className="text-muted-foreground">
                        Be the first to share something with the community!
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
            <TabsContent value="popular">
              <div className="space-y-3 md:space-y-4">
                {popularContent.length > 0 ? (
                  popularContent.map(renderContentItem)
                ) : (
                  <Card>
                    <CardContent className="text-center py-12">
                      <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No popular content</h3>
                      <p className="text-muted-foreground">
                        Popular content will appear here based on community engagement
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
            <TabsContent value="following">
              {followingContent.length > 0 ? (
                <div className="space-y-3 md:space-y-4">
                  {followingContent.map(renderContentItem)}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Not following anyone yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Follow users to see their content in your personalized feed
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="for-you">
              <div className="space-y-3 md:space-y-4">
                {suggestions.length > 0 ? (
                  suggestions.map(renderContentItem)
                ) : (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No suggestions for you yet</h3>
                      <p className="text-muted-foreground">
                        Interact with content to get personalized recommendations.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
