import Image from '@/components/ui/image';
import Link from 'next/link';
import { SpeedLines } from '@/components/brand/SpeedLines';
import { Breadcrumbs, type Crumb } from '@/components/ui/breadcrumbs';
import { RimArt } from '@/components/three/RimArt';
import { cn } from '@/lib/utils';

type CategoryHeroProps = {
  title: string;
  description: string;
  /** Leaves the text out on phones, so the products start on the first screen. */
  compact?: boolean;
  crumbs: Crumb[];
  /** The category's slug: rims get the live 3D wheel when there is no photo. */
  iconSlug: string;
  imageUrl?: string | null;
  chips?: { name: string; href: string }[];
};

export function CategoryHero({
  title,
  description,
  compact = false,
  crumbs,
  iconSlug,
  imageUrl,
  chips = [],
}: CategoryHeroProps) {
  return (
    <header className="surface-dark relative isolate grid gap-6 overflow-hidden rounded-card border border-line bg-carbon texture-carbon p-4 sm:p-8 lg:min-h-80 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      {imageUrl ? (
        <>
          <Image
            src={imageUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 1440px) 1344px, 94vw"
            className="-z-20 object-cover object-[70%_50%] opacity-45 lg:opacity-100"
          />
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-r from-void via-void/75 to-void/10 lg:from-carbon lg:via-carbon/60 lg:via-35% lg:to-transparent lg:to-60%"
          />
        </>
      ) : (
        <SpeedLines className="-z-10 opacity-60" />
      )}
      <div className="grid content-start gap-2 sm:gap-3">
        <Breadcrumbs items={crumbs} />
        <h1 className="text-chrome type-h2 text-balance">{title}</h1>
        <p className={cn('max-w-2xl text-muted type-body', compact && 'max-sm:hidden')}>{description}</p>
        {chips.length > 0 && (
          <ul aria-label="Sub-categories" className="flex flex-wrap gap-2 pt-2">
            {chips.map((chip) => (
              <li key={chip.href}>
                <Link
                  prefetch={false}
                  href={chip.href}
                  className="inline-flex h-11 items-center rounded-pill border border-line-strong bg-void/60 px-4 font-medium text-fg backdrop-blur transition-[border-color,box-shadow] duration-fast type-small hover:border-neon hover:shadow-glow-sm"
                >
                  {chip.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!imageUrl && iconSlug === 'wheels-and-rims' && <RimArt />}
    </header>
  );
}
