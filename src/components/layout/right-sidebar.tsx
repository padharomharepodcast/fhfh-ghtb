'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import type { Tag, User, Question, Article, Poll } from '@/lib/types';
import { FollowButton } from '@/components/users/follow-button';
import { getRightSidebarData } from '@/lib/database';
import { getSuggestionsForUser } from '@/lib/suggestions';
import { onAuthStateChange } from '@/lib/database';

type ContentItem = (Question | Article | Poll) & { contentType: 'question' | 'article' | 'poll' };

export function RightSidebar() {
  const [trendingTags, setTrendingTags] = useState<Tag[]>([]);
  const [usersToFollow, setUsersToFollow] = useState<User[]>([]);
  const [suggestions, setSuggestions] = useState<ContentItem[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((user: any) => {
      setIsLoggedIn(!!user);
      setCurrentUser(user);
    });
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        // Get basic data from database
        const { articles, polls } = await getRightSidebarData();
        const tags = await import('@/lib/database').then(m => m.getTags());
        const users = await import('@/lib/database').then(m => m.getUsers());
        
        setTrendingTags(tags.slice(0, 10));
        
        // Filter out current user from follow suggestions
        const filteredUsers = currentUser 
          ? users.filter(user => user.id !== currentUser.uid) 
          : users;
        setUsersToFollow(filteredUsers.slice(0, 3));

        // Create suggestions from articles and polls
        const allSuggestions: ContentItem[] = [
          ...articles.map(article => ({ ...article, contentType: 'article' as const })),
          ...polls.map(poll => ({ ...poll, contentType: 'poll' as const }))
        ];
        setSuggestions(allSuggestions.slice(0, 5));
      } catch (error) {
        console.error('Error fetching sidebar data:', error);
      }
    }
    fetchData();
  }, [currentUser]);


  return (
    <div className="sticky top-24 space-y-6">
      <Card className="h-fit">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-headline">Trending Topics</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2 min-h-[120px]">
            {trendingTags.length > 0 ? (
              trendingTags.map((tag) => (
                <Link href={`/search?q=${encodeURIComponent(tag.name)}`} key={tag.id}>
                  <Badge variant="secondary" className="cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors">
                    #{tag.name}
                  </Badge>
                </Link>
              ))
            ) : (
              <div className="text-sm text-muted-foreground">No trending topics yet</div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-headline">Who to follow</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4 min-h-[200px]">
          {usersToFollow.length > 0 ? (
            usersToFollow.map((user) => (
              <div key={user.id} className="flex items-center justify-between">
                <Link href={`/profile/${user.id}`} className="flex items-center gap-3 group">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm group-hover:text-accent transition-colors">{user.name}</p>
                    <p className="text-xs text-muted-foreground">@{user.name.toLowerCase().replace(' ', '')}</p>
                    {user.bio && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{user.bio}</p>
                    )}
                  </div>
                </Link>
                <FollowButton 
                  user={user} 
                  currentUser={currentUser} 
                  disabled={!isLoggedIn} 
                />
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-foreground">No users to follow yet</div>
          )}
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-headline">Suggested for you</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4 min-h-[200px]">
          {suggestions.length > 0 ? (
            suggestions.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <Link href={`/${item.contentType}/${item.id}`} className="flex items-center gap-3 group">
                  <div>
                    <p className="font-semibold text-sm group-hover:text-accent transition-colors line-clamp-2">
                      {'title' in item ? item.title : item.question}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{item.contentType}</p>
                  </div>
                </Link>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-foreground">
              {isLoggedIn ? 'No suggestions available' : 'Login to see personalized suggestions'}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
