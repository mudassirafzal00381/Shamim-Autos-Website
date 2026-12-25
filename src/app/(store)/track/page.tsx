import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { TrackForm } from '@/components/order/TrackForm';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';

export const metadata: Metadata = pageMetadata({
  title: 'Track your order',
  description: 'See where your Shamim Autos order is. Enter your order number and mobile number.',
  path: '/track',
});

type Props = { searchParams: Promise<{ order?: string }> };

export default async function TrackPage({ searchParams }: Props) {
  const { order } = await searchParams;
  return (
    <div className="container-page grid max-w-3xl gap-8 py-10 sm:py-16">
      <header className="grid gap-2">
        <Breadcrumbs items={trail('Track your order')} />
        <h1 className="type-h1">Track your order</h1>
        <p className="text-muted type-body-lg">
          Enter your order number and the mobile number you ordered with.
        </p>
      </header>
      <TrackForm initialNumber={typeof order === 'string' ? order.slice(0, 40) : ''} />
    </div>
  );
}
