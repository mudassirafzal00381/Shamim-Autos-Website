import { Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

/** A tick that draws itself when it appears. */
export const CheckDraw = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className={cn('size-4', className)}
  >
    <path d="M4.5 12.5 10 18 20 6.5" pathLength={1} className="check-draw" />
  </svg>
);

/** The copy icon. It shrinks away and a tick draws in its place while `done`. */
export const CopyIcon = ({ done, className }: { done: boolean; className?: string }) => (
  <span aria-hidden className={cn('relative grid size-4 place-items-center', className)}>
    <Copy
      className={cn(
        'size-full transition-[transform,opacity] duration-base ease-out-expo',
        done && 'scale-50 -rotate-45 opacity-0',
      )}
    />
    {done && <CheckDraw className="absolute inset-0 size-full text-accent-ink" />}
  </span>
);
