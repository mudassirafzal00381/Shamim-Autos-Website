'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useHydrated } from '@/hooks/use-hydrated';
import { cartCount, useCart, useCartDrawer } from '@/stores/cart';

const CartDrawerPanel = dynamic(() => import('./CartDrawerPanel'), { ssr: false });

/** Loads the drawer the first time it opens. The cart and checkout pages show the cart themselves. */
export function CartDrawer() {
  const { open, setOpen } = useCartDrawer();
  const pathname = usePathname();
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);

  // Moving to another page closes it.
  useEffect(() => setOpen(false), [pathname, setOpen]);

  if (!used || pathname === '/cart' || pathname === '/checkout') return null;
  return <CartDrawerPanel open={open} onOpenChange={setOpen} />;
}

/** Tells screen readers when the number of things in the cart changes, wherever it was changed. */
export function CartAnnouncer() {
  const count = useCart(cartCount);
  const hydrated = useHydrated();
  const [first, setFirst] = useState<number | null>(null);
  // What was in the cart when the page opened is not news.
  if (hydrated && first === null) setFirst(count);
  if (first !== null && first !== -1 && count !== first) setFirst(-1);
  return (
    // `aria-live` is written out: open dialogs silence everything behind them except these.
    <p role="status" aria-live="polite" className="sr-only">
      {first === -1 &&
        (count === 0 ? 'Your cart is empty' : `${count} ${count === 1 ? 'item' : 'items'} in your cart`)}
    </p>
  );
}
