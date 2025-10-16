
'use client';

import { useState } from 'react';
import { postAnswer } from '@/lib/database';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

type AnswerFormProps = {
    questionId: string;
};

export function AnswerForm({ questionId }: AnswerFormProps) {
    const { user, loading } = useAuth();
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const handleSubmit = async () => {
        if (!user || !content.trim()) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Please write an answer before submitting.",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await postAnswer({
                content: content.trim(),
                questionId: questionId,
                userId: user.id
            });
            if ('id' in result) {
                toast({
                    title: "Answer Submitted",
                    description: "Thank you for contributing to the community!",
                });
                setContent(''); // Clear the form
                // Refresh the page to show the new answer
                window.location.reload();
            } else {
                toast({
                    variant: "destructive",
                    title: "Failed to Submit",
                    description: result.message || "There was an error submitting your answer.",
                });
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Submission Failed",
                description: "There was an error submitting your answer. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Card>
            <CardHeader>
                <h2 className="text-2xl font-bold font-headline">Your Answer</h2>
            </CardHeader>
            <CardContent>
                <Textarea 
                  placeholder={user ? "Write your answer here. Be helpful and clear!" : "You must be logged in to post an answer."}
                  className="min-h-[150px]"
                  disabled={!user || isSubmitting}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
            </CardContent>
            <CardFooter>
                <Button 
                  onClick={handleSubmit} 
                  disabled={!user || isSubmitting || !content.trim()}
                >
                  {isSubmitting ? "Submitting..." : "Post Your Answer"}
                </Button>
            </CardFooter>
        </Card>
    );
}
