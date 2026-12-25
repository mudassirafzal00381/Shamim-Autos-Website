import { z } from 'zod';
import { CONTACT_TOPICS } from '@/config/contact-topics';
import { normalizeMobile } from '@/lib/phone';

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Tell us your name.').max(80),
  phone: z
    .string()
    .trim()
    .refine((value) => normalizeMobile(value) !== null, 'Enter a Pakistani mobile number, like 0333-6021857.')
    .transform((value) => normalizeMobile(value)!),
  email: z.union([
    z.literal(''),
    z.string().trim().toLowerCase().pipe(z.email('Enter a full email, or leave it empty.').max(254)),
  ]),
  topic: z.enum(CONTACT_TOPICS.map((topic) => topic.key)),
  message: z
    .string()
    .trim()
    .min(10, 'Write a few words, so we can help.')
    .max(2000, 'Keep it under 2,000 characters.'),
  /** Hidden from people. Only bots fill it in. */
  website: z.string().max(200),
});

export type ContactInput = z.input<typeof contactSchema>;
