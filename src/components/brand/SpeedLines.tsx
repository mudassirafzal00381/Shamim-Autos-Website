import { cn } from '@/lib/utils';

const LINES: { top: string; left: string; width: string; height: number; opacity: number; red?: boolean }[] =
  [
    { top: '12%', left: '-6%', width: '48%', height: 14, opacity: 0.22 },
    { top: '22%', left: '-4%', width: '34%', height: 4, opacity: 0.18 },
    { top: '74%', left: '62%', width: '46%', height: 14, opacity: 0.18 },
    { top: '84%', left: '72%', width: '32%', height: 4, opacity: 0.5, red: true },
  ];

/** The logo's forward-leaning strokes, one of them red, as a quiet background. Parent needs `relative overflow-hidden`. */
export function SpeedLines({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)}>
      {LINES.map(({ red, ...line }) => (
        <span
          key={line.top}
          className={cn(
            'absolute block -rotate-[20deg] bg-linear-to-r from-transparent to-transparent',
            red ? 'via-signal' : 'via-neon',
          )}
          style={line}
        />
      ))}
    </div>
  );
}
