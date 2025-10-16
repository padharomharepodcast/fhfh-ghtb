
'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare, Video, FileText, Wrench } from 'lucide-react';
import type { Article } from '@/lib/types';
import { findImage } from '@/lib/placeholder-images';
import { VoteButtons } from '@/components/qa/vote-buttons';
import { ArticleCardClient } from './article-card-client';
import type { User } from '@/lib/types';

type ArticleCardProps = {
  article: Article;
  user?: User | null;
};

const typeIcons = {
    article: <FileText className="h-4 w-4" />,
    guide: <FileText className="h-4 w-4" />,
    tool: <Wrench className="h-4 w-4" />,
    video: <Video className="h-4 w-4" />,
}

export function ArticleCard({ article, user }: ArticleCardProps) {

  const handleCardClick = () => {
    window.location.href = `/articles/${article.id}`;
  };
  
  const handleAuthorClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <Card className="flex flex-col h-full relative group transition-all hover:shadow-md cursor-pointer" onClick={handleCardClick}>
      {/* Banner Image */}
      {article.url && (
        <div className="relative w-full aspect-video overflow-hidden rounded-t-lg">
          <img 
            src={article.url} 
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3 mb-3">
          <Link href={`/profile/${article.author.id}`} onClick={handleAuthorClick} className="flex items-center gap-3 group relative z-20">
            <Avatar className="h-8 w-8">
              <AvatarImage src={findImage(article.author.id).imageUrl || article.author.avatarUrl} alt={article.author.name} data-ai-hint={findImage(article.author.id).imageHint} />
              <AvatarFallback>{article.author.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium group-hover:text-accent transition-colors">{article.author.name}</p>
              <p className="text-xs text-muted-foreground">{article.createdAt}</p>
            </div>
          </Link>
        </div>
        <div className="flex justify-between items-start gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground capitalize">
              {typeIcons[article.type]}
              <span>{article.type}</span>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            {article.tags.slice(0, 2).map((tag) => (
              <Badge key={tag.id} variant="secondary" className="text-xs">
                {tag.name}
              </Badge>
            ))}
          </div>
        </div>
        <CardTitle className="text-xl font-headline pt-2 group-hover:text-accent transition-colors line-clamp-2">
            {article.title}
        </CardTitle>
        <CardDescription className="line-clamp-3 min-h-[60px]">{article.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
          {/* Content can be expanded here if needed */}
      </CardContent>
      <CardFooter className="flex items-center justify-between text-sm text-muted-foreground">
        <VoteButtons initialUpvotes={article.upvotes} initialDownvotes={0} contentId={article.id} contentType="articles" user={user} />
        <div className="flex items-center gap-4">
          <ArticleCardClient articleId={article.id}>
            {(commentCount) => (
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-1 text-muted-foreground hover:text-accent"
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = `/articles/${article.id}`;
                }}
              >
                <MessageSquare className="h-4 w-4" />
                <span className="text-sm font-medium">{commentCount}</span>
              </Button>
            )}
          </ArticleCardClient>
        </div>
      </CardFooter>
    </Card>
  );
}
