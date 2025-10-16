
'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuestionCard } from '@/components/qa/question-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Question } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { translateText } from '@/ai/flows/translate-text';
import { 
  MessageSquare, 
  TrendingUp, 
  Users, 
  Search, 
  Filter, 
  Plus,
  Clock,
  ThumbsUp,
  Eye,
  Tag
} from 'lucide-react';

function QuestionList({ questions, showStats = false }: { questions: Question[]; showStats?: boolean }) {
  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No questions found</h3>
          <p className="text-muted-foreground">Be the first to ask a question in this category!</p>
        </CardContent>
      </Card>
    );
  }

  if (showStats) {
    const totalUpvotes = questions.reduce((sum, q) => sum + q.upvotes, 0);
    const totalAnswers = questions.reduce((sum, q) => sum + q.answers.length, 0);
    const avgUpvotes = Math.round(totalUpvotes / questions.length);

    return (
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
              <MessageSquare className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{questions.length}</div>
              <p className="text-xs text-muted-foreground">Questions in this category</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Answers</CardTitle>
              <ThumbsUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalAnswers}</div>
              <p className="text-xs text-muted-foreground">Community responses</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Upvotes</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgUpvotes}</div>
              <p className="text-xs text-muted-foreground">Per question</p>
            </CardContent>
          </Card>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {questions.map((question) => (
            <QuestionCard
              key={question.id}
              id={question.id}
              title={question.title}
              author={question.author}
              createdAt={question.createdAt}
              upvotes={question.upvotes}
              downvotes={question.downvotes}
              tags={question.tags}
              answerCount={question.answers.length}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {questions.map((question) => (
        <QuestionCard
          key={question.id}
          id={question.id}
          title={question.title}
          author={question.author}
          createdAt={question.createdAt}
          upvotes={question.upvotes}
          downvotes={question.downvotes}
          tags={question.tags}
          answerCount={question.answers.length}
        />
      ))}
    </div>
  );
}

function LoadingState() {
    return (
        <div className="space-y-6">
            {/* Stats Loading */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
            </div>
            {/* Questions Loading */}
            <div className="space-y-4">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-40 w-full" />
            </div>
        </div>
    )
}

type HomePageClientProps = {
  allQuestions: Question[];
  popularQuestions: Question[];
  followingQuestions: Question[];
};

export function HomePageClient({ allQuestions, popularQuestions, followingQuestions }: HomePageClientProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [translations, setTranslations] = useState({
    home: 'Home',
    latest: 'Latest',
    popular: 'Popular',
    following: 'Following',
  });

  useEffect(() => {
    async function fetchTranslations() {
      const targetLanguage = 'Hindi';
      try {
        const [home, latest, popular, following] = await Promise.all([
          translateText({ text: 'Home', targetLanguage }),
          translateText({ text: 'Latest', targetLanguage }),
          translateText({ text: 'Popular', targetLanguage }),
          translateText({ text: 'Following', targetLanguage }),
        ]);
        setTranslations({
          home: home.translation,
          latest: latest.translation,
          popular: popular.translation,
          following: following.translation,
        });
      } catch (e) {
        console.error("Could not fetch translations", e);
      }
    }

    // fetchTranslations(); // Uncomment to enable translations
  }, []);

  const filteredQuestions = (questions: Question[]) => {
    if (!searchQuery) return questions;
    return questions.filter(q => 
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.tags.some(tag => tag.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  };

  const sortedQuestions = (questions: Question[]) => {
    const filtered = filteredQuestions(questions);
    switch (sortBy) {
      case 'popular':
        return [...filtered].sort((a, b) => b.upvotes - a.upvotes);
      case 'answers':
        return [...filtered].sort((a, b) => b.answers.length - a.answers.length);
      case 'recent':
      default:
        return [...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">{translations.home}</h1>
          <p className="text-muted-foreground mt-1">
            Discover and engage with the latest questions from the podcasting community
          </p>
        </div>
        <Button asChild>
          <a href="/ask?tab=question">
            <Plus className="mr-2 h-4 w-4" />
            Ask Question
          </a>
        </Button>
      </div>

      {/* Search and Filter Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Search className="mr-2 h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="answers">Most Answered</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {allQuestions.length} questions
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="latest" className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <TabsList className="grid w-full grid-cols-3 md:w-[400px]">
            <TabsTrigger value="latest" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {translations.latest}
            </TabsTrigger>
            <TabsTrigger value="popular" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              {translations.popular}
            </TabsTrigger>
            <TabsTrigger value="following" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              {translations.following}
            </TabsTrigger>
          </TabsList>
        </div>

        {isLoading ? (
          <LoadingState />
        ) : (
          <>
            <TabsContent value="latest">
              <QuestionList questions={sortedQuestions(allQuestions)} showStats={true} />
            </TabsContent>
            <TabsContent value="popular">
              <QuestionList questions={sortedQuestions(popularQuestions)} showStats={true} />
            </TabsContent>
            <TabsContent value="following">
              {followingQuestions.length > 0 ? (
                <QuestionList questions={sortedQuestions(followingQuestions)} showStats={true} />
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Not following anyone yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Follow users to see their questions in your personalized feed
                    </p>
                    <Button variant="outline">
                      <Users className="mr-2 h-4 w-4" />
                      Discover Users
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
