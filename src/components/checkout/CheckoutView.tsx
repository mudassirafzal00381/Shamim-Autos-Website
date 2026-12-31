'use client';

import { ShoppingCart } from 'lucide-react';
import dynamic from 'next/dynamic';
import { CartFailed } from '@/components/cart/CartFailed';
import { useQuote } from '@/components/cart/use-quote';
import { ListEmpty } from '@/components/lists/ListStates';
import { Skeleton } from '@/components/ui/states';
import { useDeliveryCity } from '@/hooks/use-delivery-city';
import { useHydrated } from '@/hooks/use-hydrated';
import type { AccountInfo } from '@/server/order-view';
import { useCart } from '@/stores/cart';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { Handoff } from '@/components/motion/Handoff';
import { type Quote, quoteItems } from '@/lib/quote';
import type { Selection } from './CheckoutForm';

const loadForm = () => import('./CheckoutForm').then((file) => file.CheckoutForm);
const CheckoutForm = dynamic(loadForm, { ssr: false, loading: () => <CheckoutLoading /> });

export type SavedAddress = {
  id: string;
  label: string | null;
  recipient: string;
  phone: string;
  line1: string;
  landmark: string | null;
  city: string;
  isDefault: boolean;
};

export type CheckoutViewProps = {
  accounts: AccountInfo[];
  addresses: SavedAddress[];
  account: { name: string; phone: string; email: string } | null;
  /** The shop's address for store pickup, from Settings. */
  pickupAddress: string | null;
};

/** Waits for the cart, which only the browser knows, then shows the form with live prices. */
export function CheckoutView(props: CheckoutViewProps) {
  const hydrated = useHydrated();
  const { lines, coupon } = useCart();
  const [city] = useDeliveryCity();
  const [selection, setSelection] = useState<Selection>({ delivery: 'COURIER' });
  /** The order's prices once it is placed. The cart is empty by then, but the form stays while the order opens. */
  const [placed, setPlaced] = useState<Quote | null>(null);

  const quoteCity = selection.city ?? props.addresses[0]?.city ?? city;
  const result = useQuote(
    hydrated && lines.length
      ? { lines, ...(coupon && { coupon }), ...selection, city: quoteCity || undefined }
      : null,
  );

  // Fetched beside the prices, not after them. An empty cart never needs it.
  const hasCart = hydrated && lines.length > 0;
  useEffect(() => {
    if (hasCart) void loadForm();
  }, [hasCart]);

  // One checkout is one event, however often the prices are worked out again.
  const begun = useRef(false);
  const { quote } = result;
  useEffect(() => {
    if (begun.current || !quote?.lines.length) return;
    begun.current = true;
    track('begin_checkout', { items: quoteItems(quote), coupon: quote.coupon?.code });
  }, [quote]);

  const shown = placed ?? quote;
  if (hydrated && !lines.length && !placed)
    return (
      <ListEmpty
        Icon={ShoppingCart}
        title="Your cart is empty"
        text="Add a part first, then check out here."
      />
    );
  if (result.failed && !shown) return <CartFailed onRetry={result.retry} />;
  return (
    <Handoff ready={Boolean(shown)} ghost={<CheckoutLoading />}>
      {shown && (
        <CheckoutForm
          {...props}
          rememberedCity={city}
          quote={shown}
          placed={Boolean(placed)}
          pending={result.pending}
          onSelection={setSelection}
          onQuote={result.replace}
          onPlaced={() => setPlaced(shown)}
        />
      )}
    </Handoff>
  );
}

function CheckoutLoading() {
  return (
    <div
      role="status"
      aria-label="Loading checkout"
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]"
    >
      <Skeleton className="h-[640px]" />
      <Skeleton className="h-96" />
    </div>
  );
}
