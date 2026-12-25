'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BrandIcon } from '@/components/brand/BrandIcon';
import { whatsappLink } from '@/config/site';
import { cn } from '@/lib/utils';

/**
 * On computers it sits in the page's margin. On a phone it would cover buttons and prices, so it waits below
 * the first screen and shows when the customer scrolls back up, looking for something. Product pages have
 * their own WhatsApp button, and checkout keeps to one task.
 */
export function WhatsAppFloat() {
  const pathname = usePathname();
  const never = pathname === '/checkout' || pathname.startsWith('/product/');
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - last) < 12) return;
      setShown(now < last && now > window.innerHeight * 0.6);
      last = now;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <aside aria-label="Quick help" className={cn(never && 'max-lg:hidden')}>
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className={cn(
          'surface-dark fixed right-3 bottom-[calc(var(--mobile-nav-height)+12px+env(safe-area-inset-bottom))] z-float grid size-11 place-items-center rounded-pill border border-line-strong !bg-carbon text-neon shadow-overlay transition-[transform,opacity,visibility,border-color] duration-base ease-out-expo hover:border-neon active:scale-95 lg:right-1 lg:bottom-6 2xl:right-6',
          !shown && 'max-lg:invisible max-lg:translate-y-3 max-lg:opacity-0',
        )}
      >
        <BrandIcon name="whatsapp" className="size-5" />
      </a>
    </aside>
  );
}
