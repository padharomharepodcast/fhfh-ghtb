'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Users, Calendar, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import type { Poll } from '@/lib/types';
import { getCurrentUser, onAuthStateChange, voteOnPoll, getUserPollVoteStatus, type FirebaseUser } from '@/lib/database';
import { useToast } from '@/hooks/use-toast';

type PollDetailClientProps = {
  poll: Poll;
};

export function PollDetailClient({ poll: initialPoll }: PollDetailClientProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [poll, setPoll] = useState(initialPoll);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [hasVoted, setHasVoted] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((firebaseUser: FirebaseUser | null) => {
      setUser(firebaseUser);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Check if user has already voted
  useEffect(() => {
    async function checkVoteStatus() {
      if (user) {
        try {
          const voted = await getUserPollVoteStatus(poll.id, user.uid || user.id);
          setHasVoted(voted);
        } catch (error) {
          console.error('Error checking vote status:', error);
        }
      }
      setLoading(false);
    }

    checkVoteStatus();
  }, [poll.id, user]);

  const handleVote = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Login Required",
        description: "You must be logged in to vote on polls.",
      });
      return;
    }

    if (!selectedOption) {
      toast({
        variant: "destructive",
        title: "No Option Selected",
        description: "Please select an option before voting.",
      });
      return;
    }

    setIsVoting(true);
    try {
      const userId = user?.uid || user?.id;
      const result = await voteOnPoll(poll.id, selectedOption, userId);
      if (result) {
        // Update local poll state with new vote counts
        const updatedOptions = poll.options.map(option => 
          option.id === selectedOption ? 
          { ...option, votes: (option.votes || 0) + 1 } : 
          option
        );
        
        setPoll(prevPoll => ({
          ...prevPoll,
          options: updatedOptions,
          totalVotes: (prevPoll.totalVotes || 0) + 1
        }));
        
        setHasVoted(true);
        
        toast({
          title: "Vote Submitted",
          description: "Your vote has been recorded successfully.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Already Voted",
          description: "You have already voted on this poll.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Voting Failed",
        description: "There was an error submitting your vote. Please try again.",
      });
    } finally {
      setIsVoting(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const getPercentage = (votes: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((votes / total) * 100);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/polls">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Polls
          </Link>
        </Button>
      </div>

      {/* Poll Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-3xl font-headline mb-4">{poll.question}</CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={poll.author.avatarUrl} alt={poll.author.name} />
                    <AvatarFallback>{poll.author.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <Link href={`/profile/${poll.author.id}`} className="font-semibold hover:text-accent">
                    {poll.author.name}
                  </Link>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(poll.sortDate)}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {poll.totalVotes.toLocaleString()} votes
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Poll Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Poll Options
          </CardTitle>
          <CardDescription>
            {hasVoted ? 'You have already voted on this poll.' : 'Select your preferred option and vote.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {hasVoted ? (
            // Show results after voting
            <div className="space-y-4">
              {poll.options.map((option, index) => {
                const percentage = getPercentage(option.votes, poll.totalVotes);
                return (
                  <div key={option.id || `option-${index}`} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{option.text}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          {option.votes} votes
                        </span>
                        <Badge variant="outline">{percentage}%</Badge>
                      </div>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
            </div>
          ) : (
            // Show voting interface
            <div className="space-y-4">
              <RadioGroup value={selectedOption} onValueChange={setSelectedOption}>
                {poll.options.map((option, index) => (
                  <Label
                    key={option.id || `option-${index}`}
                    htmlFor={option.id || `option-${index}`}
                    className="flex items-center gap-4 p-4 rounded-md border border-input hover:bg-accent/50 has-[input:checked]:border-accent has-[input:checked]:bg-accent/20 transition-all cursor-pointer"
                  >
                    <RadioGroupItem value={option.id || `option-${index}`} id={option.id || `option-${index}`} />
                    <span className="font-medium">{option.text}</span>
                  </Label>
                ))}
              </RadioGroup>
              
              <div className="flex justify-end pt-4">
                <Button 
                  onClick={handleVote} 
                  disabled={!selectedOption || isVoting || !user}
                  className="min-w-[120px]"
                >
                  {isVoting ? 'Voting...' : 'Vote'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Poll Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Poll Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{poll.totalVotes}</div>
              <div className="text-sm text-muted-foreground">Total Votes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{poll.options.length}</div>
              <div className="text-sm text-muted-foreground">Options</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {poll.options.length > 0 ? Math.round(poll.totalVotes / poll.options.length) : 0}
              </div>
              <div className="text-sm text-muted-foreground">Avg. Votes per Option</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
