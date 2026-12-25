import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { WishlistView } from '@/components/lists/WishlistView';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';

export const metadata: Metadata = pageMetadata({
  title: 'Your wishlist',
  description: 'Products you saved on this device.',
  path: '/wishlist',
  index: false,
});

export default function WishlistPage() {
  return (
    <div className="container-page grid gap-8 py-8 sm:py-12">
      <header className="grid gap-2">
        <Breadcrumbs items={trail('Wishlist')} />
        <h1 className="type-h1">Your wishlist</h1>
        <p className="text-muted type-body">Saved on this device, with today’s prices and stock.</p>
      </header>
      <WishlistView />
    </div>
  );
}
