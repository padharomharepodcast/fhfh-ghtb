
'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import Link from 'next/link';
import type { Poll } from '@/lib/types';
import { PollCardClient } from './poll-card-client';
import { PollCardClientWrapper } from './poll-card-client-wrapper';
import { findImage } from '@/lib/placeholder-images';
import type { User } from '@/lib/types';

type PollCardProps = {
  poll: Poll;
  user: User | null;
};

export function PollCard({ poll, user }: PollCardProps) {
  const handleAuthorClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleCardClick = () => {
    window.location.href = `/polls/${poll.id}`;
  };

  return (
    <Card className="relative group transition-all hover:shadow-md cursor-pointer" onClick={handleCardClick}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3 mb-3">
          <Link href={`/profile/${poll.author.id}`} onClick={handleAuthorClick} className="flex items-center gap-3 group relative z-20">
            <Avatar className="h-8 w-8">
              <AvatarImage src={findImage(poll.author.id).imageUrl || poll.author.avatarUrl} alt={poll.author.name} data-ai-hint={findImage(poll.author.id).imageHint} />
              <AvatarFallback>{poll.author.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium group-hover:text-accent transition-colors">{poll.author.name}</p>
              <p className="text-xs text-muted-foreground">{poll.createdAt}</p>
            </div>
          </Link>
        </div>
        <CardTitle className="text-xl font-headline group-hover:text-accent transition-colors">{poll.question}</CardTitle>
      </CardHeader>
      <PollCardClient poll={poll} user={user} />
      <CardFooter className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {poll.totalVotes} {poll.totalVotes === 1 ? 'vote' : 'votes'}
        </div>
        <div className="flex items-center gap-4">
          <PollCardClientWrapper pollId={poll.id}>
            {(commentCount) => (
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-1 text-muted-foreground hover:text-accent"
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = `/polls/${poll.id}`;
                }}
              >
                <MessageSquare className="h-4 w-4" />
                <span className="text-sm font-medium">{commentCount}</span>
              </Button>
            )}
          </PollCardClientWrapper>
        </div>
      </CardFooter>
    </Card>
  );
}
