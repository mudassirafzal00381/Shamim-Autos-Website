import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Rating({ value, count }: { value: number; count?: number }) {
  const score = Math.min(5, Math.max(0, value));
  const stars = (classes: string) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={cn('size-4 shrink-0', classes)} aria-hidden />
    ));

  return (
    <div className="flex items-center gap-2">
      <div role="img" aria-label={`Rated ${score.toFixed(1)} out of 5`} className="relative flex w-20">
        {stars('text-control')}
        <div
          className="absolute inset-y-0 left-0 flex overflow-hidden"
          style={{ width: `${(score / 5) * 100}%` }}
        >
          {stars('fill-fg text-fg')}
        </div>
      </div>
      {count !== undefined && (
        <span className="whitespace-nowrap text-muted type-small">
          <span className="sm:hidden" aria-hidden>
            ({count})
          </span>
          <span className="max-sm:sr-only">
            {count} {count === 1 ? 'review' : 'reviews'}
          </span>
        </span>
      )}
    </div>
  );
}
