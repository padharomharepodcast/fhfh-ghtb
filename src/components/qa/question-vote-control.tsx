
'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { VoteButtons } from '@/components/qa/vote-buttons';

type QuestionVoteControlProps = {
    initialUpvotes: number;
    initialDownvotes: number;
    questionId: string;
};

export function QuestionVoteControl({ initialUpvotes, initialDownvotes, questionId }: QuestionVoteControlProps) {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const { data: { subscription } } = onAuthStateChange((firebaseUser: FirebaseUser | null) => {
            setUser(firebaseUser);
        });

        return () => {
            subscription?.unsubscribe();
        };
    }, []);

    // Render nothing on the server, and only render on the client when mounted.
    // This prevents hydration mismatches for this interactive component.
    if (!isClient) {
        return null;
    }

    return (
        <VoteButtons
            initialUpvotes={initialUpvotes}
            initialDownvotes={initialDownvotes}
            contentId={questionId}
            contentType="questions"
            user={user}
            disabled={!user}
        />
    );
}
