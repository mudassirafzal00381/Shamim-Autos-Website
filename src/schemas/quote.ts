import { z } from 'zod';

/** What the browser asks to have priced. Prices always come back from the server. */
export const quoteRequestSchema = z.object({
  lines: z.array(z.object({ variantId: z.cuid(), quantity: z.int().min(1).max(999) })).max(60),
  coupon: z.string().trim().toUpperCase().max(40).optional(),
  city: z.string().trim().max(60).optional(),
  delivery: z.enum(['COURIER', 'PICKUP']).default('COURIER'),
  payment: z.enum(['COD', 'JAZZCASH', 'EASYPAISA', 'BANK_TRANSFER']).optional(),
});
export type QuoteRequest = z.input<typeof quoteRequestSchema>;
