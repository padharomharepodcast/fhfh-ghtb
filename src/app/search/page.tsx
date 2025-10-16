'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { QuestionCard } from '@/components/qa/question-card';
import { ArticleCard } from '@/components/articles/article-card';
import { PollCard } from '@/components/polls/poll-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getQuestions, getArticles, getPolls } from '@/lib/database';
import { getCurrentAuthUser, onAuthStateChange, type FirebaseUser } from '@/lib/database';
import type { Question, Article, Poll } from '@/lib/types';
import { 
  Search, 
  MessageSquare, 
  FileText, 
  BarChart3,
  Eye
} from 'lucide-react';

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [searchQuery, setSearchQuery] = useState(query);
  const [sortBy, setSortBy] = useState('recent');
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [questionsData, articlesData, pollsData] = await Promise.all([
          getQuestions(),
          getArticles(),
          getPolls()
        ]);
        setQuestions(questionsData);
        setArticles(articlesData);
        setPolls(pollsData);
      } catch (error) {
        console.error('Failed to load search data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();

    const { data: { subscription } } = onAuthStateChange((firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Filter content based on search query
  const filterContent = (content: any[], type: string) => {
    if (!searchQuery.trim()) return content;
    
    const queryLower = searchQuery.toLowerCase();
    return content.filter(item => {
      switch (type) {
        case 'question':
          return item.title.toLowerCase().includes(queryLower) ||
                 item.tags.some((tag: any) => tag.name.toLowerCase().includes(queryLower));
        case 'article':
          return item.title.toLowerCase().includes(queryLower) ||
                 item.description.toLowerCase().includes(queryLower) ||
                 item.tags.some((tag: any) => tag.name.toLowerCase().includes(queryLower));
        case 'poll':
          return item.question.toLowerCase().includes(queryLower);
        default:
          return false;
      }
    });
  };

  const filteredQuestions = filterContent(questions, 'question');
  const filteredArticles = filterContent(articles, 'article');
  const filteredPolls = filterContent(polls, 'poll');

  // Combine all content for "all" tab
  const allContent = [
    ...filteredQuestions.map(q => ({ ...q, type: 'question' as const, createdAt: q.createdAt })),
    ...filteredArticles.map(a => ({ ...a, type: 'article' as const, createdAt: a.createdAt })),
    ...filteredPolls.map(p => ({ ...p, type: 'poll' as const, createdAt: p.createdAt }))
  ];

  // Sort content
  const sortContent = (content: any[]) => {
    switch (sortBy) {
      case 'popular':
        return [...content].sort((a, b) => {
          if (a.type === 'question') return b.upvotes - a.upvotes;
          if (a.type === 'article') return b.upvotes - a.upvotes;
          if (a.type === 'poll') return b.totalVotes - a.totalVotes;
          return 0;
        });
      case 'recent':
      default:
        return [...content].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  };

  const sortedAllContent = sortContent(allContent);
  const sortedQuestions = sortContent(filteredQuestions);
  const sortedArticles = sortContent(filteredArticles);
  const sortedPolls = sortContent(filteredPolls);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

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

  const getContentCount = (type: string) => {
    switch (type) {
      case 'question': return filteredQuestions.length;
      case 'article': return filteredArticles.length;
      case 'poll': return filteredPolls.length;
      default: return allContent.length;
    }
  };

  return (
    <MainLayout sidebar={<RightSidebar />}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-headline">Search Results</h1>
            <p className="text-muted-foreground mt-1">
              {searchQuery ? `Results for "${searchQuery}"` : 'Search across all content'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="outline" className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {getContentCount(activeTab)} {activeTab === 'all' ? 'items' : activeTab + 's'}
            </Badge>
          </div>
        </div>

        {/* Search Bar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="mr-2 h-5 w-5" />
              Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search questions, articles, polls..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <TabsList className="grid w-full grid-cols-4 md:w-[500px]">
              <TabsTrigger value="all" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                All
              </TabsTrigger>
              <TabsTrigger value="question" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Questions
              </TabsTrigger>
              <TabsTrigger value="article" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Articles
              </TabsTrigger>
              <TabsTrigger value="poll" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Polls
              </TabsTrigger>
            </TabsList>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              <div className="h-40 w-full bg-muted animate-pulse rounded-lg" />
              <div className="h-40 w-full bg-muted animate-pulse rounded-lg" />
              <div className="h-40 w-full bg-muted animate-pulse rounded-lg" />
            </div>
          ) : (
            <>
              <TabsContent value="all">
                <div className="space-y-4">
                  {sortedAllContent.length > 0 ? (
                    sortedAllContent.map(renderContentItem)
                  ) : (
                    <Card>
                      <CardContent className="text-center py-12">
                        <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No results found</h3>
                        <p className="text-muted-foreground">
                          {searchQuery ? `No content found for "${searchQuery}". Try different keywords.` : 'Enter a search term to find content.'}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="question">
                <div className="space-y-4">
                  {sortedQuestions.length > 0 ? (
                    sortedQuestions.map(renderContentItem)
                  ) : (
                    <Card>
                      <CardContent className="text-center py-12">
                        <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No questions found</h3>
                        <p className="text-muted-foreground">
                          {searchQuery ? `No questions found for "${searchQuery}".` : 'Enter a search term to find questions.'}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="article">
                <div className="space-y-4">
                  {sortedArticles.length > 0 ? (
                    sortedArticles.map(renderContentItem)
                  ) : (
                    <Card>
                      <CardContent className="text-center py-12">
                        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No articles found</h3>
                        <p className="text-muted-foreground">
                          {searchQuery ? `No articles found for "${searchQuery}".` : 'Enter a search term to find articles.'}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="poll">
                <div className="space-y-4">
                  {sortedPolls.length > 0 ? (
                    sortedPolls.map(renderContentItem)
                  ) : (
                    <Card>
                      <CardContent className="text-center py-12">
                        <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No polls found</h3>
                        <p className="text-muted-foreground">
                          {searchQuery ? `No polls found for "${searchQuery}".` : 'Enter a search term to find polls.'}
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
    </MainLayout>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <MainLayout sidebar={<RightSidebar />}>
        <div className="space-y-6">
          <div className="h-40 w-full bg-muted animate-pulse rounded-lg" />
          <div className="h-40 w-full bg-muted animate-pulse rounded-lg" />
          <div className="h-40 w-full bg-muted animate-pulse rounded-lg" />
        </div>
      </MainLayout>
    }>
      <SearchContent />
    </Suspense>
  );
}
