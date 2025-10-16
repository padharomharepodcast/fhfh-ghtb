'use server';
/**
 * @fileOverview This file configures and initializes the Genkit AI tools,
 * including defining and loading all AI flows used in the application. It serves as
 * the central entry point for development-related AI functionalities.
 */
import {config} from 'dotenv';
config();

import '@/ai/flows/summarize-answers.ts';
import '@/ai/flows/translate-text.ts';
