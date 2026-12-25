import { Lock } from 'lucide-react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { db } from '@/server/db';
import { paymentAccounts } from '@/server/order-view';
import { getStoreInfo } from '@/server/store-info';
import { getAccount } from '@/server/session';

export const metadata: Metadata = pageMetadata({
  title: 'Checkout',
  description: 'Choose delivery and payment, and place your order.',
  path: '/checkout',
  index: false,
});

export default async function CheckoutPage() {
  const account = await getAccount();
  const [accounts, addresses, store] = await Promise.all([
    paymentAccounts(),
    account
      ? db().address.findMany({
          where: { customerId: account.customerId },
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
          select: {
            id: true,
            label: true,
            recipient: true,
            phone: true,
            line1: true,
            landmark: true,
            city: true,
            isDefault: true,
          },
        })
      : [],
    getStoreInfo(),
  ]);

  return (
    <div className="container-page grid gap-6 py-8 sm:gap-8 sm:py-12">
      <header className="grid gap-3">
        <h1 className="type-h1">Checkout</h1>
        <p className="flex items-center gap-2 text-muted type-small">
          <Lock className="size-4 text-accent-ink" aria-hidden />
          {account ? (
            `Signed in as ${account.name}`
          ) : (
            <span>
              No account needed.{' '}
              <Link
                href="/sign-in?next=/checkout"
                className="-my-3 inline-block py-3 font-medium text-accent-ink underline underline-offset-4"
              >
                Sign in
              </Link>{' '}
              to fill this in faster.
            </span>
          )}
        </p>
        <p className="w-full max-w-2xl basis-full text-muted type-body">
          You see the full total, with delivery, before you order.
        </p>
      </header>
      <CheckoutView
        accounts={accounts}
        pickupAddress={store.address}
        addresses={addresses}
        account={account && { name: account.name, phone: account.phone ?? '', email: account.email ?? '' }}
      />
    </div>
  );
}
