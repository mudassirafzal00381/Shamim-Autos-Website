// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OrderStatus } from '@/lib/order-status';
import { POST } from '@/app/api/reviews/route';
import { db } from '@/server/db';
import { getReviews } from '@/server/product';
import { getReviewables } from '@/server/reviews';
import { signKey } from '@/server/signed-keys';

// Runs against the database in DATABASE_URL, on records it creates and removes itself.

const visitor = `10.77.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers({ 'x-forwarded-for': visitor }),
}));
vi.mock('next/server', async (original) => ({ ...(await original<object>()), after: () => {} }));
vi.mock('@/server/session', () => ({ getAccount: async () => null }));

const mark = `revtest-${randomUUID().slice(0, 8)}`;

describe.skipIf(!process.env.DATABASE_URL)('reviews by customers', () => {
  let productId: string;
  let variantId: string;
  let customerId: string;

  beforeAll(async () => {
    process.env.AUTH_SECRET ??= 'test-secret';
    const category = await db().category.findFirstOrThrow({ where: { path: 'spare-parts' } });
    const product = await db().product.create({
      data: {
        name: `${mark} part`,
        slug: mark,
        status: 'ACTIVE',
        categoryId: category.id,
        variants: { create: { sku: mark, regularPaisa: 1000, pricePaisa: 1000, stock: 5 } },
      },
      include: { variants: true },
    });
    productId = product.id;
    variantId = product.variants[0]!.id;
  });
  beforeEach(async () => {
    const customer = await db().customer.create({
      data: { name: `Ali ${mark}`, phone: `0301${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}` },
    });
    customerId = customer.id;
  });
  afterAll(async () => {
    await db().order.deleteMany({ where: { contactName: mark } });
    await db().product.deleteMany({ where: { slug: mark } });
    await db().customer.deleteMany({ where: { name: `Ali ${mark}` } });
  });

  const makeOrder = (status: OrderStatus = 'DELIVERED') =>
    db().order.create({
      data: {
        number: `${mark}-${randomUUID().slice(0, 6)}`,
        customerId,
        contactName: mark,
        contactPhone: '03001112223',
        status,
        paymentMethod: 'COD',
        deliveryMethod: 'PICKUP',
        subtotalPaisa: 1000,
        totalPaisa: 1000,
        idempotencyKey: randomUUID(),
        items: {
          // The same product twice, as two lines.
          create: [1, 2].map((quantity) => ({
            variantId,
            name: 'Part',
            sku: mark,
            unitPricePaisa: 1000,
            quantity,
          })),
        },
      },
      include: { items: true },
    });
  type TestOrder = Awaited<ReturnType<typeof makeOrder>>;

  const send = async (order: TestOrder, change: Record<string, string | Blob> = {}) => {
    const body = new FormData();
    const values = {
      number: order.number,
      key: signKey('order', order.id),
      itemId: order.items[0]!.id,
      rating: '4',
      title: 'Fits',
      body: 'Fits my Cultus 2018 very well.',
      ...change,
    };
    for (const [name, value] of Object.entries(values)) body.set(name, value);
    const response = await POST(new Request('http://localhost/api/reviews', { method: 'POST', body }));
    return { status: response.status, ...((await response.json()) as { ok: boolean; message?: string }) };
  };
  const written = () => db().review.findMany({ where: { productId, customerId } });

  it('waits for staff, and then shows as a verified buyer', async () => {
    const order = await makeOrder();
    expect(await getReviewables(order)).toMatchObject([{ slug: mark, review: null }]);
    expect(await send(order)).toMatchObject({ status: 200, ok: true });
    expect(await written()).toMatchObject([{ status: 'PENDING', rating: 4, title: 'Fits' }]);
    const before = (await getReviews(productId)).count;
    expect(await getReviewables(order)).toMatchObject([{ review: { rating: 4, status: 'PENDING' } }]);

    await db().review.updateMany({ where: { productId, customerId }, data: { status: 'APPROVED' } });
    const shown = await getReviews(productId);
    expect(shown.count).toBe(before + 1);
    expect(shown.reviews[0]).toMatchObject({ verified: true, rating: 4 });
  });

  it('takes one review per part, also when it is sent twice at once', async () => {
    const order = await makeOrder();
    const answers = await Promise.all([send(order), send(order, { itemId: order.items[1]!.id })]);
    expect(answers.map((answer) => answer.status).sort()).toEqual([200, 409]);
    expect(await written()).toHaveLength(1);
    expect(await send(await makeOrder())).toMatchObject({
      status: 409,
      message: 'You have already reviewed this part.',
    });
  });

  it('opens only after delivery', async () => {
    for (const status of ['PENDING', 'SHIPPED', 'CANCELLED', 'RETURNED'] as const) {
      const order = await makeOrder(status);
      expect(await getReviewables(order)).toEqual([]);
      expect(await send(order)).toMatchObject({ status: 409 });
    }
    expect(await written()).toHaveLength(0);
  });

  it('refuses a wrong key, a key for something else, and an item of another order', async () => {
    const order = await makeOrder();
    const other = await makeOrder();
    expect(await send(order, { key: 'wrong' })).toMatchObject({ status: 404 });
    expect(await send(order, { key: signKey('proof', order.id) })).toMatchObject({ status: 404 });
    expect(await send(order, { key: signKey('order', other.id) })).toMatchObject({ status: 404 });
    expect(await send(order, { itemId: other.items[0]!.id })).toMatchObject({ status: 409 });
    expect(await written()).toHaveLength(0);
  });

  it('refuses missing stars, too few words and files that are not pictures', async () => {
    const order = await makeOrder();
    expect(await send(order, { rating: '' })).toMatchObject({
      status: 400,
      fields: { rating: expect.any(String) },
    });
    expect(await send(order, { rating: '6' })).toMatchObject({ status: 400 });
    expect(await send(order, { body: 'ok' })).toMatchObject({
      status: 400,
      fields: { body: expect.any(String) },
    });
    const fake = new File(['<script>alert(1)</script>'], 'photo.jpg', { type: 'image/jpeg' });
    expect(await send(order, { photos: fake })).toMatchObject({ status: 400 });
    expect(await written()).toHaveLength(0);
  });

  it('refuses a blocked customer', async () => {
    const order = await makeOrder();
    await db().customer.update({ where: { id: customerId }, data: { isBlocked: true } });
    expect(await send(order)).toMatchObject({ status: 409 });
  });
});
