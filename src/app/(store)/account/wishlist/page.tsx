import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { WishlistView } from '@/components/lists/WishlistView';
import { requireAccount } from '@/server/session';

export const metadata: Metadata = pageMetadata({
  title: 'Saved products',
  description: 'Products saved in your account.',
  path: '/account/wishlist',
  index: false,
});

export default async function AccountWishlistPage() {
  await requireAccount('/account/wishlist');
  return (
    <div className="grid gap-6">
      <h1 className="type-h1">Your wishlist</h1>
      <WishlistView />
    </div>
  );
}
