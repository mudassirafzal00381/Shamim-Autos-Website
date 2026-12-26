'use client';

import { House, LayoutGrid, Search, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSearchPanel } from '@/stores/search';
import { CartCount } from './CartLink';

const ITEMS = [
  { label: 'Home', href: '/', Icon: House },
  { label: 'Shop', href: '/shop', Icon: LayoutGrid },
  { label: 'Search', href: '/search', Icon: Search },
  { label: 'Cart', href: '/cart', Icon: ShoppingCart },
  { label: 'Account', href: '/account', Icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  // Product pages show their own sticky add-to-cart bar in this place; checkout keeps to one task.
  if (pathname.startsWith('/product/') || pathname === '/checkout') return null;
  const active = ITEMS.findIndex(({ href }) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`),
  );

  return (
    <nav
      aria-label="Quick links"
      className="surface-dark fixed inset-x-0 bottom-0 z-header border-t border-line !bg-carbon/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <span
        aria-hidden
        className={cn(
          'absolute top-0 left-0 flex w-1/5 justify-center transition-[transform,opacity] duration-slow ease-out-expo',
          active < 0 && 'opacity-0',
        )}
        style={{ transform: `translateX(${Math.max(active, 0) * 100}%)` }}
      >
        <span className="-mt-px h-0.5 w-10 bg-linear-to-r from-signal from-25% to-neon to-25% shadow-glow-md" />
      </span>
      <ul className="grid h-(--mobile-nav-height) grid-cols-5">
        {ITEMS.map(({ label, href, Icon }, index) => (
          <li key={href}>
            <Link
              href={href}
              // Search opens over this page with the box ready to type in, instead of loading a page first.
              data-stays={href === '/search' ? '' : undefined}
              onClick={(event) => {
                if (href !== '/search' || event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                useSearchPanel.getState().setOpen(true);
              }}
              // Every page has this bar: fetching these ahead would cost each visitor about 80 KB.
              prefetch={href === '/' ? undefined : false}
              aria-current={index === active ? 'page' : undefined}
              className={cn(
                'flex h-full flex-col items-center justify-center gap-1 text-xs font-medium transition-[color,transform] duration-base ease-out-expo focus-visible:-outline-offset-2 active:scale-90 active:duration-fast',
                index === active ? 'text-neon' : 'text-muted',
              )}
            >
              <span className="relative" data-cart-icon={href === '/cart' ? true : undefined}>
                <Icon
                  // The key replays the pop when the item becomes the current one.
                  key={String(index === active)}
                  className={cn('size-5', index === active && 'animate-heart-pop')}
                  aria-hidden
                />
                {href === '/cart' && (
                  <span className="absolute -top-1 -right-1">
                    <CartCount />
                  </span>
                )}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
