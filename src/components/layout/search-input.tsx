'use client';

import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function SearchInput() {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const query = e.currentTarget.value.trim();
      if (query) {
        window.location.href = `/search?q=${encodeURIComponent(query)}`;
      }
    }
  };

  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Search questions, articles, polls..."
        className="pl-10"
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
