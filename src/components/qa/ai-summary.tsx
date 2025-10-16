'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, Bot } from 'lucide-react';
import { summarizeAnswer } from '@/ai/flows/summarize-answers';
import { useToast } from '@/hooks/use-toast';

type AiSummaryProps = {
  answerText: string;
};

export function AiSummary({ answerText }: AiSummaryProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const handleSummarize = async () => {
    if (summary) {
      setIsOpen(!isOpen);
      return;
    }
    
    setIsLoading(true);
    setIsOpen(true);
    try {
      const result = await summarizeAnswer({ answerText });
      setSummary(result.summary);
    } catch (error) {
      console.error('Failed to summarize answer:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate AI summary. Please try again.",
      });
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTriggerClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isOpen) {
      handleSummarize();
    } else {
      setIsOpen(false);
    }
  };

  return (
    <Accordion type="single" collapsible className="w-full" value={isOpen ? "item-1" : ""} onValueChange={(value) => setIsOpen(value === "item-1")}>
      <AccordionItem value="item-1" className="border-none">
          <AccordionTrigger onClick={handleSummarize} disabled={isLoading} className="p-0 hover:no-underline">
            <div className="text-muted-foreground hover:text-accent gap-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent h-10 px-4 py-2">
              <Sparkles className="h-4 w-4" />
              {isLoading ? 'Generating...' : (summary ? 'AI Summary' : 'Summarize with AI')}
            </div>
          </AccordionTrigger>
        <AccordionContent>
          <div className="prose prose-sm dark:prose-invert p-4 border rounded-md bg-secondary/30 relative">
            <Bot className="absolute top-3 right-3 h-5 w-5 text-muted-foreground" />
            {isLoading && <Skeleton className="h-16 w-full" />}
            {summary && <p>{summary}</p>}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
