'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChange, type FirebaseUser } from '@/lib/database';
import { PollCard } from './poll-card';
import type { Poll } from '@/lib/types';

type PollsPageClientProps = {
  polls: Poll[];
};

export function PollsPageClient({ polls }: PollsPageClientProps) {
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
    return (
      <div className="space-y-3 md:space-y-4">
        {polls.map((poll) => (
          <PollCard key={poll.id} poll={poll} user={null} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3 md:space-y-4">
      {polls.map((poll) => (
        <PollCard key={poll.id} poll={poll} user={user} />
      ))}
    </div>
  );
}
