import { ArrowRight } from 'lucide-react';
import Image from '@/components/ui/image';
import Link from 'next/link';
import { SectionHeading } from '@/components/ui/section-heading';
import type { HomeContent } from '@/lib/content';
import { formatPaisa } from '@/lib/money';
import { productHref } from '@/lib/product';
import type { MachineStop } from '@/server/home';
import { MachineStory } from './MachineStory';
import { Reveal } from '@/components/motion/Reveal';

export function Machine({
  heading,
  stops,
}: {
  heading: HomeContent['sections']['machine'];
  stops: MachineStop[];
}) {
  if (!stops.length) return null;
  return (
    <section aria-labelledby="home-machine" className="surface-dark relative texture-carbon">
      <MachineStory
        heading={
          <Reveal>
            <SectionHeading id="home-machine" title={heading.title} description={heading.text} />
          </Reveal>
        }
        stops={stops.map(({ key, name }) => ({ key, name }))}
        cards={stops.map((stop, index) => (
          <StopCard key={stop.key} stop={stop} number={index + 1} />
        ))}
      />
    </section>
  );
}

function StopCard({ stop, number }: { stop: MachineStop; number: number }) {
  return (
    <article className="grid content-start gap-4 rounded-card border border-line-strong bg-carbon/80 p-5 shadow-overlay backdrop-blur-lg">
      <div className="grid gap-2">
        <h3 className="flex items-center gap-3 type-h3">
          {/* The same number as on the drawing. */}
          <span className="grid size-7 place-items-center rounded-pill border-[1.5px] border-neon font-mono text-sm font-medium text-neon pinned:hidden">
            {number}
          </span>
          {stop.name}
        </h3>
        <p className="text-muted type-small">{stop.text}</p>
      </div>
      {stop.products.length > 0 && (
        <ul className="grid divide-y divide-line border-y border-line">
          {stop.products.map((product) => (
            <li key={product.slug}>
              <Link
                href={productHref(product.slug)}
                prefetch={false}
                className="group flex items-center gap-3 py-2.5"
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-control bg-raised">
                  {product.image && (
                    <Image src={product.image.url} alt="" fill sizes="48px" className="object-cover" />
                  )}
                </span>
                <span className="grid min-w-0 gap-0.5 type-small">
                  <span className="line-clamp-1 font-medium transition-colors group-hover:text-neon">
                    {product.name}
                  </span>
                  <span className="text-muted tabular-nums">{formatPaisa(product.pricePaisa)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link
        href={`/shop/${stop.path}`}
        prefetch={false}
        className="inline-flex min-h-11 items-center gap-2 justify-self-start font-medium text-neon type-small hover:underline"
      >
        See all {stop.name.toLowerCase()} <ArrowRight aria-hidden className="size-4" />
      </Link>
    </article>
  );
}
