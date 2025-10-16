import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import { VoteButtons } from './vote-buttons';
import type { User, Tag } from '@/lib/types';
import { findImage } from '@/lib/placeholder-images';
import type { FirebaseUser } from '@/lib/database';

type QuestionCardProps = {
  id: string;
  title: string;
  author: User;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  tags: Tag[];
  answerCount: number;
  user?: User | null;
};

export function QuestionCard({
  id,
  title,
  author,
  createdAt,
  upvotes,
  downvotes,
  tags,
  answerCount,
  user,
}: QuestionCardProps) {
  return (
    <Card className="relative group transition-all hover:shadow-md">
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
        <Link href={`/question/${id}`} className="block">
          <h3 className="text-lg font-headline font-semibold leading-tight hover:text-accent transition-colors">
            {title}
          </h3>
        </Link>
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge key={tag.id} variant="secondary">
              {tag.name}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <VoteButtons initialUpvotes={upvotes} initialDownvotes={downvotes} contentId={id} contentType="questions" user={user} />
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            className="flex items-center gap-1 text-muted-foreground hover:text-accent"
            onClick={(e) => {
              e.stopPropagation();
              window.location.href = `/question/${id}`;
            }}
          >
            <MessageSquare className="h-4 w-4" />
            <span className="text-sm font-medium">{answerCount}</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
