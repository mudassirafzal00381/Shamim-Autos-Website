import { ArrowUpRight } from 'lucide-react';
import Image from '@/components/ui/image';
import { BLUR } from '@/lib/blur';
import Link from 'next/link';
import { categoryIcon } from '@/components/layout/category-icons';
import { SectionHeading } from '@/components/ui/section-heading';
import type { HomeContent } from '@/lib/content';
import { Reveal } from '@/components/motion/Reveal';
import { TiltArea } from './TiltArea';

type Tile = {
  id: string;
  name: string;
  slug: string;
  path: string;
  icon: string | null;
  imageUrl: string | null;
};

/** Picture tiles. A category without a photo shows its icon on carbon instead. */
export function CategoryGrid({
  heading,
  categories,
}: {
  heading: HomeContent['sections']['categories'];
  categories: Tile[];
}) {
  if (!categories.length) return null;
  return (
    <section aria-labelledby="home-categories" className="container-page grid gap-8 py-section lg:gap-12">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading id="home-categories" title={heading.title} description={heading.text} />
        <Link
          href="/shop"
          prefetch={false}
          className="inline-flex min-h-11 items-center font-medium text-accent-ink underline underline-offset-4"
        >
          See the whole shop
        </Link>
      </Reveal>
      <TiltArea>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {categories.map((category, index) => {
            const Icon = categoryIcon(category.slug, category.icon);
            return (
              <Reveal as="li" key={category.id} index={index % 4}>
                <Link
                  href={`/shop/${category.path}`}
                  prefetch={false}
                  className="tilt group surface-dark relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-card border border-line !bg-carbon p-4 sm:p-5"
                >
                  {/* Edge glow: its own layer, so only opacity changes. */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-card opacity-0 shadow-[inset_0_0_0_1px_rgb(144_242_13/0.7),inset_0_0_32px_rgb(144_242_13/0.22)] transition-opacity duration-slow group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                  <span aria-hidden className="absolute inset-0 -z-10 texture-carbon">
                    {category.imageUrl ? (
                      <Image
                        src={category.imageUrl}
                        alt=""
                        fill
                        {...BLUR}
                        sizes="(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"
                        className="object-cover transition-transform duration-slower ease-out-expo group-hover:scale-105"
                      />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(60%_50%_at_50%_45%,rgb(144_242_13/0.14),transparent)]">
                        <Icon
                          strokeWidth={0.75}
                          className="size-[52%] text-white/75 transition-[color,transform] duration-slower ease-out-expo group-hover:scale-105 group-hover:text-neon"
                        />
                      </span>
                    )}
                    <span className="absolute inset-0 bg-linear-to-t from-void/90 via-void/10 via-45% to-transparent" />
                  </span>
                  <span className="flex items-end justify-between gap-2">
                    <span className="text-white type-h4">{category.name}</span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-5 shrink-0 text-neon transition-transform duration-base group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </TiltArea>
    </section>
  );
}
