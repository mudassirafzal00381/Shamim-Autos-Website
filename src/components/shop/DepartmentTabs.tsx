import { Cog, LayoutGrid, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { GlidePill } from '@/components/motion/GlidePill';
import { cn } from '@/lib/utils';

const TABS = [
  { key: 'spare-parts', label: 'Spare Parts', href: '/shop/spare-parts', Icon: Cog },
  { key: 'decoration', label: 'Decoration', href: '/shop/decoration', Icon: Sparkles },
  { key: 'all', label: 'All', href: '/shop', Icon: LayoutGrid },
] as const;

/** The three big switches above every listing. Links keep the car and drop the other filters. */
export function DepartmentTabs({
  active,
  query,
}: {
  active: 'spare-parts' | 'decoration' | 'all';
  query: string;
}) {
  return (
    <nav
      aria-label="Departments"
      data-glide
      className="grid grid-cols-3 gap-1 rounded-pill border border-line-strong bg-surface p-1 sm:inline-grid"
    >
      {TABS.map(({ key, label, href, Icon }) => (
        <Link
          prefetch={false}
          key={key}
          href={query ? `${href}?${query}` : href}
          aria-current={active === key ? 'page' : undefined}
          className={cn(
            'flex h-11 items-center justify-center gap-2 rounded-pill px-2 font-display text-sm font-bold whitespace-nowrap transition-colors duration-base sm:h-12 sm:px-6 sm:text-base',
            active === key ? 'text-bg' : 'text-muted hover:text-fg',
          )}
        >
          {active === key && <GlidePill group="departments" className="bg-fg" />}
          <Icon className="size-4 max-sm:hidden" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}
