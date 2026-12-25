'use client';

import { useSyncExternalStore } from 'react';
import { hasHours, openState, type WeekHours } from '@/lib/opening-hours';
import { cn } from '@/lib/utils';

const everyMinute = (update: () => void) => {
  const timer = setInterval(update, 30_000);
  return () => clearInterval(timer);
};
const thisMinute = () => Math.floor(Date.now() / 60_000);

/** "Open now" or "Closed", worked out in the browser every minute, because the page itself is stored for an hour. */
export function OpenBadge({ week, closedDays }: { week: WeekHours; closedDays: string[] }) {
  const minute = useSyncExternalStore(everyMinute, thisMinute, () => null);
  if (!hasHours(week)) return null;
  // Keeps its place until the time is known, so nothing jumps.
  if (minute === null) return <span aria-hidden className="block h-9" />;
  const state = openState(week, closedDays, new Date(minute * 60_000));
  return (
    <p className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 type-small" data-testid="open-badge">
      <span
        className={cn(
          'inline-flex h-9 items-center gap-2 rounded-pill border px-4 font-medium',
          state.open ? 'border-accent-ink/50 text-accent-ink' : 'border-line-strong text-muted',
        )}
      >
        <span aria-hidden className="relative grid size-2 place-items-center">
          {state.open && <span className="absolute size-full animate-pulse-ring rounded-full bg-neon" />}
          <span className={cn('size-2 rounded-full', state.open ? 'bg-neon-deep' : 'bg-muted')} />
        </span>
        {state.open ? 'Open now' : 'Closed'}
      </span>
      <span className="text-muted">
        {state.open ? state.until && `Until ${state.until}` : state.next && `Opens ${state.next}`}
      </span>
    </p>
  );
}
