'use client';

import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

interface ContentGenerationTabProps {
  isPending: boolean;
  startTransition: (callback: () => void) => void;
}

// Lazy load the advanced chat interface
const AdvancedChatInterface = React.lazy(() => import('./advanced-chat-interface'));

export default function ContentGenerationTab({ isPending, startTransition }: ContentGenerationTabProps) {
  return (
    <div className="h-full">
      <Suspense fallback={
        <div className="flex items-center justify-center h-full">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading Advanced Chat Interface...</span>
        </div>
      }>
        <AdvancedChatInterface />
      </Suspense>
    </div>
  );
}
