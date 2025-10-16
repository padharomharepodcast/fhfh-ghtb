'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { EditableAnswerCard } from './editable-answer-card';
import type { Answer } from '@/lib/types';

type AnswersSectionProps = {
  answers: Answer[];
};

export function AnswersSection({ answers }: AnswersSectionProps) {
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
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-headline">{answers.length} Answers</h2>
        {answers.map((answer) => (
          <div key={answer.id} className="animate-pulse">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold font-headline">{answers.length} Answers</h2>
      {answers.map((answer) => (
        <EditableAnswerCard 
          key={answer.id} 
          id={answer.id}
          content={answer.content}
          author={answer.author}
          createdAt={answer.createdAt}
          editedAt={answer.editedAt}
          isEdited={answer.isEdited}
          upvotes={answer.upvotes}
          downvotes={answer.downvotes}
          user={user}
        />
      ))}
    </div>
  );
}
