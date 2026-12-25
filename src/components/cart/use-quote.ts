'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Quote } from '@/lib/quote';
import type { QuoteRequest } from '@/schemas/quote';

export async function fetchQuote(body: string, signal?: AbortSignal): Promise<Quote> {
  const response = await fetch('/api/quote', {
    method: 'POST',
    body,
    headers: { 'Content-Type': 'application/json' },
    signal,
  });
  if (!response.ok) throw new Error(`Quote failed: ${response.status}`);
  return response.json();
}

/** Prices a cart whenever it changes. Keeps the last answer on screen while a new one loads. */
export function useQuote(request: QuoteRequest | null) {
  const body = request && JSON.stringify(request);
  const [answer, setAnswer] = useState<{ body: string; quote: Quote; at: number } | null>(null);
  const [failedBody, setFailedBody] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    if (!body) return;
    const controller = new AbortController();
    // Waits for quick taps on "One more" to finish.
    const timer = setTimeout(
      async () => {
        try {
          const quote = await fetchQuote(body, controller.signal);
          setAnswer({ body, quote, at: Date.now() });
          setFailedBody(null);
        } catch {
          if (!controller.signal.aborted) setFailedBody(body);
        }
      },
      first.current ? 0 : 150,
    );
    first.current = false;
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [body, attempt]);

  return {
    quote: body ? (answer?.quote ?? null) : null,
    /** True while the numbers on screen are not yet for the current cart. */
    pending: Boolean(body) && answer?.body !== body && failedBody !== body,
    /** When the prices on screen were worked out. */
    quotedAt: answer?.at ?? 0,
    failed: Boolean(body) && failedBody === body,
    retry: useCallback(() => {
      setFailedBody(null);
      setAttempt((value) => value + 1);
    }, []),
    /** Puts a quote from another answer (for example a refused order) on screen. */
    replace: useCallback((quote: Quote) => body && setAnswer({ body, quote, at: Date.now() }), [body]),
  };
}
