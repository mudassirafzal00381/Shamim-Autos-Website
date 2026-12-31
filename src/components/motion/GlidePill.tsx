'use client';

import { useLayoutEffect, useRef } from 'react';
import { glide, play } from '@/lib/motion';
import { cn } from '@/lib/utils';

type Place = { x: number; y: number; width: number; height: number; until: number };

/** Where each group's pill was last. Kept for a moment after it goes, so it also glides into a new page. */
const places = new Map<string, Place>();
const KEEP = 4000;

/**
 * The highlight behind the active item of a group. Render it inside that item only and put `data-glide` on the group:
 * motion.css then lets it pass under the other labels. The next item to get one sees it glide over from the last.
 */
export function GlidePill({ group, className }: { group: string; className?: string }) {
  const pill = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const node = pill.current;
    const track = node?.closest('[data-glide]');
    if (!node || !track) return;
    const measure = (until: number): Place => {
      const box = node.getBoundingClientRect();
      const frame = track.getBoundingClientRect();
      return {
        x: box.x - frame.x + track.scrollLeft,
        y: box.y - frame.y,
        width: box.width,
        height: box.height,
        until,
      };
    };
    const place = measure(Infinity);
    const before = places.get(group);
    places.set(group, place);
    // The same item drawn again: nothing to glide.
    const moved = before && (Math.abs(before.x - place.x) > 1 || Math.abs(before.y - place.y) > 1);
    if (before && moved && before.until > Date.now() && before.width && place.width)
      void play(
        node,
        glide(
          before.x - place.x,
          before.y - place.y,
          before.width / place.width,
          before.height / place.height,
        ),
      );
    return () => {
      places.set(group, { ...place, until: Date.now() + KEEP });
    };
  }, [group]);

  return (
    <span
      ref={pill}
      aria-hidden
      data-pill
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 origin-top-left rounded-[inherit]',
        className,
      )}
    />
  );
}
