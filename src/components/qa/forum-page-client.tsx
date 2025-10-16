'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuestionCard } from '@/components/qa/question-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Question } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { translateText } from '@/ai/flows/translate-text';
import { getCurrentAuthUser, onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { 
  MessageSquare, 
  TrendingUp, 
  Users, 
  Clock
} from 'lucide-react';

function QuestionList({ questions, user }: { questions: Question[]; user: FirebaseUser | null }) {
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

  return (
    <div className="space-y-3 md:space-y-4">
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
          user={user}
        />
      ))}
    </div>
  );
}

function LoadingState() {
    return (
        <div className="space-y-6">
            {/* Questions Loading */}
            <div className="space-y-4">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-40 w-full" />
            </div>
        </div>
    )
}

type ForumPageClientProps = {
  allQuestions: Question[];
  popularQuestions: Question[];
  followingQuestions: Question[];
};

export function ForumPageClient({ allQuestions, popularQuestions, followingQuestions }: ForumPageClientProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [translations, setTranslations] = useState({
    forum: 'Forum',
    latest: 'Latest',
    popular: 'Popular',
    following: 'Following',
  });

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    async function fetchTranslations() {
      const targetLanguage = 'Hindi';
      try {
        const [forum, latest, popular, following] = await Promise.all([
          translateText({ text: 'Forum', targetLanguage }),
          translateText({ text: 'Latest', targetLanguage }),
          translateText({ text: 'Popular', targetLanguage }),
          translateText({ text: 'Following', targetLanguage }),
        ]);
        setTranslations({
          forum: forum.translation,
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
    return questions;
  };

  const sortedQuestions = (questions: Question[]) => {
    const filtered = filteredQuestions(questions);
    return [...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-h-[100px] md:min-h-[120px]">
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-2xl md:text-3xl font-bold font-headline">{translations.forum}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Ask questions and get answers from the podcasting community
          </p>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="latest" className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-6 min-h-[50px] md:min-h-[60px]">
          <TabsList className="grid w-full grid-cols-3 md:w-[400px] h-10 md:h-11">
            <TabsTrigger value="latest" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Clock className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">{translations.latest}</span>
              <span className="sm:hidden">New</span>
            </TabsTrigger>
            <TabsTrigger value="popular" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <TrendingUp className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">{translations.popular}</span>
              <span className="sm:hidden">Hot</span>
            </TabsTrigger>
            <TabsTrigger value="following" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Users className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">{translations.following}</span>
              <span className="sm:hidden">Feed</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {isLoading ? (
          <LoadingState />
        ) : (
          <>
            <TabsContent value="latest">
              <QuestionList questions={sortedQuestions(allQuestions)} user={user} />
            </TabsContent>
            <TabsContent value="popular">
              <QuestionList questions={sortedQuestions(popularQuestions)} user={user} />
            </TabsContent>
            <TabsContent value="following">
              {followingQuestions.length > 0 ? (
                <QuestionList questions={sortedQuestions(followingQuestions)} user={user} />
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
