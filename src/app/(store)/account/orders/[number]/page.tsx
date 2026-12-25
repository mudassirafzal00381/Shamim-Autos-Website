import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { OrderDetail } from '@/components/order/OrderDetail';
import { getCustomerOrder } from '@/server/order-view';
import { requireAccount } from '@/server/session';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params;
  return pageMetadata({
    title: `Your order ${number}`,
    description: 'One of the orders in your account.',
    path: `/account/orders/${number}`,
    index: false,
  });
}

type Props = { params: Promise<{ number: string }> };

export default async function AccountOrderPage({ params }: Props) {
  const { number } = await params;
  const { customerId } = await requireAccount(`/account/orders/${number}`);
  const order = await getCustomerOrder(number, customerId);
  if (!order) notFound();
  return <OrderDetail order={order} />;
}
