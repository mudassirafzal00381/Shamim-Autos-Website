import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { JsonLd } from '@/components/content/JsonLd';
import { cn } from '@/lib/utils';
import { breadcrumbLd } from '@/lib/structured-data';

export type Crumb = { label: string; href?: string };

/** Home, then the pages above, then this one: trail('Fog lamps', ['Shop', '/shop']) */
export const trail = (current: string, ...parents: [label: string, href: string][]): Crumb[] => [
  { label: 'Home', href: '/' },
  ...parents.map(([label, href]) => ({ label, href })),
  { label: current },
];

/** The path to this page, for people and, as structured data, for search engines. */
export function Breadcrumbs({
  items,
  short = false,
}: {
  items: Crumb[];
  /** Leaves this page out on phones, where its long name would only repeat the heading below. */
  short?: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb">
      <JsonLd data={breadcrumbLd(items)} />
      <ol className="flex flex-wrap items-center gap-x-2 text-muted type-small">
        {items.map((item, index) => (
          <li
            key={item.label}
            className={cn('flex items-center gap-2', short && !item.href && 'max-sm:hidden')}
          >
            {index > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {item.href ? (
              <Link
                href={item.href}
                className="-my-2 inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-accent-ink"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="py-1 text-fg">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
