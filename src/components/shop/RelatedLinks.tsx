import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { type CategoryInfo, getCategory } from '@/server/catalogue';
import { relatedTips } from '@/server/content';
import { getServices } from '@/server/services';

/** The workshop service that goes with a category. The most exact path comes first. */
const SERVICE_FOR: [path: string, slug: string][] = [
  ['spare-parts/oils-and-lubricants', 'oil-change'],
  ['spare-parts/filters', 'oil-change'],
  ['spare-parts/turned-and-machined-parts', 'turning'],
  ['decoration/car-care', ''],
  ['decoration', 'decoration'],
];

/** Links from a category to its neighbours, the service that goes with it, and tips about its products. */
export async function RelatedLinks({ category }: { category: CategoryInfo }) {
  const match = SERVICE_FOR.find(([path]) => category.path === path || category.path.startsWith(`${path}/`));
  const [parent, tips, services] = await Promise.all([
    category.parent ? getCategory(category.parent.path) : null,
    relatedTips({ categoryPath: category.path }),
    match?.[1] ? getServices() : [],
  ]);
  const neighbours = (parent?.children ?? []).filter((item) => item.path !== category.path).slice(0, 8);
  const service = services.find((item) => item.slug === match?.[1]);
  if (!neighbours.length && !tips.length && !service) return null;

  return (
    <div className="grid gap-12 pt-4">
      {neighbours.length > 0 && (
        <section aria-labelledby="related-categories" className="grid gap-6">
          <h2 id="related-categories" className="type-h3">
            Related categories
          </h2>
          <ul className="flex flex-wrap gap-2">
            {neighbours.map((item) => (
              <li key={item.path}>
                <Link
                  href={`/shop/${item.path}`}
                  prefetch={false}
                  className="inline-flex h-11 items-center rounded-pill border border-line-strong px-4 font-medium transition-colors type-small hover:border-fg"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {service && (
        <Link
          href={`/services/${service.slug}`}
          prefetch={false}
          className="group flex items-center gap-4 rounded-card border border-line bg-surface p-6 transition-colors hover:border-neon/50"
        >
          <span className="grid grow gap-1">
            <span className="type-h4">{service.name}</span>
            {service.summary && <span className="text-muted type-body">{service.summary}</span>}
          </span>
          <ArrowRight
            aria-hidden
            className="size-6 shrink-0 text-accent-ink transition-transform duration-base ease-out-expo group-hover:translate-x-1"
          />
        </Link>
      )}
      <TipLinks tips={tips} />
    </div>
  );
}

/** A short reading list. Nothing shows when there are no tips. */
export function TipLinks({ tips }: { tips: { slug: string; title: string; excerpt: string | null }[] }) {
  if (!tips.length) return null;
  return (
    <section aria-labelledby="related-tips" className="grid gap-6">
      <h2 id="related-tips" className="type-h3">
        Good to know
      </h2>
      <ul className="flex flex-wrap gap-3">
        {tips.map((tip) => (
          <li key={tip.slug} className="min-w-72 flex-1">
            <Link
              href={`/blog/${tip.slug}`}
              prefetch={false}
              className="grid h-full content-start gap-2 rounded-card border border-line bg-surface p-5 transition-colors hover:border-neon/50"
            >
              <span className="font-display font-bold">{tip.title}</span>
              {tip.excerpt && <span className="line-clamp-2 text-muted type-small">{tip.excerpt}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
