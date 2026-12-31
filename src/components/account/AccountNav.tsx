'use client';

import { Car, Heart, House, LayoutGrid, LogOut, Package, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOutAction } from '@/actions/auth';
import { GlidePill } from '@/components/motion/GlidePill';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';
import { cn } from '@/lib/utils';
import { forgetLists } from './AccountSync';

const LINKS = [
  { href: '/account', label: 'Overview', Icon: LayoutGrid },
  { href: '/account/orders', label: 'Orders', Icon: Package },
  { href: '/account/garage', label: 'My garage', Icon: Car },
  { href: '/account/addresses', label: 'Addresses', Icon: House },
  { href: '/account/wishlist', label: 'Wishlist', Icon: Heart },
  { href: '/account/profile', label: 'Profile', Icon: UserRound },
];

/** The path to an account page, worked out from its address. */
export function AccountCrumbs() {
  const pathname = usePathname();
  const section = LINKS.find(({ href }) => href !== '/account' && pathname.startsWith(href));
  if (!section) return <Breadcrumbs items={trail('Your account')} />;
  const inner = pathname.slice(section.href.length + 1);
  return (
    <Breadcrumbs
      items={
        inner
          ? trail(inner, ['Your account', '/account'], [section.label, section.href])
          : trail(section.label, ['Your account', '/account'])
      }
    />
  );
}

const ITEM =
  'flex min-h-11 items-center gap-3 rounded-pill border px-4 font-medium whitespace-nowrap transition-colors type-small lg:w-full lg:rounded-control';

/** Brings the current page's link into view on phones, without moving the page itself. */
const showInRow = (link: HTMLAnchorElement | null) => {
  if (link?.parentElement) link.parentElement.scrollLeft = link.offsetLeft - 16;
};

/** A row that scrolls sideways on phones, a column on desktop. */
export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Your account"
      data-glide
      className="relative -mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:grid lg:gap-1"
    >
      {LINKS.map(({ href, label, Icon }) => {
        const active = href === '/account' ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={active ? 'page' : undefined}
            ref={active ? showInRow : undefined}
            className={cn(
              ITEM,
              active
                ? 'border-transparent text-fg'
                : 'border-line text-muted hover:text-fg lg:border-transparent',
            )}
          >
            {active && <GlidePill group="account" className="-inset-px border border-accent-ink bg-raised" />}
            <Icon className={cn('size-4', active && 'text-accent-ink')} aria-hidden />
            {label}
          </Link>
        );
      })}
      <form action={signOutAction} onSubmit={forgetLists}>
        <button
          type="submit"
          className={cn(ITEM, 'border-line text-muted hover:text-fg lg:border-transparent')}
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </form>
    </nav>
  );
}
