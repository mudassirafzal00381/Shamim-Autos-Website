'use client';

import { Pause, Play } from 'lucide-react';
import Image from '@/components/ui/image';
import { type CSSProperties, useState } from 'react';

type Name = { name: string; logoUrl: string | null };

/** Car makes, and part brands moving the other way once the shop has some. The rows stop under the pointer, or with the button. */
export function BrandMarquee({ makes, brands }: { makes: string[]; brands: Name[] }) {
  const [paused, setPaused] = useState(false);
  const title = brands.length ? 'Cars and brands we deal in' : 'Cars we sell parts for';
  return (
    <section
      aria-label={title}
      data-paused={paused || undefined}
      className="marquees surface-dark relative grid gap-8 overflow-hidden py-12 lg:py-16"
    >
      <div className="relative z-10 container-page flex items-center justify-between gap-4">
        <h2 className="type-mono-label text-muted">{title}</h2>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play the moving brands' : 'Pause the moving brands'}
          className="grid size-11 place-items-center rounded-pill text-muted transition-colors hover:text-fg motion-reduce:hidden"
        >
          {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
        </button>
      </div>
      <Row items={makes.map((name) => ({ name, logoUrl: null }))} large />
      {brands.length > 0 && <Row items={brands} reverse />}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[12%] bg-linear-to-r from-void to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-linear-to-l from-void to-transparent"
      />
    </section>
  );
}

function Row({ items, reverse, large }: { items: Name[]; reverse?: boolean; large?: boolean }) {
  // Each half must be wider than the screen, so short lists repeat.
  const half = Array.from({ length: Math.ceil(14 / items.length) }, () => items).flat();
  return (
    <div className="marquee" data-reverse={reverse || undefined}>
      <div
        className="marquee-track flex w-max motion-reduce:w-auto"
        style={{ '--marquee-time': `${half.length * 3.6}s` } as CSSProperties}
      >
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 || undefined}
            className={`flex shrink-0 items-center ${copy === 1 ? 'motion-reduce:hidden' : 'motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-y-6 motion-reduce:px-(--space-gutter)'}`}
          >
            {half.map((item, index) => (
              <li
                key={index}
                aria-hidden={index >= items.length || undefined}
                className={`px-6 lg:px-10 ${index >= items.length ? 'motion-reduce:hidden' : ''}`}
              >
                {item.logoUrl ? (
                  <span className="relative block h-10 w-28 brightness-0 invert-[.62] transition-[filter] duration-base hover:invert">
                    <Image src={item.logoUrl} alt={item.name} fill sizes="112px" className="object-contain" />
                  </span>
                ) : (
                  <span
                    className={`block whitespace-nowrap text-muted uppercase italic transition-colors duration-base hover:text-white ${large ? 'type-h1' : 'type-h3'}`}
                  >
                    {item.name}
                  </span>
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
