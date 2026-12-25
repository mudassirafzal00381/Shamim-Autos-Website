import type { TrackedItem } from './analytics';
import type { DeliveryMethod, PaymentMethod } from './order-status';
import type { ShippingQuote } from './pricing';

export type QuoteLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  variantName: string | null;
  sku: string;
  image: { url: string; alt: string } | null;
  unitPrice: number;
  compareAt: number | null;
  stock: number;
  /** What the customer asked for, and what we can sell. */
  wanted: number;
  quantity: number;
  issue: 'sold-out' | 'reduced' | null;
};

export type Quote = {
  lines: QuoteLine[];
  /** Ids in the cart that are no longer sold at all. */
  missing: string[];
  subtotal: number;
  discount: number;
  coupon: { code: string; freeShipping: boolean } | null;
  couponError: string | null;
  delivery: DeliveryMethod;
  /** Null for pickup, or when we have no courier price for the parcel. */
  shipping: ShippingQuote | null;
  codFee: number;
  total: number;
  payments: {
    method: PaymentMethod;
    label: string;
    description: string;
    fee: number;
    problem: string | null;
  }[];
  pickupEnabled: boolean;
};

/** The cart as the shop's statistics count it. */
export const quoteItems = (quote: Quote): TrackedItem[] =>
  quote.lines
    .filter((line) => line.quantity > 0)
    .map((line) => ({
      sku: line.sku,
      name: line.name,
      variant: line.variantName,
      price: line.unitPrice,
      quantity: line.quantity,
    }));

/** True when the cart changed under the customer and they should look at it before paying. */
export const hasIssues = (quote: Quote) =>
  quote.missing.length > 0 || quote.lines.some((line) => line.issue !== null);
