'use client';

import { flyToCart } from '@/lib/fly-to-cart';
import { track, type TrackedItem } from '@/lib/analytics';
import type { CardVariant } from '@/lib/product';
import { toast } from '@/lib/toast';
import { useCart, useCartDrawer } from '@/stores/cart';

type AddOptions = {
  /** The product, for the shop's statistics. */
  product: { name: string; brand?: string | null; category?: string | null };
  quantity?: number;
  /** The button that was pressed. The picture next to it flies to the cart. */
  from?: Element | null;
};

export const trackedItem = (
  product: AddOptions['product'],
  variant: Pick<CardVariant, 'name' | 'sku' | 'price'>,
  quantity = 1,
): TrackedItem => ({
  ...product,
  sku: variant.sku,
  price: variant.price,
  variant: variant.name === 'Standard' ? null : variant.name,
  quantity,
});

/** Adds to the cart, never more than the stock, then opens the cart drawer. Returns false when nothing was added. */
export function addToCart(variant: CardVariant, { quantity = 1, from, product }: AddOptions): boolean {
  if (variant.stock <= 0) {
    toast.error('Out of stock', { description: 'Ask on WhatsApp when it will be back.' });
    return false;
  }
  const { lines, addItem } = useCart.getState();
  const before = lines.find((line) => line.variantId === variant.id)?.quantity ?? 0;
  const after = addItem(variant.id, quantity, variant.stock);
  if (after === before) {
    toast.error(`You already have all ${variant.stock} we have in stock`);
    return false;
  }
  track('add_to_cart', { items: [trackedItem(product, variant, after - before)] });
  if (after - before < quantity) toast.success(`Added ${after - before}, all we have in stock`);
  // Loads the drawer while the picture flies, so a slow connection does not add its wait on top.
  void import('@/components/cart/CartDrawerPanel').catch(() => {});
  // The drawer starts to open while the picture is still on its way, so the picture lands in it.
  const headStart = new Promise((resolve) => setTimeout(resolve, 300));
  void Promise.race([flyToCart(from), headStart]).then(() => useCartDrawer.getState().setOpen(true));
  return true;
}
