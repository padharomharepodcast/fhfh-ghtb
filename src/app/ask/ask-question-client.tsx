'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createQuestionClient, createArticleClient, createPollClient } from '@/lib/client-database';
import { 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Plus,
  Lightbulb,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  X,
  Trash2
} from 'lucide-react';

const questionSchema = z.object({
  title: z.string().min(15, { message: 'Title must be at least 15 characters.' }),
  content: z.string().min(20, { message: 'Content must be at least 20 characters.' }),
  tags: z.string().min(3, { message: 'Please add at least one tag.' }),
});

const articleSchema = z.object({
  title: z.string().min(15, { message: 'Title must be at least 15 characters.' }),
  content: z.string().min(20, { message: 'Content must be at least 20 characters.' }),
  bannerImage: z.string().url({ message: 'Please enter a valid banner image URL.' }),
  tags: z.string().min(3, { message: 'Please add at least one tag.' }),
});

const pollSchema = z.object({
  question: z.string().min(15, { message: 'Question must be at least 15 characters.' }),
  options: z.array(z.object({
    text: z.string().min(1, { message: 'Option text is required.' })
  })).min(2, { message: 'Please provide at least 2 options.' }).max(10, { message: 'Maximum 10 options allowed.' }),
  allowMultipleVotes: z.boolean().default(false),
});

type QuestionFormValues = z.infer<typeof questionSchema>;
type ArticleFormValues = z.infer<typeof articleSchema>;
type PollFormValues = z.infer<typeof pollSchema>;

export function AskQuestionClient({ defaultTab = 'question' }: { defaultTab?: 'question' | 'article' | 'poll' }) {
  const { toast } = useToast();
  const router = useRouter();
  const { user: currentUser, loading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const questionForm = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: { title: '', content: '', tags: '' },
  });

  const articleForm = useForm<ArticleFormValues>({
    resolver: zodResolver(articleSchema),
    defaultValues: { title: '', content: '', bannerImage: '', tags: '' },
  });

  const pollForm = useForm<PollFormValues>({
    resolver: zodResolver(pollSchema),
    defaultValues: { 
      question: '', 
      options: [
        { text: '' },
        { text: '' },
        { text: '' },
        { text: '' }
      ],
      allowMultipleVotes: false
    },
  });

  const onQuestionSubmit: SubmitHandler<QuestionFormValues> = async (data) => {
    if (!currentUser) return;
    setIsSubmitting(true);
    try {
      const result = await createQuestionClient({ ...data, userId: currentUser.id });
      if (result.success && result.id) {
        toast({ title: "Success!", description: "Your question has been posted." });
        router.push(`/question/${result.id}`);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onArticleSubmit: SubmitHandler<ArticleFormValues> = async (data) => {
    if (!currentUser) return;
    setIsSubmitting(true);
    try {
      const description = data.content.replace(/<[^>]*>/g, '').substring(0, 200) + '...';
      const result = await createArticleClient({ 
        ...data, 
        description,
        url: data.bannerImage,
        userId: currentUser.id 
      });
      console.log('📄 Article creation result:', result);
      if (result.success) {
        toast({ title: "Success!", description: "Your article has been posted." });
        console.log('📄 Redirecting to article:', `/articles/${result.id}`);
        router.push(`/articles/${result.id}`);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onPollSubmit: SubmitHandler<PollFormValues> = async (data) => {
    if (!currentUser) return;
    setIsSubmitting(true);
    try {
      // Convert options array to proper format
      const optionsArray = data.options
        .filter(option => option.text.trim() !== '')
        .map(option => ({ text: option.text.trim() }));
      
      const result = await createPollClient({ 
        question: data.question,
        options: JSON.stringify(optionsArray),
        userId: currentUser.id 
      });
      if (result.success) {
        toast({ title: "Success!", description: "Your poll has been posted." });
        router.push(`/polls`);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Create Content</h1>
          <p className="text-muted-foreground mt-1">
            Share your knowledge, ask questions, or engage the community with polls
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            Community
          </Badge>
        </div>
      </div>

      {/* Content Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Ask Questions</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Get help from the community with your podcasting questions
            </p>
            <div className="flex items-center gap-2 text-xs text-blue-600">
              <TrendingUp className="h-3 w-3" />
              <span>Get expert answers</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Share Articles</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Share valuable resources and insights with the community
            </p>
            <div className="flex items-center gap-2 text-xs text-green-600">
              <Lightbulb className="h-3 w-3" />
              <span>Share knowledge</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-lg">Create Polls</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Engage the community and gather opinions on topics
            </p>
            <div className="flex items-center gap-2 text-xs text-orange-600">
              <Users className="h-3 w-3" />
              <span>Community engagement</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Post
          </CardTitle>
          <CardDescription>
            Choose the type of content you want to create and fill out the form below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={defaultTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="question" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Question
              </TabsTrigger>
              <TabsTrigger value="article" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Article
              </TabsTrigger>
              <TabsTrigger value="poll" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Poll
              </TabsTrigger>
            </TabsList>
          <TabsContent value="question">
            <Form {...questionForm}>
              <form onSubmit={questionForm.handleSubmit(onQuestionSubmit)} className="space-y-6 pt-4">
                <FormField name="title" control={questionForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Title</Label>
                    <FormControl><Input placeholder="e.g. What is the best microphone for recording vocals?" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField name="content" control={questionForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Content</Label>
                    <FormControl><Textarea placeholder="Include all the information someone would need to answer your question." className="min-h-[200px]" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField name="tags" control={questionForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Tags</Label>
                    <FormControl><Input placeholder="e.g. (gear production marketing)" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Usually answered within 24 hours</span>
                  </div>
                  <Button size="lg" type="submit" disabled={isSubmitting || !currentUser}>
                    {isSubmitting ? 'Posting...' : 'Post Your Question'}
                  </Button>
                </div>
              </form>
            </Form>
          </TabsContent>
          <TabsContent value="article">
            <Form {...articleForm}>
              <form onSubmit={articleForm.handleSubmit(onArticleSubmit)} className="space-y-6 pt-4">
                <FormField name="title" control={articleForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Title</Label>
                    <FormControl><Input placeholder="e.g. Top 5 Podcasting Microphones in 2024" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField name="bannerImage" control={articleForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Banner Image URL</Label>
                    <FormControl>
                      <div className="space-y-3">
                        <Input 
                          placeholder="https://example.com/banner-image.jpg" 
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                          }}
                        />
                        {field.value && (
                          <div className="border border-input rounded-lg overflow-hidden">
                            <div className="p-2 bg-muted/50 text-sm text-muted-foreground">
                              Banner Image Preview:
                            </div>
                            <div className="relative w-full aspect-video overflow-hidden">
                              <img 
                                src={field.value} 
                                alt="Banner preview"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  const errorDiv = e.currentTarget.nextElementSibling as HTMLElement;
                                  if (errorDiv) errorDiv.style.display = 'block';
                                }}
                              />
                              <div 
                                className="hidden w-full h-full flex items-center justify-center bg-muted text-muted-foreground"
                                style={{ display: 'none' }}
                              >
                                <div className="text-center">
                                  <div className="text-sm font-medium">Failed to load image</div>
                                  <div className="text-xs">Please check the URL</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField name="content" control={articleForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Article Content</Label>
                    <FormControl>
                      <RichTextEditor 
                        content={field.value} 
                        onChange={field.onChange}
                        placeholder="Write your article content here. You can add images, videos, links, and format your text..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField name="tags" control={articleForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Tags</Label>
                    <FormControl><Input placeholder="e.g. (gear reviews)" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4" />
                    <span>Articles are reviewed before publishing</span>
                  </div>
                  <Button size="lg" type="submit" disabled={isSubmitting || !currentUser}>
                    {isSubmitting ? 'Posting...' : 'Post Your Article'}
                  </Button>
                </div>
              </form>
            </Form>
          </TabsContent>
          <TabsContent value="poll">
            <Form {...pollForm}>
              <form onSubmit={pollForm.handleSubmit(onPollSubmit)} className="space-y-6 pt-4">
                <FormField name="question" control={pollForm.control} render={({ field }) => (
                  <FormItem>
                    <Label>Poll Question</Label>
                    <FormControl><Input placeholder="e.g. What is your favorite podcasting genre?" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                
                <div className="space-y-4">
                  <Label>Poll Options</Label>
                  <FormField name="options" control={pollForm.control} render={({ field }) => (
                    <FormItem>
                      <div className="space-y-3">
                        {field.value.map((option, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <FormControl>
                              <Input 
                                placeholder={`Option ${index + 1}`}
                                value={option.text}
                                onChange={(e) => {
                                  const newOptions = [...field.value];
                                  newOptions[index] = { text: e.target.value };
                                  field.onChange(newOptions);
                                }}
                              />
                            </FormControl>
                            {field.value.length > 2 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const newOptions = field.value.filter((_, i) => i !== index);
                                  field.onChange(newOptions);
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        {field.value.length < 10 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              field.onChange([...field.value, { text: '' }]);
                            }}
                            className="w-full"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Option
                          </Button>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField name="allowMultipleVotes" control={pollForm.control} render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <Label>Allow Multiple Votes</Label>
                      <p className="text-sm text-muted-foreground">
                        Users can vote for multiple options
                      </p>
                    </div>
                  </FormItem>
                )} />

                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>Polls are public and visible to all users</span>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        // Reset form to create another poll
                        pollForm.reset({
                          question: '',
                          options: [
                            { text: '' },
                            { text: '' },
                            { text: '' },
                            { text: '' }
                          ],
                          allowMultipleVotes: false
                        });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Another Poll
                    </Button>
                    <Button size="lg" type="submit" disabled={isSubmitting || !currentUser}>
                      {isSubmitting ? 'Posting...' : 'Post Your Poll'}
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
    </div>
  );
}
