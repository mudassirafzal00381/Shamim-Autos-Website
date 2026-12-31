'use client';

import { Heart } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/lib/utils';

/** The outline of lucide's heart, used to cut the liquid to shape. */
const HEART =
  'M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5';

/**
 * A heart that fills from the bottom with a small wave, and drains the same way. `moves` starts the movement:
 * leave it off until the first tap, so saved hearts are simply full when a page opens.
 */
export function LiquidHeart({ full, moves }: { full: boolean; moves: boolean }) {
  const id = useId();
  return (
    <span aria-hidden className={cn('relative grid size-5', moves && full && 'animate-heart-pop')}>
      <Heart
        className={cn('size-5 transition-colors duration-slow', full ? 'text-signal' : 'text-fg')}
        strokeWidth={2}
      />
      {(full || moves) && (
        <svg viewBox="0 0 24 24" className="absolute inset-0 size-5">
          <clipPath id={id}>
            <path d={HEART} />
          </clipPath>
          <g clipPath={`url(#${id})`}>
            <g className={cn('liquid', full ? 'liquid-in' : 'liquid-out', !moves && 'liquid-still')}>
              <path
                className="liquid-wave fill-signal"
                d="M-24 3q6 -3 12 0t12 0t12 0t12 0t12 0t12 0V30H-24Z"
              />
            </g>
          </g>
        </svg>
      )}
    </span>
  );
}
