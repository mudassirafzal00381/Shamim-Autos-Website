import { Star } from 'lucide-react';
import { SectionHeading } from '@/components/ui/section-heading';
import type { HomeContent } from '@/lib/content';
import type { getTestimonials } from '@/server/content';
import { Rail } from './Rail';
import { Reveal } from '@/components/motion/Reveal';

type Item = Awaited<ReturnType<typeof getTestimonials>>[number];
type Google = { rating: string; reviews: number | null; url: string | null } | null;

const Stars = ({ count }: { count: number }) => (
  <span role="img" className="flex gap-0.5" aria-label={`${count} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        aria-hidden
        className={
          index < Math.round(count) ? 'size-4 fill-accent-ink text-accent-ink' : 'size-4 text-control'
        }
      />
    ))}
  </span>
);

export function Testimonials({
  heading,
  items,
  google,
}: {
  heading: HomeContent['sections']['testimonials'];
  items: Item[];
  google: Google;
}) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="home-testimonials" className="container-page grid gap-8 py-section lg:gap-12">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading id="home-testimonials" title={heading.title} description={heading.text} />
        {google && <GoogleBadge google={google} />}
      </Reveal>
      <Reveal>
        <Rail label="Testimonials" itemClassName="w-[84vw] max-w-md" autoAdvance={6000}>
          {items.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col gap-5 rounded-card border border-line bg-surface p-6 sm:p-8"
            >
              {item.rating && <Stars count={item.rating} />}
              <blockquote className="grow type-body-lg">{item.quote}</blockquote>
              <figcaption className="grid gap-1 border-t border-line pt-4">
                <span className="font-semibold">{item.name}</span>
                <span className="text-muted type-small">
                  {[item.vehicle, item.city].filter(Boolean).join(' · ')}
                </span>
              </figcaption>
            </figure>
          ))}
        </Rail>
      </Reveal>
    </section>
  );
}

function GoogleBadge({ google }: { google: NonNullable<Google> }) {
  const inside = (
    <>
      <span className="type-h3 tabular-nums">{google.rating}</span>
      <span className="grid gap-1">
        <Stars count={Number(google.rating)} />
        <span className="text-muted type-small">
          {google.reviews ? `${google.reviews.toLocaleString('en-US')} Google reviews` : 'on Google'}
        </span>
      </span>
    </>
  );
  const look = 'flex items-center gap-4 rounded-card border border-line bg-surface px-5 py-3';
  return google.url ? (
    <a
      href={google.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${look} transition-colors hover:border-line-strong`}
    >
      {inside}
    </a>
  ) : (
    <div className={look}>{inside}</div>
  );
}
