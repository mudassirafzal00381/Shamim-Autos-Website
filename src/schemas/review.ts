import { z } from 'zod';

export const RATINGS = ['1', '2', '3', '4', '5'] as const;

export const reviewSchema = z.object({
  rating: z.enum(RATINGS, 'Choose 1 to 5 stars.').transform(Number),
  title: z.string().trim().max(80, 'Keep this under 80 characters.'),
  body: z
    .string()
    .trim()
    .min(10, 'Write a few words: does it fit, and how is the quality?')
    .max(2000, 'Keep this under 2,000 characters.'),
});

export type ReviewInput = z.input<typeof reviewSchema>;
