import { MainLayout } from '@/components/layout/main-layout';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { AskQuestionClient } from './ask-question-client';

export default function AskQuestionPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ tab?: string }> 
}) {
  return (
    <MainLayout sidebar={<RightSidebar />}>
      <AskQuestionClientWrapper searchParams={searchParams} />
    </MainLayout>
  );
}

async function AskQuestionClientWrapper({ 
  searchParams 
}: { 
  searchParams: Promise<{ tab?: string }> 
}) {
  const params = await searchParams;
  const defaultTab = params.tab === 'article' || params.tab === 'poll' ? params.tab : 'question';
  
  return <AskQuestionClient defaultTab={defaultTab as 'question' | 'article' | 'poll'} />;
}
