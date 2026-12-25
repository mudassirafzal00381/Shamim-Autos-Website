'use client';

import { useNavRouter } from '@/hooks/use-nav-router';
import { useState } from 'react';
import { useDeliveryCity } from '@/hooks/use-delivery-city';
import { useHydrated } from '@/hooks/use-hydrated';
import { hasIssues } from '@/lib/quote';
import type { QuoteRequest } from '@/schemas/quote';
import { toast } from '@/lib/toast';
import { useCart } from '@/stores/cart';
import { fetchQuote, useQuote } from './use-quote';

/** Prices this new are not checked again on the way to checkout, which works them out itself anyway. */
const FRESH = 60_000;

/** The cart with live prices, and a checkout button handler that checks older prices again first. */
export function useCartQuote() {
  const router = useNavRouter();
  const hydrated = useHydrated();
  const lines = useCart((state) => state.lines);
  const coupon = useCart((state) => state.coupon);
  const [city] = useDeliveryCity();
  const [checking, setChecking] = useState(false);

  const request: QuoteRequest | null =
    hydrated && lines.length ? { lines, ...(coupon && { coupon }), ...(city && { city }) } : null;
  const result = useQuote(request);

  /** True when checkout was opened. */
  const goToCheckout = async (): Promise<boolean> => {
    const { quote, pending, quotedAt } = result;
    if (quote && !pending && !hasIssues(quote) && Date.now() - quotedAt < FRESH) {
      router.push('/checkout');
      return true;
    }
    setChecking(true);
    try {
      const fresh = await fetchQuote(JSON.stringify(request));
      if (hasIssues(fresh)) {
        result.replace(fresh);
        toast.error('Some items changed', { description: 'Check the items marked in red.' });
        return false;
      }
      router.push('/checkout');
      return true;
    } catch {
      toast.error('We could not check your cart', { description: 'Check your connection and try again.' });
      return false;
    } finally {
      setChecking(false);
    }
  };

  return { ...result, hydrated, city, isEmpty: hydrated && lines.length === 0, checking, goToCheckout };
}
