'use client';

import { useState, useEffect } from 'react';
import { getCommentCount } from '@/lib/database';

type ArticleCardClientProps = {
  articleId: string;
  children: (commentCount: number) => React.ReactNode;
};

export function ArticleCardClient({ articleId, children }: ArticleCardClientProps) {
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    const fetchCommentCount = async () => {
      try {
        const count = await getCommentCount(articleId, 'articles');
        setCommentCount(count);
      } catch (error) {
        console.error('Error fetching comment count:', error);
      }
    };

    fetchCommentCount();
  }, [articleId]);

  return <>{children(commentCount)}</>;
}
