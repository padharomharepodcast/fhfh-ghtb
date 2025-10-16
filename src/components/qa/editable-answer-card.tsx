'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { VoteButtons } from './vote-buttons';
import { Edit2, Save, X } from 'lucide-react';
import Link from 'next/link';
import { findImage } from '@/lib/placeholder-images';
import { editAnswer } from '@/lib/database';
import { useToast } from '@/hooks/use-toast';
import type { FirebaseUser } from '@/lib/database';

type EditableAnswerCardProps = {
    id: string;
    content: string;
    author: {
        id: string;
        name: string;
        avatarUrl?: string;
    };
    createdAt: string;
    editedAt?: string;
    isEdited?: boolean;
    upvotes: number;
    downvotes: number;
    user?: FirebaseUser | null;
};

export function EditableAnswerCard({
    id,
    content,
    author,
    createdAt,
    editedAt,
    isEdited,
    upvotes,
    downvotes,
    user,
}: EditableAnswerCardProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(content);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const canEdit = user && user.uid === author.id;

    const handleEdit = () => {
        setIsEditing(true);
        setEditContent(content);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditContent(content);
    };

    const handleSave = async () => {
        if (!user || !editContent.trim()) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Please enter some content.",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await editAnswer(id, editContent.trim(), user.uid);
            if (result.success) {
                toast({
                    title: "Answer Updated",
                    description: "Your answer has been updated successfully!",
                });
                setIsEditing(false);
                // Refresh the page to show updated content
                window.location.reload();
            } else {
                toast({
                    variant: "destructive",
                    title: "Update Failed",
                    description: result.error || "There was an error updating your answer.",
                });
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "There was an error updating your answer. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href={`/profile/${author.id}`} className="flex items-center gap-3 group">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={findImage(author.id).imageUrl || author.avatarUrl} alt={author.name} data-ai-hint={findImage(author.id).imageHint} />
                                <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-sm font-medium group-hover:text-accent transition-colors">{author.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {createdAt}
                                    {isEdited && (
                                        <span className="ml-1 text-muted-foreground/70">(edited)</span>
                                    )}
                                </p>
                            </div>
                        </Link>
                    </div>
                    {canEdit && !isEditing && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleEdit}
                            className="h-8 w-8 p-0"
                        >
                            <Edit2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                {isEditing ? (
                    <div className="space-y-3">
                        <Textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="min-h-[120px]"
                            placeholder="Edit your answer..."
                        />
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                onClick={handleSave}
                                disabled={isSubmitting || !editContent.trim()}
                            >
                                <Save className="h-4 w-4 mr-1" />
                                {isSubmitting ? "Saving..." : "Save"}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCancel}
                                disabled={isSubmitting}
                            >
                                <X className="h-4 w-4 mr-1" />
                                Cancel
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                        <p>{content}</p>
                    </div>
                )}
            </CardContent>
            {!isEditing && (
                <CardFooter className="flex items-center justify-between">
                    <VoteButtons 
                        initialUpvotes={upvotes} 
                        initialDownvotes={downvotes} 
                        contentId={id} 
                        contentType="answers" 
                        user={user} 
                    />
                </CardFooter>
            )}
        </Card>
    );
}
