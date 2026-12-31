'use client';

import { type ReactNode, Suspense, useState } from 'react';
import { Arrive } from '@/components/motion/Handoff';

type Props = { whole: boolean; fallback: ReactNode; children: ReactNode };

/**
 * Around a list of products. When filters change, the placeholder shows at once and fades into the list. When the page itself is opened,
 * the list comes with it: React holds back parts that arrive later for a moment, and the first pictures with them.
 * Decided once, so "Load more" grows the list in place either way.
 */
export function ListFrame({ whole, fallback, children }: Props) {
  const [together] = useState(whole);
  if (together) return children;
  return (
    <Suspense fallback={fallback}>
      <Arrive ghost={fallback}>{children}</Arrive>
    </Suspense>
  );
}
