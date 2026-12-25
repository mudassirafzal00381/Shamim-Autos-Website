'use client';

import { ThumbsUp } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from '@/lib/toast';
import { voteHelpful } from '@/actions/review-vote';
import { OFFLINE } from '@/lib/action-result';
import { cn } from '@/lib/utils';

export function HelpfulButton({ reviewId, initial }: { reviewId: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const [voted, setVoted] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={voted || pending}
      aria-pressed={voted}
      onClick={() =>
        startTransition(async () => {
          // Counted at once, and taken back if the server says no.
          setVoted(true);
          setCount(count + 1);
          const result = await voteHelpful(reviewId).catch(() => ({ ok: false as const, message: OFFLINE }));
          if (result.ok) return setCount(result.helpful);
          setVoted(false);
          setCount(count);
          toast.error(result.message);
        })
      }
      className={cn(
        'inline-flex h-11 items-center gap-2 rounded-pill border border-line-strong px-3 transition-colors type-small hover:border-fg disabled:cursor-default',
        voted && 'border-neon/50 text-accent-ink',
      )}
    >
      <ThumbsUp className="size-4" aria-hidden />
      {voted ? 'Thanks' : 'Helpful'}
      {count > 0 && <span className="text-muted tabular-nums">({count})</span>}
    </button>
  );
}
