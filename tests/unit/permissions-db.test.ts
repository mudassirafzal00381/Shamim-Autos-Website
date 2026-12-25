// @vitest-environment node
import { createHash, randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { type Area, AREAS, can, type StaffRole } from '@/lib/admin-roles';
import { db } from '@/server/db';

// Calls every admin action and file address on the server as each kind of person, the way somebody would who
// skips the screens. Only calls that must be refused are made, so nothing is ever changed.

const jar = new Map<string, string>();
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock('next/cache', () => ({
  revalidatePath: () => {},
  revalidateTag: () => {},
  unstable_cache: (run: unknown) => run,
}));
// Outside Next, React does not keep an answer for the length of a request.
vi.mock('react', async (original) => ({
  ...(await original<object>()),
  cache: (run: unknown) => run,
}));

/** The area each file of admin actions belongs to. A new file must be added here, or the test below fails. */
const FILES: Record<string, Area | Record<string, Area>> = {
  'admin-bookings': 'bookings',
  'admin-catalogue': 'catalogue',
  'admin-content': 'content',
  'admin-customers': 'customers',
  'admin-demo': 'demo',
  'admin-import': 'catalogue',
  'admin-inventory': 'catalogue',
  'admin-messages': 'bookings',
  'admin-money': 'money',
  'admin-notifications': 'dashboard',
  'admin-orders': 'orders',
  'admin-products': 'catalogue',
  'admin-quotes': 'bookings',
  'admin-reviews': 'catalogue',
  'admin-settings': 'settings',
  'admin-staff': 'settings',
};
/** Open to every member of staff, for their own account. */
const OWN_ACCOUNT = new Set(['changeOwnPasswordAction']);

const files = readdirSync('src/actions').filter((name) => name.startsWith('admin-'));
const mark = `permtest-${randomUUID().slice(0, 8)}`;
const cookie = 'sa-admin';

type Action = (...args: unknown[]) => Promise<{ ok: boolean; message?: string }>;
const load = async (file: string) =>
  Object.entries((await import(`../../src/actions/${file}.ts`)) as Record<string, unknown>).filter(
    (entry): entry is [string, Action] => typeof entry[1] === 'function',
  );

describe('admin code', () => {
  it('lists every file of admin actions', () => {
    expect(files.map((name) => name.replace('.ts', '')).sort()).toEqual(
      [...Object.keys(FILES), 'admin-auth'].sort(),
    );
  });

  it('checks the role in every page and every file address', () => {
    const walk = (folder: string): string[] =>
      readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const at = path.join(folder, entry.name);
        return entry.isDirectory() ? walk(at) : /^(page|route)\.tsx?$/.test(entry.name) ? [at] : [];
      });
    const open = walk('src/app/admin').filter((file) => {
      const code = readFileSync(file, 'utf8');
      return file.endsWith('route.ts')
        ? !/!admin \|\| !can\(|can\(admin\.role/.test(code)
        : !/await requireAdmin\(/.test(code);
    });
    expect(open).toEqual([path.join('src/app/admin/(auth)/login/page.tsx')]);
  });

  it('limits every public action and address', () => {
    const publicActions = readdirSync('src/actions').filter((name) => !name.startsWith('admin-'));
    // Signing in is limited where Auth.js checks the password; `sync` answers only signed-in customers.
    const elsewhere = new Set(['signInAction', 'signOutAction', 'mergeSavedLists', 'saveLists']);
    const free = publicActions.flatMap((name) =>
      readFileSync(path.join('src/actions', name), 'utf8')
        .split(/\nexport async function /)
        .slice(1)
        .filter((body) => !/allowRequest\(|forAccount\(/.test(body))
        .map((body) => /^\w+/.exec(body)![0])
        .filter((action) => !elsewhere.has(action)),
    );
    expect(free).toEqual([]);
  });
});

describe.skipIf(!process.env.DATABASE_URL)('people without the right role', () => {
  const people = {} as Record<StaffRole | 'CUSTOMER', string>;

  beforeAll(async () => {
    for (const role of ['STAFF', 'MANAGER', 'OWNER', 'CUSTOMER'] as const) {
      const token = randomUUID();
      await db().user.create({
        data: {
          name: `Test ${role}`,
          email: `${mark}-${role.toLowerCase()}@example.test`,
          role,
          adminSessions: {
            create: {
              tokenHash: createHash('sha256').update(token).digest('hex'),
              expiresAt: new Date(Date.now() + 3_600_000),
            },
          },
        },
      });
      people[role] = token;
    }
  });
  afterAll(async () => {
    await db().user.deleteMany({ where: { email: { startsWith: mark } } });
  });

  const as = (who: keyof typeof people | null) => {
    jar.clear();
    if (who) jar.set(cookie, people[who]);
  };

  const refused = async (allowedFor: (area: Area) => boolean, message: RegExp) => {
    const wrong: string[] = [];
    let calls = 0;
    for (const [file, area] of Object.entries(FILES))
      for (const [name, action] of await load(file)) {
        if (allowedFor(area as Area) || (OWN_ACCOUNT.has(name) && allowedFor('dashboard'))) continue;
        calls++;
        const answer = await action('x', 'x', 'x').catch((error: unknown) => ({
          ok: true,
          message: String(error),
        }));
        if (answer.ok || !message.test(answer.message ?? ''))
          wrong.push(`${file} ${name}: ${JSON.stringify(answer)}`);
      }
    expect(wrong).toEqual([]);
    return calls;
  };

  it('staff cannot run a single action of the owner or a manager', async () => {
    as('STAFF');
    expect(await refused((area) => can('STAFF', area), /Your role does not allow this/)).toBeGreaterThan(50);
  });

  it('managers cannot run the actions of the owner', async () => {
    as('MANAGER');
    expect(await refused((area) => can('MANAGER', area), /Your role does not allow this/)).toBeGreaterThan(6);
  });

  it('visitors cannot run any admin action', async () => {
    as(null);
    expect(await refused(() => false, /signed out/)).toBeGreaterThan(80);
  });

  it('customers cannot run any admin action, even with a session made for the admin', async () => {
    as('CUSTOMER');
    // The first look at the session removes it, because customers may never have one.
    expect(await refused(() => false, /signed out/)).toBeGreaterThan(80);
    expect(
      await db().adminSession.count({ where: { user: { email: `${mark}-customer@example.test` } } }),
    ).toBe(0);
  });

  it('files in the admin answer only the roles that may have them', async () => {
    const params = (value: Record<string, string>) => ({ params: Promise.resolve(value) }) as never;
    const get = (address: string) => new Request(`http://localhost${address}`);
    const routes: [string, Area, () => Promise<Response>][] = [
      [
        'customers',
        'customers',
        async () => (await import('@/app/admin/customers-file/route')).GET(get('/')) as never,
      ],
      [
        'stock',
        'catalogue',
        async () => (await import('@/app/admin/inventory-file/route')).GET(get('/')) as never,
      ],
      [
        'products',
        'catalogue',
        async () => (await import('@/app/admin/products-file/route')).GET(get('/?kind=export')) as never,
      ],
      [
        'reports',
        'money',
        async () => (await import('@/app/admin/reports-file/route')).GET(get('/?report=sales')) as never,
      ],
      [
        'orders',
        'orders',
        async () => (await import('@/app/admin/orders-file/[id]/route')).GET(get('/'), params({ id: 'x' })),
      ],
      [
        'receipts',
        'orders',
        async () =>
          (await import('@/app/admin/files/payment/[orderId]/route')).GET(get('/'), params({ orderId: 'x' })),
      ],
      [
        'quote photos',
        'bookings',
        async () =>
          (await import('@/app/admin/files/quote/[imageId]/route')).GET(get('/'), params({ imageId: 'x' })),
      ],
      [
        'uploads',
        'catalogue',
        async () =>
          (await import('@/app/admin/upload/route')).POST(
            new Request('http://localhost/', { method: 'POST' }),
          ) as never,
      ],
    ];
    for (const who of ['STAFF', 'CUSTOMER', null] as const)
      for (const [name, area, call] of routes) {
        if (who && can(who, area)) continue;
        as(who);
        expect([401, 403, 404], `${name} for ${who}`).toContain((await call()).status);
      }
  });

  it('a switched-off or forgotten session ends', async () => {
    const { getAdmin } = await import('@/server/admin/session');
    as('MANAGER');
    expect((await getAdmin())?.role).toBe('MANAGER');
    const user = await db().user.findUniqueOrThrow({ where: { email: `${mark}-manager@example.test` } });
    await db().user.update({ where: { id: user.id }, data: { isActive: false } });
    expect(await getAdmin()).toBeNull();
    await db().user.update({ where: { id: user.id }, data: { isActive: true } });
    // It does not come back when the account does.
    expect(await getAdmin()).toBeNull();

    as('OWNER');
    await db().adminSession.updateMany({
      where: { user: { email: `${mark}-owner@example.test` } },
      data: { lastSeenAt: new Date(Date.now() - 24 * 3_600_000) },
    });
    expect(await getAdmin()).toBeNull();
  });
});

describe('the table of roles', () => {
  it('keeps settings, staff, activity and demo data for the owner', () => {
    const only = (role: StaffRole) => (Object.keys(AREAS) as Area[]).filter((area) => can(role, area));
    expect(only('STAFF')).toEqual(['dashboard', 'orders', 'bookings']);
    expect(only('OWNER')).toEqual(Object.keys(AREAS));
    expect(only('OWNER').filter((area) => !can('MANAGER', area))).toEqual(['activity', 'settings', 'demo']);
  });
});
