'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { ArticleCard } from './article-card';
import type { Article } from '@/lib/types';

type ArticlesPageClientProps = {
  articles: Article[];
};

export function ArticlesPageClient({ articles }: ArticlesPageClientProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const { data: { subscription } } = onAuthStateChange((firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Render nothing on the server, and only render on the client when mounted.
  // This prevents hydration mismatches for this interactive component.
  if (!isClient) {
    return (
      <div className="grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} user={null} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} user={user} />
      ))}
    </div>
  );
}
