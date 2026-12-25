'use client';

import type { PointerEvent, ReactNode } from 'react';

const LEAN = 7;

/** Leans the `.tilt` tile under the mouse towards it. One listener for the whole grid. */
export function TiltArea({ children, className }: { children: ReactNode; className?: string }) {
  const tileOf = (event: PointerEvent) =>
    event.pointerType === 'mouse' ? (event.target as Element).closest<HTMLElement>('.tilt') : null;

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const tile = tileOf(event);
        if (!tile) return;
        const box = tile.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        tile.style.setProperty('--tilt-x', `${(-y * LEAN).toFixed(2)}deg`);
        tile.style.setProperty('--tilt-y', `${(x * LEAN).toFixed(2)}deg`);
      }}
      onPointerOut={(event) => {
        const tile = tileOf(event);
        if (!tile || tile.contains(event.relatedTarget as Node | null)) return;
        tile.style.removeProperty('--tilt-x');
        tile.style.removeProperty('--tilt-y');
      }}
    >
      {children}
    </div>
  );
}
