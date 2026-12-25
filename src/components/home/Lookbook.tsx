import Image from '@/components/ui/image';
import { BLUR } from '@/lib/blur';
import Link from 'next/link';
import { BeforeAfter } from '@/components/services/BeforeAfter';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import type { HomeContent } from '@/lib/content';
import { cn } from '@/lib/utils';
import { WALL_GRID, wallCell, wallHeight } from '@/lib/wall';
import type { homeLooks } from '@/server/home';
import { Reveal } from '@/components/motion/Reveal';

type Looks = NonNullable<Awaited<ReturnType<typeof homeLooks>>>;

export function Lookbook({
  heading,
  looks,
}: {
  heading: HomeContent['sections']['lookbook'];
  looks: Looks | null;
}) {
  if (!looks) return null;
  const { main, rest } = looks;
  return (
    <section aria-labelledby="home-lookbook" className="surface-dark relative overflow-hidden">
      <div className="container-page grid gap-8 py-section lg:gap-12">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="home-lookbook" title={heading.title} description={heading.text} />
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/services/decoration#book" prefetch={false}>
                Book installation
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/lookbook" prefetch={false}>
                See every car
              </Link>
            </Button>
          </div>
        </Reveal>
        <Reveal>
          {main.beforeUrl ? (
            <BeforeAfter
              title={[main.title, main.vehicle].filter(Boolean).join(', ')}
              before={main.beforeUrl}
              after={main.coverUrl}
              sizes="(min-width: 1440px) 1344px, 94vw"
            />
          ) : (
            <Look look={main} shape="aspect-video" sizes="(min-width: 1440px) 1344px, 94vw" />
          )}
        </Reveal>
        {rest.length > 0 && (
          <ul className={WALL_GRID}>
            {rest.map((look, index) => (
              <Reveal
                as="li"
                key={look.slug}
                index={index % 2}
                className={cn(wallCell(index, rest.length), index > 1 && 'max-sm:hidden')}
              >
                <Look
                  look={look}
                  shape={cn('w-full', wallHeight(index, rest.length))}
                  sizes="(min-width: 1024px) 55vw, 94vw"
                />
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Look({ look, shape, sizes }: { look: Looks['main']; shape: string; sizes: string }) {
  return (
    <Link
      href={`/lookbook/${look.slug}`}
      prefetch={false}
      className={cn('group relative block overflow-hidden rounded-card border border-line bg-raised', shape)}
    >
      <Image
        src={look.coverUrl}
        alt=""
        fill
        {...BLUR}
        sizes={sizes}
        className="object-cover transition-transform duration-slower ease-out-expo group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-linear-to-t from-void/90 via-void/10 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 grid gap-1 p-4 text-white">
        <span className="type-h4">{look.title}</span>
        {look.vehicle && <span className="type-mono-label text-white/80">{look.vehicle}</span>}
      </span>
    </Link>
  );
}
