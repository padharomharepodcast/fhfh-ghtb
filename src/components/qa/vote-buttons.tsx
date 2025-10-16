'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowBigUp, ArrowBigDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { likeContent, dislikeContent, getUserVoteStatus, type FirebaseUser } from '@/lib/database';
import type { User } from '@/lib/types';

type VoteButtonsProps = {
  initialUpvotes: number;
  initialDownvotes: number;
  disabled?: boolean;
  contentId?: string;
  contentType?: 'questions' | 'articles' | 'polls' | 'comments' | 'answers';
  user?: User | FirebaseUser | null;
};

export function VoteButtons({ initialUpvotes, initialDownvotes, disabled = false, contentId, contentType = 'questions', user }: VoteButtonsProps) {
  // Ensure we have valid numbers, default to 0 if NaN or undefined
  const safeUpvotes = typeof initialUpvotes === 'number' && !isNaN(initialUpvotes) ? initialUpvotes : 0;
  const safeDownvotes = typeof initialDownvotes === 'number' && !isNaN(initialDownvotes) ? initialDownvotes : 0;
  
  const [upvotes, setUpvotes] = useState(safeUpvotes);
  const [downvotes, setDownvotes] = useState(safeDownvotes);
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const { toast } = useToast();

  // Load user's current vote status from localStorage (temporary solution)
  useEffect(() => {
    if (contentId && user) {
      try {
        const userId = (user as any)?.uid || (user as any)?.id;
        if (userId) {
          const voteKey = `vote_${userId}_${contentId}`;
          const savedVote = localStorage.getItem(voteKey);
          if (savedVote === 'up' || savedVote === 'down') {
            setVote(savedVote as 'up' | 'down');
          }
        }
      } catch (error) {
        console.error('Error loading vote status from localStorage:', error);
      }
    }
  }, [contentId, contentType, user]);

  // Helper function to get user ID
  const getUserId = () => (user as any)?.uid || (user as any)?.id;

  const handleUpvote = async () => {
    const userId = getUserId();
    if (!userId) return;

    const previousVote = vote;
    const previousUpvotes = upvotes;
    
    // Optimistic update
    if (vote === 'up') {
      setVote(null);
      setUpvotes(upvotes - 1);
    } else if (vote === 'down') {
      setVote('up');
      setUpvotes(upvotes + 1);
      setDownvotes(downvotes - 1);
    } else {
      setVote('up');
      setUpvotes(upvotes + 1);
    }

    // Save to database if contentId is provided
    if (contentId) {
      try {
        const result = await likeContent(contentId, contentType, userId);
        if (result) {
          // Save vote status to localStorage
          const voteKey = `vote_${userId}_${contentId}`;
          if (previousVote === 'up') {
            localStorage.removeItem(voteKey); // Remove vote
          } else {
            localStorage.setItem(voteKey, 'up'); // Set upvote
          }
        } else {
          toast({
            variant: "destructive",
            title: "Vote Failed",
            description: "There was an error recording your vote.",
          });
          // Revert the optimistic update
          setVote(previousVote);
          setUpvotes(previousUpvotes);
        }
      } catch (error: any) {
        const errorMessage = error.message?.includes('migration') 
          ? "Database migration needed. Check COMMENTS_VOTING_MIGRATION.md file for setup instructions."
          : "There was an error recording your vote. Please try again.";
        
        toast({
          variant: "destructive",
          title: "Vote Failed",
          description: errorMessage,
        });
        // Revert the optimistic update
        setVote(previousVote);
        setUpvotes(previousUpvotes);
      }
    }
  };

  const handleDownvote = async () => {
    const userId = getUserId();
    if (!userId) return;

    const previousVote = vote;
    const previousDownvotes = downvotes;
    const previousUpvotes = upvotes;
    
    // Optimistic update
    if (vote === 'down') {
      setVote(null);
      setDownvotes(downvotes - 1);
    } else if (vote === 'up') {
      setVote('down');
      setDownvotes(downvotes + 1);
      setUpvotes(upvotes - 1);
    } else {
      setVote('down');
      setDownvotes(downvotes + 1);
    }

    // Save to database if contentId is provided
    if (contentId) {
      try {
        const result = await dislikeContent(contentId, contentType, userId);
        if (result) {
          // Save vote status to localStorage
          const voteKey = `vote_${userId}_${contentId}`;
          if (previousVote === 'down') {
            localStorage.removeItem(voteKey); // Remove vote
          } else {
            localStorage.setItem(voteKey, 'down'); // Set downvote
          }
        } else {
          toast({
            variant: "destructive",
            title: "Vote Failed",
            description: "There was an error recording your vote.",
          });
          // Revert the optimistic update
          setVote(previousVote);
          setDownvotes(previousDownvotes);
          setUpvotes(previousUpvotes);
        }
      } catch (error: any) {
        const errorMessage = error.message?.includes('migration') 
          ? "Database migration needed. Check COMMENTS_VOTING_MIGRATION.md file for setup instructions."
          : "There was an error recording your vote. Please try again.";
        
        toast({
          variant: "destructive",
          title: "Vote Failed",
          description: errorMessage,
        });
        // Revert the optimistic update
        setVote(previousVote);
        setDownvotes(previousDownvotes);
        setUpvotes(previousUpvotes);
      }
    }
  };

  const handleClick = async (action: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event bubbling to parent elements
    
    // Get user ID from either uid or id property
    const userId = getUserId();
    
    if (disabled || !user || !userId) {
      toast({
        variant: 'destructive',
        title: 'Login Required',
        description: 'You must be logged in to vote.',
      });
      return;
    }

    if (action === 'up') {
      await handleUpvote();
    } else {
      await handleDownvote();
    }
  };

  const score = upvotes - downvotes;
  const displayScore = typeof score === 'number' && !isNaN(score) ? score : 0;

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="sm" onClick={(e) => handleClick('up', e)} className="flex items-center gap-1 px-2">
        <ArrowBigUp className={cn('h-5 w-5', vote === 'up' && 'fill-accent text-accent')} />
      </Button>
      <span className="font-semibold text-base min-w-[20px] text-center">{displayScore}</span>
      <Button variant="ghost" size="sm" onClick={(e) => handleClick('down', e)} className="flex items-center gap-1 px-2">
        <ArrowBigDown className={cn('h-5 w-5', vote === 'down' && 'fill-destructive text-destructive')} />
      </Button>
    </div>
  );
}