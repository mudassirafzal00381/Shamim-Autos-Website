import Image from '@/components/ui/image';
import { BLUR } from '@/lib/blur';
import Link from 'next/link';
import { HoverVideo } from '@/components/services/HoverVideo';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import type { HomeContent } from '@/lib/content';
import { formatPaisa } from '@/lib/money';
import type { getServices } from '@/server/services';
import { Reveal } from '@/components/motion/Reveal';
import { Sparks } from './Sparks';

type Service = Awaited<ReturnType<typeof getServices>>[number];

export function Services({
  heading,
  services,
}: {
  heading: HomeContent['sections']['services'];
  services: Service[];
}) {
  if (!services.length) return null;
  return (
    <section aria-labelledby="home-services" className="container-page grid gap-8 py-section lg:gap-12">
      <Reveal>
        <SectionHeading id="home-services" title={heading.title} description={heading.text} />
      </Reveal>
      {/* The first service gets the large tile; the others share the column beside it. */}
      <ul className="grid gap-4 md:grid-cols-5 lg:gap-6">
        {services.map((service, index) => (
          <Reveal
            as="li"
            key={service.slug}
            index={index}
            className={index === 0 ? 'grid md:col-span-3 md:row-span-2' : 'grid md:col-span-2'}
          >
            <ServiceTile service={service} large={index === 0} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function ServiceTile({ service, large }: { service: Service; large: boolean }) {
  // Turning work is priced from photos, so its button asks for a quote instead of a time.
  const action = service.bookable
    ? { label: 'Book now', href: `/services/${service.slug}#book` }
    : { label: 'Get a quote', href: `/services/${service.slug}#quote` };
  return (
    <article
      data-hover-card
      className="group surface-dark @container card-motion isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-card border border-line !bg-carbon p-6 lg:min-h-[19rem]"
    >
      <div className="absolute inset-0 -z-10 texture-carbon">
        {service.imageUrl && (
          <Image
            src={service.imageUrl}
            alt=""
            fill
            {...BLUR}
            sizes={large ? '(min-width: 768px) 57vw, 94vw' : '(min-width: 768px) 38vw, 94vw'}
            className="object-cover object-[75%_50%] transition-transform duration-[2400ms] ease-out-expo group-hover:scale-105"
          />
        )}
        {service.videoUrl && <HoverVideo src={service.videoUrl} />}
        {service.slug === 'turning' && <Sparks />}
        <div className="absolute inset-0 bg-linear-to-t from-void via-void/65 to-void/5" />
      </div>
      <div className="grid gap-3">
        <h3 className="text-chrome type-display-card">
          <Link
            href={`/services/${service.slug}`}
            prefetch={false}
            className="after:absolute after:inset-0 focus-visible:outline-offset-8"
          >
            {service.name}
          </Link>
        </h3>
        {service.summary && <p className="text-white/80 type-body">{service.summary}</p>}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
          {service.fromPricePaisa ? (
            <span>
              <span className="text-white/75 type-small">From </span>
              <span className="text-neon tabular-nums type-h4">{formatPaisa(service.fromPricePaisa)}</span>
            </span>
          ) : (
            <span className="text-white/75 type-small">Price on request</span>
          )}
          <Button asChild size="sm" variant="secondary" className="relative z-10">
            <Link href={action.href} prefetch={false} aria-label={`${action.label}: ${service.name}`}>
              {action.label}
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
