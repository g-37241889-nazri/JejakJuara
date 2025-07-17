'use server';

/**
 * @fileOverview Predicts athlete performance in upcoming events based on historical data.
 *
 * - predictAthletePerformance - A function that predicts athlete performance.
 * - PredictAthletePerformanceInput - The input type for the predictAthletePerformance function.
 * - PredictAthletePerformanceOutput - The return type for the predictAthletePerformance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictAthletePerformanceInputSchema = z.object({
  athleteName: z.string().describe('The name of the athlete.'),
  pastPerformances: z
    .array(z.object({
      eventName: z.string().describe('The name of the past event.'),
      date: z.string().describe('The date of the past event (YYYY-MM-DD).'),
      time: z.number().describe('The time taken to complete the event, in seconds.'),
    }))
    .describe('Array of past performances for the athlete.'),
  upcomingEventName: z.string().describe('The name of the upcoming event.'),
});
export type PredictAthletePerformanceInput = z.infer<typeof PredictAthletePerformanceInputSchema>;

const PredictAthletePerformanceOutputSchema = z.object({
  predictedTime: z.number().describe('The predicted time for the athlete in the upcoming event, in seconds.'),
  predictedRank: z.string().describe('The predicted rank of the athlete in the upcoming event (e.g., 1st, 2nd, 3rd).'),
  confidenceLevel: z
    .string()
    .describe('A qualitative assessment of the confidence level of the prediction (e.g., High, Medium, Low).'),
  rationale: z.string().describe('Explanation of why the model made the prediction it did.'),
});
export type PredictAthletePerformanceOutput = z.infer<typeof PredictAthletePerformanceOutputSchema>;

export async function predictAthletePerformance(input: PredictAthletePerformanceInput): Promise<PredictAthletePerformanceOutput> {
  return predictAthletePerformanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictAthletePerformancePrompt',
  input: {schema: PredictAthletePerformanceInputSchema},
  output: {schema: PredictAthletePerformanceOutputSchema},
  prompt: `You are an AI expert in predicting athlete performance based on their historical data.

  Given the following athlete's past performances, predict their performance in the upcoming event.

  Athlete Name: {{{athleteName}}}
  Past Performances:
  {{#each pastPerformances}}
  - Event: {{{eventName}}}, Date: {{{date}}}, Time: {{{time}}} seconds
  {{/each}}
  Upcoming Event: {{{upcomingEventName}}}

  Consider factors such as consistency, improvement over time, and the nature of the upcoming event.
  Provide a predicted time, predicted rank, a qualitative confidence level (High, Medium, Low), and a rationale for your prediction.
  Be clear about any assumptions you are making to clarify your rationale.
  `,
});

const predictAthletePerformanceFlow = ai.defineFlow(
  {
    name: 'predictAthletePerformanceFlow',
    inputSchema: PredictAthletePerformanceInputSchema,
    outputSchema: PredictAthletePerformanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
