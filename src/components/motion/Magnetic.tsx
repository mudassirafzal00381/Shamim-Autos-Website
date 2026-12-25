'use client';

import { type ReactNode, useRef } from 'react';
import { allowsRichMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** Leans its button up to 8px towards the mouse. Only for the two or three main buttons of the shop. */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const node = useRef<HTMLSpanElement>(null);
  const move = (x: number, y: number) => {
    if (node.current) node.current.style.transform = x || y ? `translate(${x}px, ${y}px)` : '';
  };
  return (
    <span
      ref={node}
      className={cn('inline-flex transition-transform duration-slow ease-out-expo', className)}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse' || !allowsRichMotion()) return;
        const box = event.currentTarget.getBoundingClientRect();
        const lean = (at: number, start: number, size: number) => ((at - start) / size - 0.5) * 16;
        move(lean(event.clientX, box.left, box.width), lean(event.clientY, box.top, box.height));
      }}
      onPointerLeave={() => move(0, 0)}
    >
      {children}
    </span>
  );
}
