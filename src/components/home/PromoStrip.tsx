import Link from 'next/link';
import type { activePromos } from '@/server/content';

/** Banners staff schedule in Content, Home page. */
export function PromoStrip({ promos }: { promos: Awaited<ReturnType<typeof activePromos>> }) {
  if (!promos.length) return null;
  return (
    <aside aria-label="Offers" className="border-b border-line bg-surface">
      <ul className="container-page grid divide-y divide-line">
        {promos.map((promo) => (
          <li
            key={promo.id}
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-3 text-center type-small"
          >
            <span aria-hidden className="h-3 w-1.5 -skew-x-[24deg] bg-signal" />
            <span>
              {promo.title && <strong className="font-semibold">{promo.title} </strong>}
              {promo.text}
            </span>
            {promo.linkHref && (
              <Link
                href={promo.linkHref}
                prefetch={false}
                className="font-medium text-accent-ink underline underline-offset-4"
              >
                {promo.linkLabel || 'See more'}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
