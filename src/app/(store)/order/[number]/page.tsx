import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';
import { OrderDetail } from '@/components/order/OrderDetail';
import { SaveOrder } from '@/components/order/SaveOrder';
import { getOrderByKey } from '@/server/order-view';
import { getAccount } from '@/server/session';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params;
  return {
    ...pageMetadata({
      title: `Order ${number}`,
      description: 'The status of your Shamim Autos order.',
      path: `/order/${number}`,
      index: false,
    }),
    referrer: 'no-referrer',
  };
}

type Props = { params: Promise<{ number: string }>; searchParams: Promise<{ key?: string }> };

export default async function OrderPage({ params, searchParams }: Props) {
  const [{ number }, { key }] = await Promise.all([params, searchParams]);
  const order = await getOrderByKey(number, key);
  if (!order) notFound();
  const account = await getAccount();
  return (
    <div className="container-page grid gap-6 py-8 sm:py-12">
      <Breadcrumbs items={trail(`Order ${order.number}`, ['Track your order', '/track'])} />
      {account && !order.ownedByAccount && <SaveOrder number={order.number} accessKey={key!} />}
      <OrderDetail order={order} accessKey={key} />
    </div>
  );
}
