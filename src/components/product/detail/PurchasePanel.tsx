'use client';

import { RollingText } from '@/components/motion/RollingText';
import { CheckDraw } from '@/components/motion/CheckDraw';
import { Magnetic } from '@/components/motion/Magnetic';
import { Share2, ShoppingCart, Zap } from 'lucide-react';
import { useNavRouter } from '@/hooks/use-nav-router';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { toast } from '@/lib/toast';
import { Badge } from '@/components/ui/badge';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { CopyRow } from '@/components/ui/copy-row';
import { Price } from '@/components/ui/price';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { whatsappLink } from '@/config/site';
import { useFlash } from '@/hooks/use-flash';
import { useHydrated } from '@/hooks/use-hydrated';
import { formatPaisa } from '@/lib/money';
import { type CardVariant, defaultVariant, stockLabel, stockState } from '@/lib/product';
import { cn } from '@/lib/utils';
import { vehicleLabel } from '@/lib/vehicle';
import { useCart } from '@/stores/cart';
import { useVehicle } from '@/stores/vehicle';
import { track } from '@/lib/analytics';
import { addToCart, trackedItem } from '../add-to-cart';
import { CompareButton } from '../CompareButton';
import { VariantPicker } from '../VariantPicker';
import { WishlistButton } from '../WishlistButton';

type PurchasePanelProps = {
  id: string;
  name: string;
  brand: string | null;
  category: string;
  url: string;
  variants: CardVariant[];
  /** Fit checker and delivery estimate, placed under the buttons. */
  children?: React.ReactNode;
};

export function PurchasePanel({ id, name, brand, category, url, variants, children }: PurchasePanelProps) {
  const router = useNavRouter();
  const [variantId, setVariantId] = useState(defaultVariant({ variants }).id);
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const variant = variants.find((item) => item.id === variantId)!;
  const state = stockState([variant]);
  const soldOut = variant.stock <= 0;
  const product = { name, brand, category };

  // Once per visit to the page, with the option it opened on.
  const opened = useRef<string>(null);
  useEffect(() => {
    if (opened.current === id) return;
    opened.current = id;
    track('view_item', { items: [trackedItem({ name, brand, category }, variant)] });
  }, [id, name, brand, category, variant]);

  const savedCar = useVehicle((store) => store.vehicle);
  const car = useHydrated() ? savedCar : null;

  const [added, flashAdded] = useFlash();
  const add = (event: MouseEvent<HTMLButtonElement>) => {
    if (addToCart(variant, { product, quantity, from: event.currentTarget })) flashAdded();
  };

  // The sticky phone bar appears once the main buttons scroll out of view.
  const buttons = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const node = buttons.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      setShowBar(!entry!.isIntersecting && entry!.boundingClientRect.top < 0),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const optionName = variant.name === 'Standard' ? '' : ` (${variant.name})`;
  const message = [
    'Hi Shamim Autos, I want to order:',
    `${name}${optionName}`,
    `SKU: ${variant.sku}${variant.partNumber ? `, part number ${variant.partNumber}` : ''}`,
    `Price: ${formatPaisa(variant.price)} × ${quantity}`,
    car ? `My car: ${vehicleLabel(car)}` : null,
    url,
  ]
    .filter(Boolean)
    .join('\n');

  // Straight to checkout with this item and whatever is already in the cart.
  const buyNow = () => {
    const { lines, addItem } = useCart.getState();
    const inCart = lines.find((line) => line.variantId === variant.id)?.quantity ?? 0;
    if (inCart < quantity) {
      addItem(variant.id, quantity - inCart, variant.stock);
      track('add_to_cart', { items: [trackedItem(product, variant, quantity - inCart)] });
    }
    router.push('/checkout');
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
      } catch {
        // Closing the share sheet is not an error.
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
    toast.success('Link copied');
  };

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <Price amount={variant.price} compareAt={variant.compareAt} size="lg" />
        {variant.compareAt && variant.compareAt > variant.price && (
          <p className="font-medium text-accent-ink type-small">
            You save {formatPaisa(variant.compareAt - variant.price)}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge status={state}>{stockLabel(state, variant.stock)}</Badge>
      </div>

      <VariantPicker
        variants={variants}
        value={variantId}
        onChange={(next) => {
          setVariantId(next);
          setQuantity(1);
        }}
      />

      <div ref={buttons} className="grid gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={Math.max(variant.stock, 1)}
            disabled={soldOut}
          />
          <Magnetic className="grow">
            <Button size="lg" className="w-full" disabled={soldOut} done={added} onClick={add}>
              <ShoppingCart aria-hidden /> {soldOut ? 'Out of stock' : 'Add to cart'}
            </Button>
          </Magnetic>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <Button variant="secondary" size="lg" disabled={soldOut} onClick={buyNow}>
            <Zap aria-hidden /> Buy now
          </Button>
          <WhatsAppButton size="lg" href={whatsappLink(message)}>
            Order on WhatsApp
          </WhatsAppButton>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="-ml-2 flex items-center font-medium type-small">
            <WishlistButton
              productId={id}
              name={name}
              className="border-transparent bg-transparent backdrop-blur-none"
            />
            Wishlist
          </span>
          <CompareButton productId={id} name={name} withLabel />
          <button
            type="button"
            onClick={share}
            className="inline-flex h-11 items-center gap-2 px-1 font-medium type-small hover:text-accent-ink"
          >
            {copied ? (
              <CheckDraw className="size-5 text-accent-ink" />
            ) : (
              <Share2 className="size-5" aria-hidden />
            )}{' '}
            Share
          </button>
        </div>
      </div>

      {children}

      <div className="grid gap-2 type-small sm:grid-cols-2">
        <CopyRow label="SKU" value={variant.sku} />
        {variant.partNumber && <CopyRow label="OEM part number" value={variant.partNumber} />}
      </div>

      <div
        aria-hidden={!showBar}
        inert={!showBar}
        className={cn(
          'surface-dark fixed inset-x-0 bottom-0 z-header flex items-center gap-3 border-t border-line !bg-carbon/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-lg transition-transform duration-base ease-out-expo lg:hidden',
          showBar ? 'translate-y-0' : 'translate-y-full',
        )}
      >
        <div className="grid min-w-0 grow">
          <span className="truncate text-muted type-small">{name}</span>
          <span className="font-display text-lg font-bold tabular-nums">
            <RollingText>{formatPaisa(variant.price)}</RollingText>
          </span>
        </div>
        <Button disabled={soldOut} done={added} onClick={add}>
          <ShoppingCart aria-hidden /> {soldOut ? 'Out of stock' : 'Add to cart'}
        </Button>
      </div>
    </div>
  );
}
