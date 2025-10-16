'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { followUser, unfollowUser, isFollowing } from '@/lib/database';
import type { User } from '@/lib/types';

type FollowButtonProps = {
    user?: User;
    currentUser?: any;
    disabled?: boolean;
}

export function FollowButton({ user, currentUser, disabled = false }: FollowButtonProps) {
  const [isFollowingUser, setIsFollowingUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Check follow status when component mounts or user changes
  useEffect(() => {
    async function checkFollowStatus() {
      if (currentUser && user) {
        // Get user ID - support both uid and id properties
        const currentUserId = currentUser.uid || currentUser.id;
        if (currentUserId && currentUserId !== user.id) {
          try {
            const following = await isFollowing(currentUserId, user.id);
            setIsFollowingUser(following);
          } catch (error) {
            console.error('Failed to check follow status:', error);
          }
        }
      }
    }
    checkFollowStatus();
  }, [currentUser, user]);

  const handleFollow = async () => {
    if (disabled || !currentUser || !user) {
        toast({
            variant: 'destructive',
            title: 'Login Required',
            description: 'You must be logged in to follow users.',
        });
        return;
    }

    // Get user ID - support both uid and id properties
    const currentUserId = currentUser.uid || currentUser.id;
    if (!currentUserId) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'Unable to identify current user.',
      });
      return;
    }

    // Prevent self-following
    if (currentUserId === user.id) {
      toast({
        variant: 'destructive',
        title: 'Cannot Follow Yourself',
        description: 'You cannot follow yourself.',
      });
      return;
    }

    setLoading(true);
    try {
      if (isFollowingUser) {
        // Unfollow the user
        const result = await unfollowUser(currentUserId, user.id);
        if (result.success) {
          setIsFollowingUser(false);
          toast({
            title: 'Unfollowed',
            description: `You are no longer following ${user.name}.`,
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Unfollow Failed',
            description: result.error || 'There was an error unfollowing this user.',
          });
        }
      } else {
        // Follow the user
        const result = await followUser(currentUserId, user.id);
        if (result.success) {
          setIsFollowingUser(true);
          toast({
            title: 'Following',
            description: `You are now following ${user.name}.`,
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Follow Failed',
            description: result.error || 'There was an error following this user.',
          });
        }
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'There was an error processing your request. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="sm"
      variant={isFollowingUser ? 'outline' : 'default'}
      className="h-8 px-4"
      onClick={handleFollow}
      disabled={loading}
    >
      {isFollowingUser ? (
        <Check />
      ) : (
        <Plus/>
      )}
      <span className="ml-1">{isFollowingUser ? 'Following' : 'Follow'}</span>
    </Button>
  );
}
