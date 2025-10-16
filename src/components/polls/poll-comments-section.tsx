'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { EditableCommentCard } from '@/components/comments/editable-comment-card';
import type { Comment } from '@/lib/types';

type PollCommentsSectionProps = {
  comments: Comment[];
  pollId: string;
};

export function PollCommentsSection({ comments, pollId }: PollCommentsSectionProps) {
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
      <div className="space-y-4">
        {comments.map((comment) => (
          <EditableCommentCard
            key={comment.id}
            id={comment.id}
            content={comment.content}
            author={comment.author}
            createdAt={comment.createdAt}
            editedAt={comment.editedAt}
            isEdited={comment.isEdited}
            upvotes={comment.upvotes}
            downvotes={comment.downvotes}
            user={null}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <EditableCommentCard
          key={comment.id}
          id={comment.id}
          content={comment.content}
          author={comment.author}
          createdAt={comment.createdAt}
          editedAt={comment.editedAt}
          isEdited={comment.isEdited}
          upvotes={comment.upvotes}
          downvotes={comment.downvotes}
          user={user}
        />
      ))}
    </div>
  );
}
