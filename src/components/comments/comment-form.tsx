'use client';

import { useState } from 'react';
import { postComment } from '@/lib/database';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

type CommentFormProps = {
    contentType: 'articles' | 'polls';
    contentId: string;
    onCommentAdded?: (newComment: any) => void;
};

export function CommentForm({ contentType, contentId, onCommentAdded }: CommentFormProps) {
    const { user, loading } = useAuth();
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const handleSubmit = async () => {
        if (!user || !content.trim()) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Please write a comment before submitting.",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await postComment({
                content: content.trim(), // Changed from text to content
                contentType: contentType,
                contentId: contentId,
                userId: user.id
            });
            if ('id' in result) {
                toast({
                    title: "Comment Posted",
                    description: "Your comment has been added successfully!",
                });
                
                // Create new comment object to add to list
                const newComment = {
                    id: result.id,
                    content: content.trim(),
                    author: {
                        id: user.id,
                        name: user.name || user.email || 'Anonymous',
                        email: user.email || '',
                        avatarUrl: user.avatarUrl || null,
                        reputation: 0,
                        badges: []
                    },
                    createdAt: 'Just now',
                    editedAt: null,
                    isEdited: false,
                    upvotes: 0,
                    downvotes: 0
                };
                
                // Call parent callback to update comments list
                if (onCommentAdded) {
                    onCommentAdded(newComment);
                }
                
                setContent(''); // Clear the form
            } else {
                toast({
                    variant: "destructive",
                    title: "Failed to Post Comment",
                    description: result.message || "There was an error posting your comment.",
                });
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Submission Failed",
                description: "There was an error posting your comment. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Card>
            <CardHeader>
                <h3 className="text-xl font-bold font-headline">Add a Comment</h3>
            </CardHeader>
            <CardContent>
                <Textarea 
                  placeholder={user ? "Share your thoughts..." : "You must be logged in to post a comment."}
                  className="min-h-[120px]"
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
                  {isSubmitting ? "Posting..." : "Post Comment"}
                </Button>
            </CardFooter>
        </Card>
    );
}
