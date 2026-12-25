import { z } from 'zod';
import { resolveVehicle } from '@/lib/vehicle';
import { addressFields, mobileField, nameField, optionalEmail, withAddressRules } from './checkout';

/** The ones people try first, and one character or a simple run repeated. */
const COMMON =
  /^(password|passw0rd|pakistan|iloveyou|qwerty|qwertyui|asdfghjk|abcd|abcdefgh|welcome|admin|admin123|bismillah|allah786|lahore|karachi|cricket|toyota|honda|suzuki|corolla|shamim|shamimautos)[\d!@#.]*$/i;
const RUN = '01234567890123456789 98765432109876543210';
export const isCommonPassword = (value: string) =>
  COMMON.test(value) || /^(.{1,3})\1+$/.test(value) || RUN.includes(value);

export const passwordField = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .refine((value) => !isCommonPassword(value), 'That password is too easy to guess. Try another one.')
  // bcrypt ignores everything after 72 bytes.
  .refine((value) => new TextEncoder().encode(value).length <= 72, 'That password is too long.');

export const signInSchema = z.object({
  login: z.string().trim().min(1, 'Enter your email or mobile number.').max(254),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const signUpSchema = z.object({
  name: nameField,
  phone: mobileField,
  email: optionalEmail,
  password: passwordField,
});

export const forgotPasswordSchema = z.object({ login: signInSchema.shape.login });

export const resetPasswordSchema = z
  .object({ password: passwordField, again: z.string() })
  .refine((value) => value.password === value.again, {
    path: ['again'],
    message: 'The two passwords are not the same.',
  });

export const profileSchema = z.object({
  name: nameField,
  phone: mobileField,
  email: optionalEmail,
  /** Needed only when the mobile number or email changes. */
  password: z.string().max(200),
});

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password.').max(200),
    password: passwordField,
    again: z.string(),
  })
  .refine((value) => value.password === value.again, {
    path: ['again'],
    message: 'The two passwords are not the same.',
  });

export const savedAddressSchema = withAddressRules(
  z.object({
    label: z.string().trim().max(30, 'Keep this under 30 characters.'),
    name: nameField,
    phone: mobileField,
    ...addressFields,
    isDefault: z.boolean(),
  }),
);

export const vehicleSchema = z
  .object({ make: z.string(), model: z.string(), year: z.number(), variant: z.string().optional() })
  .transform((value, context) => {
    const vehicle = resolveVehicle(value);
    if (vehicle) return vehicle;
    context.addIssue({ code: 'custom', message: 'Choose a make, model and year.' });
    return z.NEVER;
  });

export const syncSchema = z.object({
  cart: z.array(z.object({ variantId: z.cuid(), quantity: z.int().min(1).max(999) })).max(60),
  wishlist: z.array(z.cuid()).max(200),
});
export type SavedLists = z.output<typeof syncSchema>;
