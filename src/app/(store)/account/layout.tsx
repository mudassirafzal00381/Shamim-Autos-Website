import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AccountCrumbs, AccountNav } from '@/components/account/AccountNav';

export const metadata: Metadata = { robots: { index: false } };

/** Each page checks the session itself: a layout does not run again when moving between its pages. */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container-page grid items-start gap-6 py-8 sm:py-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
      <div className="lg:col-span-2">
        <AccountCrumbs />
      </div>
      <AccountNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
