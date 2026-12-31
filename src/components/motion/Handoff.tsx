'use client';

import { type ReactNode, useState } from 'react';
import { cn } from '@/lib/utils';

type ArriveProps = { ghost: ReactNode; children: ReactNode; className?: string };

/** Content that has just replaced a skeleton: it fades in while the skeleton fades away on top of it. */
export function Arrive({ ghost, children, className }: ArriveProps) {
  const [gone, setGone] = useState(false);
  return (
    <div className={cn('relative', className)}>
      <div className="animate-fade-in">{children}</div>
      {!gone && (
        <div
          aria-hidden
          inert
          className="pointer-events-none absolute inset-0 animate-handoff overflow-hidden"
          onAnimationEnd={(event) => event.target === event.currentTarget && setGone(true)}
        >
          {ghost}
        </div>
      )}
    </div>
  );
}

/**
 * A skeleton until the content is `ready`, then a crossfade. The skeleton lies over the content while it goes, so
 * nothing below moves twice. Content that was ready from the start simply shows.
 */
export function Handoff({ ready, ghost, children, className }: ArriveProps & { ready: boolean }) {
  const [waited] = useState(!ready);
  if (!ready) return <div className={className}>{ghost}</div>;
  if (!waited) return <div className={className}>{children}</div>;
  return (
    <Arrive ghost={ghost} className={className}>
      {children}
    </Arrive>
  );
}
