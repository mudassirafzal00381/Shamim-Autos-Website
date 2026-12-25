// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rupees } from '@/lib/money';
import { currentPrice, type PriceSchedule } from '@/lib/pricing';
import { checkoutSchema } from '@/schemas/checkout';
import { refundOrder } from '@/server/admin/orders';
import { refreshSalePrices } from '@/server/admin/prices';
import { changeStaffRole, createStaff, resetStaffPassword, setStaffActive } from '@/server/admin/staff';
import { db } from '@/server/db';
import { changeOrderStatus, placeOrder, verifyPayment } from '@/server/orders';
import { buildQuote } from '@/server/quote';

// Runs against the database in DATABASE_URL, on records it creates and removes itself.
const mark = `moneytest-${randomUUID().slice(0, 8)}`;
let phone = 5_000_000;

describe.skipIf(!process.env.DATABASE_URL)('money, stock and staff in the database', () => {
  const actor = { name: 'Test', userId: '' };
  let categoryId: string;

  beforeAll(async () => {
    categoryId = (await db().category.findFirstOrThrow({ where: { path: 'spare-parts' } })).id;
    actor.userId = (
      await db().user.create({ data: { name: mark, email: `${mark}-me@example.test`, role: 'OWNER' } })
    ).id;
  });

  afterAll(async () => {
    const orders = await db().order.findMany({ where: { contactName: mark }, select: { id: true } });
    const orderId = { in: orders.map(({ id }) => id) };
    await db().stockMovement.deleteMany({ where: { variant: { product: { name: mark } } } });
    await db().payment.deleteMany({ where: { orderId } });
    await db().order.deleteMany({ where: { id: orderId } });
    await db().customer.deleteMany({ where: { name: mark } });
    await db().product.deleteMany({ where: { name: mark } });
    await db().coupon.deleteMany({ where: { code: { startsWith: mark.toUpperCase() } } });
    await db().user.deleteMany({ where: { email: { startsWith: mark } } });
    await db().notification.deleteMany({ where: { body: { contains: mark } } });
  });

  const variant = async (stock: number, schedule: Partial<PriceSchedule> = {}) => {
    const price = {
      regularPaisa: rupees(1000),
      salePaisa: null,
      saleStartsAt: null,
      saleEndsAt: null,
      ...schedule,
    };
    const product = await db().product.create({
      data: {
        name: mark,
        slug: `${mark}-${randomUUID().slice(0, 8)}`,
        status: 'ACTIVE',
        categoryId,
        variants: {
          create: {
            sku: `${mark}-${randomUUID().slice(0, 8)}`,
            ...price,
            pricePaisa: price.regularPaisa,
            stock,
            stockMovements: { create: { change: stock, reason: 'OPENING' } },
          },
        },
      },
      include: { variants: true },
    });
    return product.variants[0]!.id;
  };

  const buy = async (variantId: string, quantity: number, payment: string, coupon?: string) => {
    const details = checkoutSchema.parse({
      name: mark,
      phone: `0301${phone++}`,
      email: '',
      delivery: 'PICKUP',
      city: '',
      town: '',
      address: '',
      landmark: '',
      notes: '',
      payment,
      terms: true,
    });
    const cart = { lines: [{ variantId, quantity }], coupon };
    const { quote } = await buildQuote({ ...cart, delivery: 'PICKUP', payment: details.payment });
    return placeOrder({
      details,
      cart,
      expectedTotal: quote.total,
      idempotencyKey: randomUUID(),
      customerId: null,
    });
  };
  const bought = async (...args: Parameters<typeof buy>) => {
    const result = await buy(...args);
    if (!result.ok) throw new Error(result.message);
    return result.order.id;
  };
  const stockOf = async (id: string) =>
    (await db().productVariant.findUniqueOrThrow({ where: { id } })).stock;

  it('refunds only paid orders that came back, and never more than was paid', async () => {
    const variantId = await variant(5);
    const id = await bought(variantId, 2, 'JAZZCASH');
    const refund = (amount: number) => refundOrder(id, { amountPaisa: rupees(amount), note: null }, actor);
    expect((await refund(100)).ok).toBe(false);
    await verifyPayment(id, actor);
    expect((await refund(100)).ok).toBe(false);
    expect(await changeOrderStatus(id, { to: 'CANCELLED', actor })).toEqual({ ok: true });

    expect((await refund(2000.01)).ok).toBe(false);
    expect((await refund(500)).ok).toBe(true);
    // Two people press the button at the same moment: the money goes back once.
    const both = await Promise.all([refund(1500), refund(1500)]);
    expect(both.filter(({ ok }) => ok)).toHaveLength(1);
    expect((await refund(1)).ok).toBe(false);
    expect(await db().order.findUniqueOrThrow({ where: { id } })).toMatchObject({
      refundedPaisa: rupees(2000),
      paymentStatus: 'REFUNDED',
    });
    // The cancel gave the stock back; the refunds did not give it a second time.
    expect(await stockOf(variantId)).toBe(5);
  });

  it('puts a returned order back in stock once', async () => {
    const variantId = await variant(3);
    const id = await bought(variantId, 2, 'COD');
    for (const to of ['CONFIRMED', 'PACKED', 'READY_FOR_PICKUP', 'DELIVERED'] as const)
      expect(await changeOrderStatus(id, { to, actor }), to).toEqual({ ok: true });
    expect(await stockOf(variantId)).toBe(1);
    const returns = await Promise.all([1, 2].map(() => changeOrderStatus(id, { to: 'RETURNED', actor })));
    expect(returns.filter(({ ok }) => ok)).toHaveLength(1);
    expect(await stockOf(variantId)).toBe(3);
    const { _sum } = await db().stockMovement.aggregate({ where: { variantId }, _sum: { change: true } });
    expect(_sum.change).toBe(3);
  });

  it('gives the last use of a coupon to one buyer', async () => {
    const variantId = await variant(10);
    const code = `${mark.toUpperCase()}-LAST`;
    await db().coupon.create({ data: { code, type: 'FIXED', value: rupees(100), usageLimit: 1 } });
    const orders = await Promise.all([1, 2, 3].map(() => buy(variantId, 1, 'COD', code)));
    expect(orders.filter(({ ok }) => ok)).toHaveLength(1);
    expect((await db().coupon.findUniqueOrThrow({ where: { code } })).usedCount).toBe(1);
    expect(await stockOf(variantId)).toBe(9);
  });

  it('starts and ends sales at the same moment as the rule in the code', async () => {
    const day = (value: string) => new Date(`2026-06-${value}T00:00:00Z`);
    const schedules: Partial<PriceSchedule>[] = [
      {},
      { salePaisa: rupees(800) },
      { salePaisa: rupees(1000) },
      { salePaisa: rupees(1200) },
      { salePaisa: rupees(800), saleStartsAt: day('10') },
      { salePaisa: rupees(800), saleEndsAt: day('10') },
      { salePaisa: rupees(800), saleStartsAt: day('05'), saleEndsAt: day('10') },
    ];
    const ids = await Promise.all(schedules.map((schedule) => variant(1, schedule)));
    for (const now of [day('01'), day('05'), new Date(day('10').getTime() - 1), day('10'), day('20')]) {
      await refreshSalePrices(now, db(), ids);
      const saved = await db().productVariant.findMany({ where: { id: { in: ids } } });
      for (const [index, id] of ids.entries()) {
        const row = saved.find((item) => item.id === id)!;
        expect(row, `${index} at ${now.toISOString()}`).toMatchObject(currentPrice(row, now));
      }
    }
  });

  it('keeps an owner in charge, and signs people out when their access changes', async () => {
    const email = `${mark}-staff@example.test`;
    const made = await createStaff({ name: 'Test staff', email, role: 'STAFF' }, actor);
    expect(made.ok).toBe(true);
    expect((await createStaff({ name: 'Again', email, role: 'OWNER' }, actor)).ok).toBe(false);
    const { id } = await db().user.findUniqueOrThrow({ where: { email } });
    const session = () =>
      db().adminSession.create({
        data: { userId: id, tokenHash: randomUUID(), expiresAt: new Date(Date.now() + 60_000) },
      });
    const sessions = () => db().adminSession.count({ where: { userId: id } });

    await session();
    expect((await resetStaffPassword(id, actor)).ok).toBe(true);
    expect(await sessions()).toBe(0);
    await session();
    expect((await setStaffActive(id, false, actor)).ok).toBe(true);
    expect(await sessions()).toBe(0);

    // Nobody can lock themselves out or raise themselves.
    expect((await setStaffActive(actor.userId, false, actor)).ok).toBe(false);
    expect((await changeStaffRole(actor.userId, 'STAFF', actor)).ok).toBe(false);
    expect((await changeStaffRole(id, 'MANAGER', actor)).ok).toBe(true);
  });
});
