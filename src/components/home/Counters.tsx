import { Reveal } from '@/components/motion/Reveal';
import type { HomeContent } from '@/lib/content';
import { cn } from '@/lib/utils';
import { CountUp } from './CountUp';

/** "12000" reads as "12,000", however staff typed it. */
const grouped = (value: string) => (/^\d{4,}$/.test(value) ? Number(value).toLocaleString('en-US') : value);

/** The shop's numbers, as staff entered them for the home page. Also shown on the About page. */
export function Counters({ items, className }: { items: HomeContent['counters']; className?: string }) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line',
        className,
      )}
    >
      {items.map((counter, index) => (
        <div
          key={counter.label}
          className="grid content-between gap-6 bg-surface p-5 last:odd:col-span-2 sm:p-8"
        >
          <Reveal as="dt" index={index} className="order-2 type-mono-label text-muted">
            {counter.label}
          </Reveal>
          <Reveal as="dd" index={index} className="order-1 type-h1 text-accent-ink tabular-nums">
            <CountUp value={grouped(counter.value)} />
            {counter.suffix}
          </Reveal>
        </div>
      ))}
    </dl>
  );
}
