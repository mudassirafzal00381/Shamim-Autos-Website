import { z } from 'zod';
import { isCommonPassword } from './account';

export const staffRole = z.enum(['STAFF', 'MANAGER', 'OWNER'], 'Choose a role.');

export const newStaffSchema = z.object({
  name: z.string().trim().min(2, 'Enter their name.').max(80),
  email: z.email('Enter a valid email.').trim().toLowerCase(),
  role: staffRole,
});
export type NewStaffInput = z.input<typeof newStaffSchema>;

export const passwordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password.'),
    next: z
      .string()
      .min(10, 'Use at least 10 characters.')
      .refine((value) => new TextEncoder().encode(value).length <= 72, 'That password is too long.')
      .refine((value) => !isCommonPassword(value), 'That password is too easy to guess. Try another one.')
      .regex(/[a-z]/i, 'Mix letters and numbers.')
      .regex(/\d/, 'Mix letters and numbers.'),
    repeat: z.string(),
  })
  .refine((value) => value.next === value.repeat, { path: ['repeat'], message: 'The two passwords differ.' });
export type PasswordInput = z.input<typeof passwordSchema>;
