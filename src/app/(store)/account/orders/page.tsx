import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { Pagination } from '@/components/ui/pagination';
import { ACCOUNT_PAGE, pageNumber } from '@/lib/paging';
import { OrderList } from '@/components/account/OrderList';
import { listCustomerOrders } from '@/server/order-view';
import { db } from '@/server/db';
import { requireAccount } from '@/server/session';

export const metadata: Metadata = pageMetadata({
  title: 'Your orders',
  description: 'Every order made with your account.',
  path: '/account/orders',
  index: false,
});

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { customerId } = await requireAccount('/account/orders');
  const page = pageNumber((await searchParams).page);
  const [orders, total] = await Promise.all([
    listCustomerOrders(customerId, ACCOUNT_PAGE, (page - 1) * ACCOUNT_PAGE),
    db().order.count({ where: { customerId, deletedAt: null } }),
  ]);
  const pages = Math.ceil(total / ACCOUNT_PAGE);
  return (
    <div className="grid gap-6">
      <h1 className="type-h1">Your orders</h1>
      <OrderList orders={orders} />
      <Pagination
        page={page}
        total={pages}
        hrefFor={(to) => (to === 1 ? '/account/orders' : `/account/orders?page=${to}`)}
      />
    </div>
  );
}
