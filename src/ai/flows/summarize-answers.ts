'use server';

/**
 * @fileOverview Provides AI-powered summaries of user-submitted answers to questions.
 *
 * - summarizeAnswer - A function that takes an answer text and returns a concise summary.
 * - SummarizeAnswerInput - The input type for the summarizeAnswer function.
 * - SummarizeAnswerOutput - The return type for the summarizeAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeAnswerInputSchema = z.object({
  answerText: z
    .string()
    .describe('The full text of the answer to be summarized.'),
});
export type SummarizeAnswerInput = z.infer<typeof SummarizeAnswerInputSchema>;

const SummarizeAnswerOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the answer, highlighting the key points.'),
});
export type SummarizeAnswerOutput = z.infer<typeof SummarizeAnswerOutputSchema>;

export async function summarizeAnswer(input: SummarizeAnswerInput): Promise<SummarizeAnswerOutput> {
  return summarizeAnswerFlow(input);
}

const summarizeAnswerPrompt = ai.definePrompt({
  name: 'summarizeAnswerPrompt',
  input: {schema: SummarizeAnswerInputSchema},
  output: {schema: SummarizeAnswerOutputSchema},
  prompt: `Summarize the following answer in a concise manner, highlighting the key points and main arguments. Aim for a summary that is no more than three sentences long.\n\nAnswer:\n{{{answerText}}}`,
});

const summarizeAnswerFlow = ai.defineFlow(
  {
    name: 'summarizeAnswerFlow',
    inputSchema: SummarizeAnswerInputSchema,
    outputSchema: SummarizeAnswerOutputSchema,
  },
  async input => {
    const {output} = await summarizeAnswerPrompt(input);
    return output!;
  }
);
