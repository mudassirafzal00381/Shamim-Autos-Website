import { Reveal } from '@/components/motion/Reveal';
import { ArrowRight } from 'lucide-react';
import Image from '@/components/ui/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { formatPaisa } from '@/lib/money';
import { cn } from '@/lib/utils';
import { HoverVideo } from './HoverVideo';

type CardService = {
  slug: string;
  name: string;
  summary: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  fromPricePaisa: number | null;
};

/** A wide photo card for the services overview: words left, the work right. The photo drifts and the loop plays on hover, on desktops. */
export function ServiceCard({ service, priority }: { service: CardService; priority?: boolean }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      data-hover-card
      className="group @container card-motion isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-card border border-line bg-carbon p-6 text-white sm:p-8 lg:min-h-[24rem] lg:justify-center lg:p-14"
    >
      <div className="absolute inset-0 -z-10 texture-carbon">
        {service.imageUrl && (
          <Image
            src={service.imageUrl}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1440px) 1344px, 94vw"
            className="object-cover object-[75%_50%] transition-transform duration-[2400ms] ease-out-expo group-hover:scale-[1.06] motion-reduce:transition-none"
          />
        )}
        {service.videoUrl && <HoverVideo src={service.videoUrl} />}
        <div className="absolute inset-0 bg-linear-to-t from-void via-void/70 to-void/10 lg:bg-linear-to-r lg:via-void/60 lg:via-40% lg:to-transparent" />
      </div>
      <div className="grid gap-3 lg:max-w-md">
        <h2 className="text-chrome type-display-card">{service.name}</h2>
        {service.summary && <p className="max-w-md text-white/80 type-body">{service.summary}</p>}
        <div className="mt-3 flex items-center justify-between gap-4 border-t border-white/15 pt-4">
          <span className="type-body">
            {service.fromPricePaisa ? (
              <>
                <span className="text-white/70">From </span>
                <span className="font-display text-xl font-bold text-neon">
                  {formatPaisa(service.fromPricePaisa)}
                </span>
              </>
            ) : (
              <span className="text-white/70">Price on request</span>
            )}
          </span>
          <span className="grid size-12 place-items-center rounded-pill border border-white/30 transition-[transform,background-color,border-color] duration-base group-hover:translate-x-1 group-hover:border-neon group-hover:bg-neon group-hover:text-void">
            <ArrowRight className="size-5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

type HeroProps = {
  /** A fact worth knowing first, such as how long it takes. */
  eyebrow?: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  fromPricePaisa: number | null;
  actions: ReactNode;
};

/** The top of a service page: what it is, from what price, and the main actions. Kept dark in both themes. */
export function ServiceHero({ eyebrow, title, description, imageUrl, fromPricePaisa, actions }: HeroProps) {
  return (
    <section className="surface-dark relative isolate overflow-hidden border-b border-line bg-void">
      {imageUrl && (
        <div className="hero-media absolute inset-0 -z-20 opacity-55 lg:left-[22%] lg:mask-l-from-65% lg:mask-l-to-100% lg:opacity-100">
          <Image
            src={imageUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 78vw, 100vw"
            className="object-cover max-lg:object-[75%_50%]"
          />
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-void via-void/80 to-void/20 lg:via-void/55 lg:via-40% lg:to-transparent" />
      <div className="container-page grid gap-6 py-12 sm:py-16 lg:py-24">
        <Breadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Services', href: '/services' }, { label: title }]}
        />
        <div className="grid max-w-2xl gap-5 lg:max-w-3xl">
          {eyebrow && (
            <p className="flex items-center gap-3 type-mono-label text-neon">
              <span aria-hidden className="h-3 w-1.5 -skew-x-[24deg] bg-neon" />
              {eyebrow}
            </p>
          )}
          {/* The "&" stays with the word after it, never alone on a line. */}
          <h1 className="text-chrome type-display-xl">{title.replace(' & ', ' &\u00a0')}</h1>
          {description && <p className="text-muted type-body-lg">{description}</p>}
          {fromPricePaisa ? (
            <p className="type-body">
              <span className="text-muted">From </span>
              <span className="font-display text-2xl font-bold text-neon">{formatPaisa(fromPricePaisa)}</span>
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3 pt-2">{actions}</div>
        </div>
      </div>
    </section>
  );
}

/** A page section with its heading. */
export function Block({
  id,
  title,
  description,
  children,
  className,
}: {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Reveal
      as="section"
      id={id}
      aria-labelledby={id ? `${id}-title` : undefined}
      className={cn('grid scroll-mt-24 gap-8 sm:gap-10', className)}
    >
      <div className="grid max-w-2xl gap-4">
        <h2 id={id ? `${id}-title` : undefined} className="text-chrome type-h2">
          {title}
        </h2>
        {description && <p className="text-muted type-body-lg">{description}</p>}
      </div>
      {children}
    </Reveal>
  );
}

type Offering = { id: string; name: string; description: string | null };

/** Job types or kinds of work, set as a ruled list. `action` adds a button to each line. */
export function OfferingGrid({
  items,
  action,
}: {
  items: Offering[];
  action?: (item: Offering) => ReactNode;
}) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid gap-3 py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto] md:items-center md:gap-10 md:py-8"
        >
          <h3 className="type-h3">{item.name}</h3>
          {item.description && <p className="max-w-xl text-muted type-body">{item.description}</p>}
          {action && <div className="md:justify-self-end">{action(item)}</div>}
        </li>
      ))}
    </ul>
  );
}

/** What happens, in order: one line across, with the logo's slash where each step starts. */
export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
      {steps.map((step) => (
        <li
          key={step.title}
          className="relative grid content-start gap-3 border-t border-line-strong pt-8 lg:pr-10"
        >
          <span aria-hidden className="absolute -top-2 left-1 h-4 w-1.5 -skew-x-[24deg] bg-neon" />
          <h3 className="type-h4">{step.title}</h3>
          <p className="text-muted type-body">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** A panel that holds a form, with the carbon texture. */
export function FormPanel({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-start">
      <div className="rounded-card border border-line bg-surface p-5 sm:p-8">{children}</div>
      {aside && <aside className="grid gap-4 lg:sticky lg:top-28">{aside}</aside>}
    </div>
  );
}
