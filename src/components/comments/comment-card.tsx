import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VoteButtons } from '@/components/qa/vote-buttons';
import Link from 'next/link';
import { findImage } from '@/lib/placeholder-images';
import type { FirebaseUser } from '@/lib/database';

type CommentCardProps = {
    id: string;
    content: string;
    author: {
        id: string;
        name: string;
        avatarUrl?: string;
    };
    createdAt: string;
    upvotes: number;
    downvotes: number;
    user?: FirebaseUser | null;
};

export function CommentCard({
    id,
    content,
    author,
    createdAt,
    upvotes,
    downvotes,
    user,
}: CommentCardProps) {
    return (
        <Card className="border-l-4 border-l-accent/20">
            <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                    <Link href={`/profile/${author.id}`} className="flex items-center gap-3 group">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={findImage(author.id).imageUrl || author.avatarUrl} alt={author.name} data-ai-hint={findImage(author.id).imageHint} />
                            <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-sm font-medium group-hover:text-accent transition-colors">{author.name}</p>
                            <p className="text-xs text-muted-foreground">{createdAt}</p>
                        </div>
                    </Link>
                </div>
            </CardHeader>
            <CardContent>
                <div className="prose prose-sm dark:prose-invert max-w-none mb-4">
                    <p>{content}</p>
                </div>
                <div className="flex items-center justify-between">
                    <VoteButtons 
                        initialUpvotes={upvotes} 
                        initialDownvotes={downvotes} 
                        contentId={id} 
                        contentType="comments" 
                        user={user} 
                    />
                </div>
            </CardContent>
        </Card>
    );
}
