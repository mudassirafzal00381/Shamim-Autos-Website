'use client';

import { ChevronDown } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MAIN_LINKS } from '@/config/navigation';
import { cn } from '@/lib/utils';

// Only computers show this bar, so phones never fetch the panel or its icons.
const loadPanel = () => import('./MegaPanel');
const MegaPanel = dynamic(loadPanel, { ssr: false });

const item =
  'relative flex h-11 items-center gap-1 px-3 font-display text-[0.9375rem] font-semibold text-fg transition-colors duration-fast after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:bg-linear-to-r after:from-signal after:from-25% after:to-neon after:to-25% after:transition-transform after:duration-base after:ease-out-expo hover:after:scale-x-100 xl:px-4 xl:after:inset-x-4';

/** Links, plus "Shop", a button that shows and hides the panel below it: on hover, click, Enter or Space. */
export function MainNav() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const shop = useRef<HTMLLIElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openedByHover = useRef(0);

  // Going to another page closes the panel.
  const [openedOn, setOpenedOn] = useState(pathname);
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  // The panel is as wide as the page, but opens from the button.
  useLayoutEffect(() => {
    if (!open || !button.current || !panel.current) return;
    const { left, width } = button.current.getBoundingClientRect();
    panel.current.style.setProperty('--menu-origin', `${left + width / 2}px 0`);
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (shop.current?.contains(document.activeElement)) button.current?.focus();
      setOpen(false);
    };
    const onPress = (event: PointerEvent) => {
      if (!shop.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [open]);

  // A short wait, so crossing the bar on the way elsewhere does not flash the panel.
  const hover = (next: boolean) => (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    if (next) void loadPanel();
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        if (next) openedByHover.current = Date.now();
        setOpen(next);
      },
      next ? 80 : 160,
    );
  };

  return (
    <nav aria-label="Main" className="max-lg:hidden">
      <ul className="flex items-center">
        <li
          ref={shop}
          onPointerEnter={hover(true)}
          onPointerLeave={hover(false)}
          onBlur={(event) => {
            // Focus moved on to something outside the panel, not just out of the window.
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
          }}
        >
          <button
            ref={button}
            type="button"
            aria-expanded={open}
            aria-controls="shop-panel"
            onFocus={() => void loadPanel()}
            onClick={() => {
              clearTimeout(timer.current);
              // The pointer has just opened it: this click means "open", not "close again".
              setOpen(!open || Date.now() - openedByHover.current < 500);
            }}
            className={cn(item, open && 'text-neon', isActive('/shop') && 'after:scale-x-100')}
          >
            Shop
            <ChevronDown
              aria-hidden
              className={cn('size-4 transition-transform duration-base', open && 'rotate-180')}
            />
          </button>
          <div
            ref={panel}
            id="shop-panel"
            hidden={!open}
            className="absolute inset-x-0 top-full menu-motion pt-1"
            onClick={(event) => (event.target as HTMLElement).closest('a') && setOpen(false)}
          >
            {open && <MegaPanel />}
          </div>
        </li>
        {MAIN_LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={cn(item, isActive(href) && 'after:scale-x-100')}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
