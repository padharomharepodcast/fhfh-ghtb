'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { postArticle } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const articleSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
  tags: z.string().min(1, 'Please add at least one tag.'),
});

export function CreateArticleClient({ userId }: { userId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(articleSchema),
  });

  const onSubmit = async (data: z.infer<typeof articleSchema>) => {
    setIsSubmitting(true);
    const result = await postArticle({ ...data, content, userId });
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Article Posted!',
        description: 'Your article has been successfully posted.',
      });
      router.push('/articles');
    } else {
      toast({
        title: 'Error',
        description: result.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create a New Article</CardTitle>
        <CardDescription>Share your knowledge with the community.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Input placeholder="Article Title" {...register('title')} />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message as string}</p>}
          </div>
          <div>
            <Input placeholder="Short Description" {...register('description')} />
            {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message as string}</p>}
          </div>
          <div>
            <div
              contentEditable
              onInput={(e) => setContent(e.currentTarget.innerHTML)}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[200px]"
            />
          </div>
          <div>
            <Input placeholder="Tags (e.g., podcasting, audio, marketing)" {...register('tags')} />
            {errors.tags && <p className="text-red-500 text-sm mt-1">{errors.tags.message as string}</p>}
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Publishing...' : 'Publish Article'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
