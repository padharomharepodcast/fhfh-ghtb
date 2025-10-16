
'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import { VoteButtons } from './vote-buttons';
import { AiSummary } from './ai-summary';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import type { Answer as AnswerType } from '@/lib/types';
import { findImage } from '@/lib/placeholder-images';
import { useState, useEffect } from 'react';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';

export function AnswerCard({
  id,
  content,
  author,
  createdAt,
  upvotes,
  downvotes,
  comments,
}: AnswerType) {
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((firebaseUser: FirebaseUser | null) => {
      setUser(firebaseUser);
    });
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Link href={`/profile/${author.id}`} className="flex items-center gap-3 group">
            <Avatar className="h-8 w-8">
              <AvatarImage src={findImage(author.id).imageUrl || author.avatarUrl} alt={author.name} data-ai-hint={findImage(author.id).imageHint} />
              <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium group-hover:text-accent transition-colors">{author.name}</p>
              <p className="text-xs text-muted-foreground">{createdAt}</p>
            </div>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <p>{content}</p>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <VoteButtons 
          initialUpvotes={upvotes} 
          initialDownvotes={downvotes} 
          contentId={id} 
          contentType="answers" 
          user={user} 
        />
        <div className="flex items-center gap-2">
          <AiSummary answerText={content} />
          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="text-muted-foreground hover:text-accent gap-2">
                <MessageSquare className="h-4 w-4" />
                <span>{comments.length} Comments</span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-4">
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex items-start gap-3 text-sm">
                     <Link href={`/profile/${comment.author.id}`} className="flex items-start gap-3 group">
                        <Avatar className="h-6 w-6">
                        <AvatarImage src={findImage(comment.author.id).imageUrl || comment.author.avatarUrl} alt={comment.author.name} data-ai-hint={findImage(comment.author.id).imageHint} />
                        <AvatarFallback>{comment.author.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                        <span className="font-semibold group-hover:text-accent transition-colors">{comment.author.name}</span>
                        <p className="text-muted-foreground">{comment.content}</p>
                        </div>
                    </Link>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Textarea 
                    placeholder={user ? "Add a comment..." : "Login to comment."}
                    className="min-h-[40px]"
                    disabled={!user}
                  />
                  <Button disabled={!user}>Comment</Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </CardFooter>
    </Card>
  );
}
