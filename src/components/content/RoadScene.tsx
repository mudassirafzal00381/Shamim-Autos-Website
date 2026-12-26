import type { CSSProperties, ReactNode } from 'react';
import { CAR_LINE_PATHS, CarStripe } from '@/components/brand/CarLine';
import { SearchBox } from '@/components/search/SearchBox';

/**
 * The dark page behind "Wrong turn." and "Engine stalled.": the logo's car on a road. Lost, it drives off the
 * screen and leaves its slipstream. Stalled, it turns over twice and stays. CSS only (motion.css), so it also
 * runs when scripts failed.
 */
export function RoadScene({
  mode,
  code,
  title,
  text,
  search = false,
  children,
}: {
  mode: 'lost' | 'stalled';
  code: string;
  title: string;
  text: string;
  search?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="surface-dark relative isolate grid min-h-[calc(100svh-var(--header-height))] content-center gap-10 overflow-hidden bg-void py-16">
      <div aria-hidden className="absolute inset-x-[-20%] bottom-0 -z-10 h-1/2 texture-grid opacity-60" />
      <div className="container-page grid gap-6">
        <p className="type-mono-label text-neon">{code}</p>
        <h1 className="text-chrome type-display-xl">{title}</h1>
        <p className="max-w-xl text-muted type-body-lg">{text}</p>
        {search && <SearchBox defaultValue="" />}
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
      <div aria-hidden className="road relative container-page" data-mode={mode}>
        {mode === 'lost' && (
          <div className="absolute inset-0">
            {[22, 48, 70].map((top, index) => (
              <span
                key={top}
                className="road-trail absolute left-0 block h-1 w-full bg-linear-to-r from-transparent via-neon-deep to-neon-light"
                style={{ top: `${top}%`, '--i': index } as CSSProperties}
              />
            ))}
          </div>
        )}
        <svg
          viewBox="0 0 1136 200"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="road-car mx-auto w-full max-w-3xl overflow-visible"
        >
          <CarStripe />
          {CAR_LINE_PATHS.map(({ id, d }) => (
            <path
              key={id}
              d={d}
              stroke={id.startsWith('headlight') ? 'var(--neon-light)' : 'var(--chrome-end)'}
              strokeWidth={3}
            />
          ))}
        </svg>
        <span className="mt-1 block h-px bg-linear-to-r from-transparent via-white/40 to-transparent" />
      </div>
    </section>
  );
}
