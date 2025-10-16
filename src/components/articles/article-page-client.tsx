'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { CommentsSection } from '@/components/comments/comments-section';
import Link from 'next/link';
import type { Article, Comment } from '@/lib/types';

type ArticlePageClientProps = {
  article: Article;
  comments: Comment[];
  articleId: string;
};

export function ArticlePageClient({ article, comments, articleId }: ArticlePageClientProps) {

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold font-headline">{article.title}</CardTitle>
          <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
            <Link href={`/profile/${article.author.id}`} className="flex items-center gap-2 group">
              <Avatar className="h-8 w-8">
                <AvatarImage src={article.author.avatarUrl} alt={article.author.name} />
                <AvatarFallback>{article.author.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="group-hover:text-accent transition-colors">{article.author.name}</span>
            </Link>
            <span>{article.createdAt || 'Unknown date'}</span>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {article.tags.map(tag => (
              <Badge key={tag.id} variant="outline">{tag.name}</Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <p>{article.description}</p>
            {article.content ? (
              <div dangerouslySetInnerHTML={{ __html: article.content }} />
            ) : (
              <p className="text-muted-foreground">No content available for this article.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold font-headline">
            Comments
          </h2>
        </div>
        
        <CommentsSection 
          initialComments={comments}
          contentType="articles"
          contentId={articleId}
        />
      </div>
    </div>
  );
}
