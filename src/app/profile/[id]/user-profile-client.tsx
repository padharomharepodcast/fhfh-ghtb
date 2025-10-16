'use client';

import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QuestionCard } from '@/components/qa/question-card';
import { ArticleCard } from '@/components/articles/article-card';
import { PollCard } from '@/components/polls/poll-card';
import { findImage } from '@/lib/placeholder-images';
import { Plus, Check } from 'lucide-react';
import type { User, Question, Article, Poll } from '@/lib/types';
import { BadgeIcon } from '@/components/users/badge-icon';
import { useToast } from '@/hooks/use-toast';
import { getUserById, getQuestionsByUserId, getAnsweredQuestionsByUserId, getPollsByUserId, getArticlesByUserId, followUser, unfollowUser, isFollowing as checkIsFollowing } from '@/lib/database';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { Skeleton } from '@/components/ui/skeleton';
import { notFound } from 'next/navigation';

type UserProfileClientProps = {
  userId: string;
};

function ProfileLoadingSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start gap-8">
        <Skeleton className="h-32 w-32 rounded-full" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-6 w-full max-w-lg" />
          <div className="flex items-center gap-6 text-sm">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
      </div>
      <Separator />
      <Skeleton className="h-10 w-[400px]" />
      <div className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
      </div>
    </div>
  );
}


export function UserProfileClient({ userId }: UserProfileClientProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userQuestions, setUserQuestions] = useState<Question[]>([]);
  const [userAnsweredQuestions, setUserAnsweredQuestions] = useState<Question[]>([]);
  const [userPolls, setUserPolls] = useState<Poll[]>([]);
  const [userArticles, setUserArticles] = useState<Article[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((firebaseUser) => {
      setIsLoggedIn(!!firebaseUser);
      setCurrentUser(firebaseUser);
    });
    
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    async function loadProfileData() {
      setLoading(true);
      try {
        const [profileUser, questions, answeredQuestions, polls, articles] = await Promise.all([
          getUserById(userId),
          getQuestionsByUserId(userId),
          getAnsweredQuestionsByUserId(userId),
          getPollsByUserId(userId),
          getArticlesByUserId(userId)
        ]);

        if (!profileUser) {
          notFound();
          return;
        }
        
        setUser(profileUser);
        // Sort content client-side by creation date
        setUserQuestions(questions.sort((a, b) => new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime()));
        setUserAnsweredQuestions(answeredQuestions.sort((a, b) => new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime()));
        setUserPolls(polls.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setUserArticles(articles.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      } catch (error) {
        console.error("Failed to load profile data:", error);
      } finally {
        setLoading(false);
      }
    }
    
    if (userId) {
      loadProfileData();
    }
  }, [userId]);

  // Check follow status when current user changes
  useEffect(() => {
    async function checkFollowStatus() {
      if (currentUser && userId) {
        const currentUserId = currentUser.uid || currentUser.id;
        if (currentUserId && currentUserId !== userId) {
          try {
            const following = await checkIsFollowing(currentUserId, userId);
            setIsFollowing(following);
          } catch (error) {
            console.error("Failed to check follow status:", error);
          }
        } else if (currentUserId === userId) {
          // User viewing their own profile
          setIsFollowing(false);
        }
      }
    }
    
    checkFollowStatus();
  }, [currentUser, userId]);

  const handleFollow = async () => {
    if (!isLoggedIn || !currentUser) {
      toast({
        variant: "destructive",
        title: "Login Required",
        description: "You must be logged in to follow users.",
      });
      return;
    }

    const currentUserId = currentUser.uid || currentUser.id;
    if (!currentUserId) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "Unable to identify current user.",
      });
      return;
    }

    // Prevent self-following
    if (currentUserId === userId) {
      toast({
        variant: "destructive",
        title: "Cannot Follow Yourself",
        description: "You cannot follow yourself.",
      });
      return;
    }

    try {
      if (isFollowing) {
        // Unfollow the user
        const result = await unfollowUser(currentUserId, userId);
        if (result.success) {
          setIsFollowing(false);
          // Update follower count in UI
          if (user) {
            setUser({
              ...user,
              followers: Math.max(0, (user.followers || 0) - 1)
            });
          }
          toast({
            title: "Unfollowed",
            description: `You are no longer following ${user?.name}.`,
          });
        } else {
          toast({
            variant: "destructive",
            title: "Unfollow Failed",
            description: result.error || "There was an error unfollowing this user.",
          });
        }
      } else {
        // Follow the user
        const result = await followUser(currentUserId, userId);
        if (result.success) {
          setIsFollowing(true);
          // Update follower count in UI
          if (user) {
            setUser({
              ...user,
              followers: (user.followers || 0) + 1
            });
          }
          toast({
            title: "Following",
            description: `You are now following ${user?.name}.`,
          });
        } else {
          toast({
            variant: "destructive",
            title: "Follow Failed",
            description: result.error || "There was an error following this user.",
          });
        }
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "There was an error processing your request. Please try again.",
      });
    }
  };

  if (loading) {
    return <ProfileLoadingSkeleton />;
  }

  if (!user) {
    return <p className="text-muted-foreground text-center py-8">Could not load user profile.</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start gap-8">
        <Avatar className="h-32 w-32 border-4 border-background">
          <AvatarImage src={findImage(user.id).imageUrl || user.avatarUrl} alt={user.name} data-ai-hint={findImage(user.id).imageHint} />
          <AvatarFallback className="text-4xl">{user.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold font-headline">{user.name}</h1>
              {user.badges.map(badge => (
                <BadgeIcon key={badge.id} badge={badge} />
              ))}
            </div>
            {currentUser && (currentUser.uid || currentUser.id) !== userId && (
              <Button 
                onClick={handleFollow} 
                variant={isFollowing ? 'outline' : 'default'}
                disabled={!isLoggedIn}
              >
                {isFollowing ? (
                  <Check className="mr-2 h-4 w-4" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            )}
          </div>
          <p className="text-muted-foreground">{user.bio}</p>
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-1">
              <span className="font-semibold">{user.followers}</span>
              <span className="text-muted-foreground">Followers</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold">{user.following}</span>
              <span className="text-muted-foreground">Following</span>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <Tabs defaultValue="questions" className="w-full">
        <TabsList className="grid w-full grid-cols-4 md:w-[600px]">
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="answers">Answers</TabsTrigger>
          <TabsTrigger value="polls">Polls</TabsTrigger>
          <TabsTrigger value="articles">Articles</TabsTrigger>
        </TabsList>
        <TabsContent value="questions" className="mt-6">
          <div className="space-y-4">
            {userQuestions.length > 0 ? (
              userQuestions.map((question) => (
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
                  user={currentUser}
                />
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">{user.name} hasn't asked any questions yet.</p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="answers" className="mt-6">
          <div className="space-y-4">
            {userAnsweredQuestions.length > 0 ? (
              userAnsweredQuestions.map((question) => (
                <QuestionCard
                  key={`answered-${question.id}`}
                  id={question.id}
                  title={question.title}
                  author={question.author}
                  createdAt={question.createdAt}
                  upvotes={question.upvotes}
                  downvotes={question.downvotes}
                  tags={question.tags}
                  answerCount={question.answers.length}
                  user={currentUser}
                />
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">{user.name} hasn't answered any questions yet.</p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="polls" className="mt-6">
          <div className="space-y-4">
            {userPolls.length > 0 ? (
              userPolls.map((poll) => (
                <PollCard
                  key={poll.id}
                  poll={poll}
                  user={currentUser}
                />
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">{user.name} hasn't created any polls yet.</p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="articles" className="mt-6">
          <div className="space-y-4">
            {userArticles.length > 0 ? (
              userArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  user={currentUser}
                />
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">{user.name} hasn't written any articles yet.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
