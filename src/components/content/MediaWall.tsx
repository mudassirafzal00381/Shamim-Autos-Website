'use client';

import { ArrowRight, Play } from 'lucide-react';
import dynamic from 'next/dynamic';
import Image from '@/components/ui/image';
import Link from 'next/link';
import { useState } from 'react';
import { BLUR } from '@/lib/blur';
import { GlidePill } from '@/components/motion/GlidePill';
import { cn } from '@/lib/utils';
import { WALL_GRID, wallCell, wallHeight } from '@/lib/wall';

const Lightbox = dynamic(() => import('../product/detail/Lightbox'), { ssr: false });

export type WallItem = {
  id: string;
  url: string;
  alt: string;
  /** Filter key. */
  category?: string;
  videoUrl?: string | null;
  title?: string;
  meta?: string | null;
  /** The item's own page. */
  href?: string;
  /** Products used, for "Shop this look". */
  products?: number;
};

type Props = {
  items: WallItem[];
  filters?: { key: string; label: string }[];
  /** Names the set for screen readers and the full-screen view. */
  label: string;
  /** Captions under each picture. Off for plain photo strips. */
  captions?: boolean;
  /** Whether the first pictures are on the first screen. */
  priority?: boolean;
};

/** A wall of pictures and videos with filters, opening a full-screen view that swipes. */
export function MediaWall({ items, filters = [], label, captions = true, priority = false }: Props) {
  const [filter, setFilter] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const tabs = filters.filter(({ key }) => items.some((item) => item.category === key));
  const shown = filter ? items.filter((item) => item.category === filter) : items;

  return (
    <div className="grid gap-6">
      {tabs.length > 1 && (
        <div
          role="group"
          aria-label={`Filter: ${label}`}
          data-glide
          className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {[{ key: null, label: 'All' }, ...tabs].map((tab) => (
            <button
              key={tab.label}
              type="button"
              aria-pressed={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                'h-11 shrink-0 rounded-pill border px-5 font-medium transition-[background-color,border-color,color] duration-fast type-small active:scale-97',
                filter === tab.key
                  ? 'border-transparent text-bg'
                  : 'border-line-strong text-muted hover:border-fg hover:text-fg',
              )}
            >
              {filter === tab.key && <GlidePill group={`wall-${label}`} className="-inset-px bg-fg" />}
              {tab.label}
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" role="status">
        {filter ? `${shown.length} shown` : ''}
      </p>
      <ul className={cn(WALL_GRID, captions && 'gap-y-8 lg:gap-y-12')}>
        {shown.map((item, index) => (
          <li
            key={item.id}
            className={cn(wallCell(index, shown.length), filter !== null && 'animate-pop-in')}
            style={filter !== null ? { animationDelay: `${Math.min(index, 6) * 40}ms` } : undefined}
          >
            <figure className="grid gap-3">
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={`${item.videoUrl ? 'Play' : 'Enlarge'}: ${item.title ?? item.alt}`}
                className={cn(
                  'group card-motion block w-full overflow-hidden rounded-card border border-line bg-raised',
                  wallHeight(index, shown.length),
                )}
              >
                <Image
                  src={item.url}
                  alt=""
                  fill
                  {...BLUR}
                  priority={priority && index === 0}
                  sizes="(min-width: 640px) 55vw, 92vw"
                  className="object-cover transition-transform duration-slower ease-out-expo group-hover:scale-105"
                />
                {item.videoUrl && (
                  <span
                    aria-hidden
                    className="absolute inset-0 m-auto grid size-16 place-items-center rounded-pill bg-neon text-void shadow-glow-md"
                  >
                    <Play className="ml-1 size-7 fill-current" />
                  </span>
                )}
              </button>
              {captions && (
                <figcaption className="grid gap-1 px-1">
                  {item.title && (
                    <span className="type-h4">
                      {item.href ? (
                        <Link
                          href={item.href}
                          prefetch={false}
                          className="inline-flex min-h-11 items-center hover:text-accent-ink"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </span>
                  )}
                  {!item.title && <span className="text-muted type-small">{item.alt}</span>}
                  {item.meta && <span className="type-mono-label text-muted">{item.meta}</span>}
                  {item.href && Boolean(item.products) && (
                    <Link
                      href={`${item.href}#shop`}
                      prefetch={false}
                      className="inline-flex min-h-11 items-center gap-2 justify-self-start font-medium text-accent-ink type-small hover:underline"
                    >
                      Shop this look
                      <span className="sr-only"> {item.title}</span>
                      <span className="type-mono-label text-muted">
                        {item.products} item{item.products === 1 ? '' : 's'}
                      </span>
                      <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  )}
                </figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
      {open !== null && shown[open] && (
        <Lightbox
          images={shown.map((item) => ({
            url: item.url,
            alt: item.alt,
            videoUrl: item.videoUrl,
            caption: [item.title ?? item.alt, item.meta].filter(Boolean).join(' · '),
            href: item.href,
            linkLabel: item.products ? 'Shop this look' : 'See the car',
          }))}
          start={open}
          name={label}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
