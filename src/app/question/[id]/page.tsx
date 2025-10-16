import { MainLayout } from '@/components/layout/main-layout';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { EditableAnswerCard } from '@/components/qa/editable-answer-card';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { getQuestionByIdServer } from '@/lib/server-database';
import { findImage } from '@/lib/placeholder-images';
import { RightSidebar } from '@/components/layout/right-sidebar';
import type { Question } from '@/lib/types';
import { AnswerForm } from '@/components/qa/answer-form';
import { QuestionVoteControl } from '@/components/qa/question-vote-control';
import { AnswersSection } from '@/components/qa/answers-section';
import { generateQuestionMetadata, generateQuestionStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo';
import type { Metadata } from 'next';

async function QuestionDisplay({ id }: { id: string }) {
  const question = await getQuestionByIdServer(id);

  if (!question) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Link href={`/profile/${question.author.id}`} className="flex items-center gap-3 group">
              <Avatar className="h-10 w-10">
                <AvatarImage src={findImage(question.author.id).imageUrl || question.author.avatarUrl} alt={question.author.name} data-ai-hint={findImage(question.author.id).imageHint} />
                <AvatarFallback>{question.author.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold group-hover:text-accent transition-colors">{question.author.name}</p>
                <p className="text-sm text-muted-foreground">{question.createdAt}</p>
              </div>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <h1 className="text-3xl font-bold font-headline mb-4">{question.title}</h1>
          <div className="prose prose-sm dark:prose-invert max-w-none mb-4">
            <p>{question.content}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {question.tags.map((tag: any) => (
              <Badge key={tag.id} variant="secondary">
                {tag.name}
              </Badge>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <QuestionVoteControl
            initialUpvotes={question.upvotes}
            initialDownvotes={question.downvotes}
            questionId={question.id}
          />
        </CardFooter>
      </Card>

      <AnswersSection answers={question.answers} />
      
      <Separator />

      <AnswerForm questionId={question.id} />

    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const question = await getQuestionByIdServer(id);
  
  if (!question) {
    return {
      title: 'Question Not Found | PodDB Community',
      description: 'The question you are looking for could not be found.',
    };
  }
  
  return generateQuestionMetadata(question);
}

export default async function QuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const question = await getQuestionByIdServer(id);
  
  if (!question) {
    notFound();
  }
  
  return (
    <>
      {/* Structured Data for Question */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateQuestionStructuredData(question))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbStructuredData([
            { name: 'Home', url: 'https://community.poddb.pro' },
            { name: 'Forum', url: 'https://community.poddb.pro/forum' },
            { name: question.title, url: `https://community.poddb.pro/question/${question.id}` }
          ]))
        }}
      />
      
      <MainLayout sidebar={<RightSidebar />}>
        <QuestionDisplay id={id} />
      </MainLayout>
    </>
  );
}
