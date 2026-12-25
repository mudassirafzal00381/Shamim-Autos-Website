import { User } from 'lucide-react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Image from '@/components/ui/image';
import Link from 'next/link';
import { SpeedLines } from '@/components/brand/SpeedLines';
import { CarLine } from '@/components/brand/CarLine';
import { ShopJsonLd } from '@/components/content/ShopJsonLd';
import { MediaWall } from '@/components/content/MediaWall';
import { Counters } from '@/components/home/Counters';
import { Reveal } from '@/components/motion/Reveal';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import { site, whatsappLink } from '@/config/site';
import { BLUR } from '@/lib/blur';
import { getAboutContent, getGallery, getHomeContent } from '@/server/content';

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: 'About us',
  description: `${site.name}: car spare parts, oils and decoration, with a workshop for oil changes, turning work and installation.`,
  path: '/about',
});

export default async function AboutPage() {
  const [content, gallery, { counters }] = await Promise.all([
    getAboutContent(),
    getGallery(),
    getHomeContent(),
  ]);
  // Examples are for the admin only. A visitor sees these parts once they hold the shop's own facts.
  const about = {
    ...content,
    timeline: content.timeline.filter((entry) => !entry.sample),
    team: content.team.filter((person) => !person.sample),
  };
  const heroUrl = about.heroUrl || gallery.find((item) => item.area === 'shop')?.imageUrl;
  const photos = gallery.filter((item) => item.area === 'workshop').slice(0, 6);

  return (
    <>
      <ShopJsonLd />
      <section className="surface-dark relative isolate flex min-h-[70svh] items-end overflow-hidden bg-void">
        {heroUrl ? (
          <Image
            src={heroUrl}
            alt=""
            fill
            {...BLUR}
            priority
            fetchPriority="high"
            sizes="100vw"
            className="-z-20 object-cover opacity-70"
          />
        ) : (
          <CarLine className="absolute inset-x-0 top-1/4 -z-20 mx-auto w-[min(92%,64rem)] opacity-40" />
        )}
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-void via-void/60 to-void/20" />
        <SpeedLines />
        <div className="container-page grid gap-6 py-section">
          <Breadcrumbs items={trail('About us')} />
          <h1 className="max-w-5xl text-chrome type-display-xl">{about.headline}</h1>
          <p className="max-w-2xl text-fg/80 type-body-lg">{about.intro}</p>
        </div>
      </section>

      <div className="container-page grid gap-section py-section">
        {about.sections.length > 0 && (
          <div className="grid gap-16">
            {about.sections.map((section) => (
              <Reveal
                as="section"
                key={section.title}
                className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16"
              >
                <h2 className="text-chrome type-h2">{section.title}</h2>
                <div className="grid max-w-3xl gap-4">
                  {section.body
                    .split(/\n\s*\n/)
                    .filter(Boolean)
                    .map((paragraph, index) => (
                      <p key={index} className="whitespace-pre-line text-muted type-body-lg">
                        {paragraph}
                      </p>
                    ))}
                </div>
              </Reveal>
            ))}
          </div>
        )}

        {about.values.length > 0 && (
          <section aria-labelledby="values" className="grid gap-8">
            <h2 id="values" className="text-chrome type-h2">
              {about.valuesTitle}
            </h2>
            <ul className="grid gap-x-12 divide-y divide-line border-y border-line">
              {about.values.map((value, index) => (
                <Reveal
                  as="li"
                  key={value.title}
                  index={index}
                  className="grid gap-3 py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-16 md:py-8"
                >
                  <h3 className="type-h3">{value.title}</h3>
                  <p className="text-muted type-body">{value.text}</p>
                </Reveal>
              ))}
            </ul>
          </section>
        )}

        {about.timeline.length > 0 && (
          <section aria-labelledby="timeline" className="grid gap-10">
            <h2 id="timeline" className="text-chrome type-h2">
              {about.timelineTitle}
            </h2>
            <ol className="milestones relative grid gap-12 pl-8 sm:gap-16 sm:pl-0">
              <span
                aria-hidden
                className="absolute inset-y-2 left-[5px] w-0.5 bg-line sm:left-[calc(9rem+5px)]"
              />
              <span
                aria-hidden
                className="road-line absolute inset-y-2 left-[5px] w-0.5 bg-linear-to-b from-neon-light via-neon to-neon-deep sm:left-[calc(9rem+5px)]"
              />
              {about.timeline.map((entry) => (
                <li
                  key={`${entry.year}-${entry.title}`}
                  className="relative grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)]"
                >
                  <span
                    aria-hidden
                    className="absolute top-2 -left-8 size-3 rounded-full border-2 border-neon-deep bg-bg sm:left-36"
                  />
                  <span className="type-h3 text-accent-ink tabular-nums">{entry.year}</span>
                  <Reveal className="grid max-w-2xl gap-1 sm:pl-10">
                    <h3 className="type-h4">{entry.title}</h3>
                    {entry.text && <p className="text-muted type-body">{entry.text}</p>}
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>
        )}

        {counters.length > 0 && (
          <section aria-label="In numbers">
            <Counters items={counters} className="lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none" />
          </section>
        )}

        {about.team.length > 0 && (
          <section aria-labelledby="team" className="grid gap-8">
            <h2 id="team" className="text-chrome type-h2">
              {about.teamTitle}
            </h2>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {about.team.map((person, index) => (
                <Reveal as="li" key={`${person.name}-${index}`} index={index % 4} className="grid gap-3">
                  <span className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-card border border-line bg-raised texture-carbon">
                    {person.photoUrl ? (
                      <Image
                        src={person.photoUrl}
                        alt=""
                        fill
                        {...BLUR}
                        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
                        className="object-cover"
                      />
                    ) : (
                      <User aria-hidden className="size-12 text-muted" strokeWidth={1.25} />
                    )}
                  </span>
                  <span className="grid gap-1">
                    <span className="type-h4">{person.name}</span>
                    {person.role && <span className="text-muted type-small">{person.role}</span>}
                  </span>
                </Reveal>
              ))}
            </ul>
          </section>
        )}

        {photos.length > 0 && (
          <section aria-labelledby="photos" className="grid gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="photos" className="text-chrome type-h2">
                {about.photosTitle}
              </h2>
              <Link
                href="/gallery"
                className="inline-flex min-h-11 items-center font-medium text-accent-ink type-small hover:underline"
              >
                See the gallery
              </Link>
            </div>
            <MediaWall
              label={about.photosTitle}
              captions={false}
              items={photos.map((item) => ({
                id: item.id,
                url: item.imageUrl,
                alt: item.caption,
                videoUrl: item.videoUrl,
              }))}
            />
          </section>
        )}

        <Reveal
          as="section"
          className="surface-dark relative isolate grid gap-6 overflow-hidden rounded-card border border-line bg-carbon texture-carbon p-6 sm:p-12"
        >
          <SpeedLines />
          <SectionHeading title={about.ctaTitle} description={about.ctaText} />
          <div className="flex flex-wrap gap-3">
            <WhatsAppButton href={whatsappLink()}>Ask on WhatsApp</WhatsAppButton>
            <Button asChild variant="secondary">
              <Link href="/contact">Find us</Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </>
  );
}
