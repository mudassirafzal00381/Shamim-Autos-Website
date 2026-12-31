import 'server-only';
import { lastDays, rangeStart } from '@/lib/admin-ranges';
import { pakistanDay, startOfDay } from '@/lib/days';
import { db } from '../db';

// Numbers for the dashboard. Days are counted in Pakistan time (UTC+5, no daylight saving).
// Sales are orders that are not cancelled or returned.

type DayRow = { day: string; orders: number; sales: bigint };

async function dailySales(from: Date) {
  const rows = await db().$queryRaw<DayRow[]>`
    SELECT to_char("createdAt" + interval '5 hours', 'YYYY-MM-DD') AS day,
           count(*)::int AS orders,
           coalesce(sum("totalPaisa"), 0)::bigint AS sales
    FROM "Order"
    WHERE "deletedAt" IS NULL AND "status"::text NOT IN ('CANCELLED', 'RETURNED') AND "createdAt" >= ${from}
    GROUP BY 1`;
  return new Map(rows.map((row) => [row.day, { orders: row.orders, sales: Number(row.sales) }]));
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export async function dashboardData(now = new Date()) {
  const days = lastDays(30, now);
  // Thirty days, or back to the 1st when the month is longer than that so far.
  const from = new Date(Math.min(startOfDay(days[0]!).getTime(), rangeStart('month', now).getTime()));

  const [sales, paymentsToCheck, lowStock, statusGroups, recentOrders, topProducts, activity] =
    await Promise.all([
      dailySales(from),
      db().order.count({ where: { deletedAt: null, paymentStatus: 'PROOF_SUBMITTED' } }),
      db().productVariant.count({
        where: {
          isActive: true,
          stock: { lte: db().productVariant.fields.lowStockAt },
          product: { deletedAt: null, status: 'ACTIVE' },
        },
      }),
      db().order.groupBy({
        by: ['status'],
        where: { deletedAt: null, createdAt: { gte: from } },
        _count: { _all: true },
      }),
      db().order.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 8,
        select: {
          id: true,
          number: true,
          contactName: true,
          status: true,
          paymentStatus: true,
          paymentMethod: true,
          totalPaisa: true,
          createdAt: true,
        },
      }),
      db().$queryRaw<{ id: string | null; name: string; quantity: number; sales: bigint }[]>`
      SELECT p.id, coalesce(p.name, oi.name) AS name, sum(oi.quantity)::int AS quantity,
             sum(oi.quantity * oi."unitPricePaisa")::bigint AS sales
      FROM "OrderItem" oi
      JOIN "Order" o ON o.id = oi."orderId"
      LEFT JOIN "ProductVariant" v ON v.id = oi."variantId"
      LEFT JOIN "Product" p ON p.id = v."productId"
      WHERE o."deletedAt" IS NULL AND o."status"::text NOT IN ('CANCELLED', 'RETURNED') AND o."createdAt" >= ${from}
      GROUP BY p.id, coalesce(p.name, oi.name)
      ORDER BY quantity DESC, sales DESC
      LIMIT 5`,
      db().activityLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        select: {
          id: true,
          action: true,
          entity: true,
          entityId: true,
          after: true,
          createdAt: true,
          user: { select: { name: true } },
        },
      }),
    ]);

  const series = days.map((day) => ({
    day,
    orders: sales.get(day)?.orders ?? 0,
    sales: sales.get(day)?.sales ?? 0,
  }));
  const salesSince = (start: Date) => {
    const first = pakistanDay(start);
    return sum([...sales].filter(([day]) => day >= first).map(([, item]) => item.sales));
  };
  const last14 = series.slice(-14);

  return {
    series,
    kpis: {
      ordersToday: { value: series.at(-1)!.orders, trend: last14.map((item) => item.orders) },
      salesToday: { value: series.at(-1)!.sales, trend: last14.map((item) => item.sales) },
      salesWeek: { value: salesSince(rangeStart('week', now)), trend: last14.map((item) => item.sales) },
      salesMonth: { value: salesSince(rangeStart('month', now)), trend: series.map((item) => item.sales) },
      paymentsToCheck,
      lowStock,
    },
    statuses: statusGroups
      .map((group) => ({ status: group.status, count: group._count._all }))
      .sort((a, b) => b.count - a.count),
    recentOrders,
    topProducts: topProducts.map((row) => ({ ...row, sales: Number(row.sales) })),
    activity,
  };
}

export type DashboardData = Awaited<ReturnType<typeof dashboardData>>;
