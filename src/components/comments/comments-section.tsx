'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { EditableCommentCard } from './editable-comment-card';
import { CommentForm } from './comment-form';
import type { Comment } from '@/lib/types';

type CommentsSectionProps = {
  initialComments: Comment[];
  contentType: 'articles' | 'polls';
  contentId: string;
};

export function CommentsSection({ initialComments, contentType, contentId }: CommentsSectionProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [comments, setComments] = useState<Comment[]>(initialComments);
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

  const handleCommentAdded = (newComment: Comment) => {
    setComments(prevComments => [newComment, ...prevComments]);
  };

  // Render nothing on the server, and only render on the client when mounted.
  // This prevents hydration mismatches for this interactive component.
  if (!isClient) {
    return (
      <div className="space-y-6">
        <CommentForm 
          contentType={contentType} 
          contentId={contentId}
        />
        <div className="space-y-4">
          {initialComments.map((comment) => (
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
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CommentForm 
        contentType={contentType} 
        contentId={contentId}
        onCommentAdded={handleCommentAdded}
      />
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
    </div>
  );
}