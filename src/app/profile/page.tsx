'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QuestionCard } from '@/components/qa/question-card';
import { 
  Edit, 
  User, 
  MessageSquare, 
  ThumbsUp, 
  Users, 
  Calendar,
  Award,
  TrendingUp,
  Eye,
  Clock,
  CheckCircle
} from 'lucide-react';
import { findImage } from '@/lib/placeholder-images';
import Link from 'next/link';
import { getUserById, getQuestionsByUserId, getAnsweredQuestionsByUserId } from '@/lib/database';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { BadgeIcon } from '@/components/users/badge-icon';
import { useRouter } from 'next/navigation';
import { auth, onAuthStateChange, type FirebaseUser } from '@/lib/database';
import type { User, Question } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function ProfileLoadingSkeleton() {
    return (
      <div className="space-y-8">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-8">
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
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>

        {/* Tabs */}
        <Skeleton className="h-10 w-[400px]" />
        <div className="space-y-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      </div>
    );
}


export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null);
    const [userQuestions, setUserQuestions] = useState<Question[]>([]);
    const [userAnsweredQuestions, setUserAnsweredQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const { data: { subscription } } = onAuthStateChange(async (firebaseUser: FirebaseUser | null) => {
            if (firebaseUser) {
                try {
                    const [appUser, questions, answeredQuestions] = await Promise.all([
                        getUserById(firebaseUser.uid),
                        getQuestionsByUserId(firebaseUser.uid),
                        getAnsweredQuestionsByUserId(firebaseUser.uid)
                    ]);
                    
                    if (appUser) {
                        setUser(appUser);
                        setUserQuestions(questions);
                        setUserAnsweredQuestions(answeredQuestions);
                    } else {
                        // If user doesn't exist in DB, redirect to login
                        router.push('/login');
                    }
                } catch (error) {
                    console.error("Failed to load user profile data", error);
                    router.push('/login'); // Redirect on error
                } finally {
                   setLoading(false);
                }
            } else {
                router.push('/login');
            }
        });

        return () => {
            subscription?.unsubscribe();
        };
    }, [router]);
    
    if (loading) {
        return (
             <MainLayout sidebar={<RightSidebar />}>
                <ProfileLoadingSkeleton />
             </MainLayout>
        );
    }
    
    if (!user) {
        // This should theoretically be handled by the redirect, but as a fallback
        return null;
    }

  // Calculate user stats
  const totalUpvotes = userQuestions.reduce((sum, q) => sum + q.upvotes, 0);
  const totalAnswers = userAnsweredQuestions.length;
  const totalViews = userQuestions.reduce((sum, q) => sum + (q.views || 0), 0);

  return (
    <MainLayout sidebar={<RightSidebar />}>
      <div className="space-y-8">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start gap-8">
              <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
                <AvatarImage src={user.avatarUrl || findImage(user.id).imageUrl} alt={user.name} data-ai-hint={findImage(user.id).imageHint} />
                <AvatarFallback className="text-4xl">{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <h1 className="text-4xl font-bold font-headline">{user.name}</h1>
                    {user.badges.map(badge => (
                      <BadgeIcon key={badge.id} badge={badge} />
                    ))}
                  </div>
                  <Button variant="outline" asChild>
                    <Link href="/settings">
                      <Edit className="mr-2 h-4 w-4"/>Edit Profile
                    </Link>
                  </Button>
                </div>
                <p className="text-muted-foreground text-lg">{user.bio}</p>
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="font-semibold">{user.followers}</span>
                    <span className="text-muted-foreground">Followers</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4 text-green-600" />
                    <span className="font-semibold">{user.following}</span>
                    <span className="text-muted-foreground">Following</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-purple-600" />
                    <span className="text-muted-foreground">Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Questions Asked</CardTitle>
              <MessageSquare className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userQuestions.length}</div>
              <p className="text-xs text-muted-foreground">Total questions</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Answers Given</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalAnswers}</div>
              <p className="text-xs text-muted-foreground">Helpful responses</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Upvotes</CardTitle>
              <ThumbsUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUpvotes}</div>
              <p className="text-xs text-muted-foreground">Community appreciation</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profile Views</CardTitle>
              <Eye className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalViews}</div>
              <p className="text-xs text-muted-foreground">Total views</p>
            </CardContent>
          </Card>
        </div>

        {/* Content Tabs */}
        <Card>
          <CardHeader>
            <CardTitle>Your Activity</CardTitle>
            <CardDescription>
              Track your questions and contributions to the community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="questions" className="w-full">
              <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
                <TabsTrigger value="questions" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Questions ({userQuestions.length})
                </TabsTrigger>
                <TabsTrigger value="answers" className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Answers ({totalAnswers})
                </TabsTrigger>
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
                        user={user}
                      />
                    ))
                  ) : (
                    <Card>
                      <CardContent className="text-center py-12">
                        <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No questions yet</h3>
                        <p className="text-muted-foreground mb-4">
                          Start engaging with the community by asking your first question
                        </p>
                        <Button asChild>
                          <Link href="/ask?tab=question">
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Ask Question
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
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
                        user={user}
                      />
                    ))
                  ) : (
                    <Card>
                      <CardContent className="text-center py-12">
                        <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No answers yet</h3>
                        <p className="text-muted-foreground mb-4">
                          Help others by answering their questions
                        </p>
                        <Button variant="outline" asChild>
                          <Link href="/">
                            <TrendingUp className="mr-2 h-4 w-4" />
                            Browse Questions
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
