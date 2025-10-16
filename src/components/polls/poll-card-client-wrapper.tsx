'use client';

import { useState, useEffect } from 'react';
import { getCommentCount } from '@/lib/database';

type PollCardClientWrapperProps = {
  pollId: string;
  children: (commentCount: number) => React.ReactNode;
};

export function PollCardClientWrapper({ pollId, children }: PollCardClientWrapperProps) {
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    const fetchCommentCount = async () => {
      try {
        const count = await getCommentCount(pollId, 'polls');
        setCommentCount(count);
      } catch (error) {
        console.error('Error fetching comment count:', error);
      }
    };

    fetchCommentCount();
  }, [pollId]);

  return <>{children(commentCount)}</>;
}
