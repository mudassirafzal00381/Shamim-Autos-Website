// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mergeSavedLists } from '@/actions/sync';
import { db } from '@/server/db';
import { getAccount } from '@/server/session';

// Two tabs, or two quick page loads, ask for the same thing at the same moment. Runs against the database in
// DATABASE_URL, on accounts it creates and removes itself.

const signedIn = vi.hoisted(() => ({ id: '' }));
vi.mock('@/server/auth', () => ({ auth: async () => ({ user: { id: signedIn.id }, version: 0 }) }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('react', async (original) => ({ ...(await original<object>()), cache: (run: unknown) => run }));

const mark = `account-${randomUUID().slice(0, 8)}`;

describe.skipIf(!process.env.DATABASE_URL)('an account used in two tabs', () => {
  let variantId: string;
  const count = 6;
  const together = <T>(run: () => Promise<T>) => Promise.all(Array.from({ length: count }, run));

  beforeAll(async () => {
    process.env.AUTH_SECRET ||= 'only-for-this-test';
    variantId = (await db().productVariant.findFirstOrThrow({ select: { id: true } })).id;
  });
  const person = async (withCustomer: boolean) => {
    const user = await db().user.create({
      data: {
        name: mark,
        email: `${mark}-${randomUUID().slice(0, 6)}@example.test`,
        ...(withCustomer && { customer: { create: { name: mark, phone: '' } } }),
      },
    });
    expect(user.sessionVersion).toBe(0);
    signedIn.id = user.id;
    return user.id;
  };

  it('joins the cart on both sides without a crash', async () => {
    const userId = await person(true);
    const cart = [{ variantId, quantity: 2 }];
    const answers = await together(() => mergeSavedLists({ cart, wishlist: [] }));
    expect(answers).toEqual(Array.from({ length: count }, () => ({ cart, wishlist: [] })));
    const saved = await db().cart.findMany({ where: { customer: { userId } }, include: { items: true } });
    expect(saved).toHaveLength(1);
    expect(saved[0]!.items).toMatchObject(cart);
  });

  it('makes one customer record for staff who open their account page', async () => {
    const userId = await person(false);
    const answers = await together(() => getAccount());
    expect(new Set(answers.map((account) => account?.customerId)).size).toBe(1);
    expect(await db().customer.count({ where: { userId } })).toBe(1);
  });

  afterAll(async () => {
    await db().customer.deleteMany({ where: { name: mark } });
    await db().user.deleteMany({ where: { name: mark } });
    await db().$disconnect();
  });
});
