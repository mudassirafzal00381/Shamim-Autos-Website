import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { CartView } from '@/components/cart/CartView';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';

export const metadata: Metadata = pageMetadata({
  title: 'Your cart',
  description: 'The items in your Shamim Autos cart.',
  path: '/cart',
  index: false,
});

export default function CartPage() {
  return (
    <div className="container-page grid gap-8 py-8 sm:py-12">
      <header className="grid gap-2">
        <Breadcrumbs items={trail('Cart', ['Shop', '/shop'])} />
        <h1 className="type-h1">Your cart</h1>
      </header>
      <CartView />
    </div>
  );
}
