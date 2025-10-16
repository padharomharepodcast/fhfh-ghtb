
'use client';

import { useState, useEffect } from 'react';
import { CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList } from 'recharts';
import type { Poll } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { voteOnPoll, getUserPollVoteStatus } from '@/lib/database';
import type { User } from '@/lib/types';

type PollCardClientProps = {
  poll: Poll;
  user: User | null;
};

export function PollCardClient({ poll, user }: PollCardClientProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function checkVoteStatus() {
      if (user) {
        try {
          const hasVoted = await getUserPollVoteStatus(poll.id, user.id);
          setVoted(hasVoted);
        } catch (error) {
          console.error('Error checking vote status:', error);
        }
      }
      setLoading(false);
    }

    checkVoteStatus();
  }, [poll.id, user]);

  const handleVote = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when voting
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

    try {
      const result = await voteOnPoll(poll.id, selectedOption, user.id);
      if (result) {
        setVoted(true);
        // Update poll options state with new vote counts
        const updatedOptions = poll.options.map(option => 
          option.id === selectedOption ? 
          { ...option, votes: (option.votes || 0) + 1 } : 
          option
        );
        poll.options = updatedOptions; // Update the poll object
        poll.totalVotes = (poll.totalVotes || 0) + 1; // Update total votes
        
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
    }
  };

  const handleOptionChange = (value: string) => {
    setSelectedOption(value);
  };

  const formatPercentage = (value: number) => {
    const totalVotes = poll.options.reduce((acc, option) => acc + option.votes, 0);
    const percentage = totalVotes > 0 ? (value / totalVotes) * 100 : 0;
    return `${percentage.toFixed(0)}%`;
  }

  const chartData = poll.options.map(option => ({
    ...option,
    name: option.text,
  }));

  if (loading) {
    return (
      <CardContent>
        <div className="space-y-4">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </CardContent>
    );
  }

  return (
      <CardContent>
        {voted ? (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground mb-4">
              You have already voted on this poll. Here are the current results:
            </div>
            <div className="h-48 -ml-4">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 40 }}>
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={150} className="text-sm truncate" />
                      <Bar dataKey="votes" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]}>
                          <LabelList dataKey="votes" position="right" formatter={formatPercentage} className="fill-foreground font-semibold" />
                      </Bar>
                  </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-xs text-muted-foreground">
              Total votes: {poll.options.reduce((acc, option) => acc + option.votes, 0)}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <RadioGroup value={selectedOption || ''} onValueChange={handleOptionChange} disabled={!user}>
              <div className="space-y-3">
                {poll.options.map((option, index) => (
                  <Label
                    key={option.id || `option-${index}`}
                    htmlFor={option.id || `option-${index}`}
                    className="flex items-center gap-4 p-3 rounded-md border border-input hover:bg-accent/50 has-[input:checked]:border-accent has-[input:checked]:bg-accent/20 transition-all cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <RadioGroupItem value={option.id || `option-${index}`} id={option.id || `option-${index}`} />
                    <span className="font-medium">{option.text}</span>
                  </Label>
                ))}
              </div>
            </RadioGroup>
             <Button onClick={handleVote} disabled={!selectedOption || !user}>
                {user ? 'Vote' : 'Login to Vote'}
             </Button>
          </div>
        )}
      </CardContent>
  );
}
