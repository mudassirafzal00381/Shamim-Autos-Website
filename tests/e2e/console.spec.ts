import { expect, type Page, test } from '@playwright/test';
import { listenToConsole } from './console';
import { pickSlot } from './slots';

// Opens every page the way a visitor does, scrolls to the end, and reads what the browser complains about:
// errors, warnings, scripts that stop, and files that do not load.

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const PARTS = 4;
const main = (page: Page) => page.locator('#content');
/** Not in the sitemap: private pages, forms, and states such as an empty cart. */
const UNLISTED = [
  '/cart',
  '/checkout',
  '/wishlist',
  '/compare',
  '/search?q=brake',
  '/search?q=zzzzqqqq',
  '/shop?make=suzuki&model=cultus&year=2018',
  '/shop?page=2',
  '/product/rear-brake-shoe-set',
  '/track',
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
];
const ADMIN = [
  '',
  '/account',
  '/activity',
  '/bookings',
  '/bookings/new',
  '/bookings/settings',
  '/brands',
  '/categories',
  '/content',
  '/content/about',
  '/content/blog',
  '/content/blog/new',
  '/content/faqs',
  '/content/gallery',
  '/content/home',
  '/content/lookbook',
  '/content/lookbook/new',
  '/content/pages',
  '/content/policies',
  '/content/policies/terms',
  '/content/services',
  '/content/services/oil-change',
  '/coupons',
  '/coupons/new',
  '/customers',
  '/demo-data',
  '/inventory',
  '/inventory/history',
  '/messages',
  '/orders',
  '/payment-settings',
  '/payments',
  '/products',
  '/products/import',
  '/products/new',
  '/quotes',
  '/reports',
  '/reviews',
  '/search?q=brake',
  '/security',
  '/settings',
  '/shipping',
  '/staff',
  '/vehicles',
];

/** Admin lists whose first record is opened as well. */
const RECORDS = [
  'bookings',
  'content/blog',
  'content/lookbook',
  'coupons',
  'customers',
  'orders',
  'products',
  'quotes',
];
const ACCOUNT = ['', '/orders', '/bookings', '/garage', '/addresses', '/wishlist', '/profile'];

async function visit(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'load' });
  // In steps, so what loads on the way is loaded.
  await page.evaluate(async () => {
    const step = window.innerHeight * 1.5;
    for (let y = step; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  });
  await page.waitForTimeout(250);
}

test.describe.configure({ timeout: 240_000 });
test.skip(
  ({ page }) => ![360, 1440].includes(page.viewportSize()!.width),
  'A phone and a computer are enough',
);

test.beforeEach(async ({ context }) => {
  const [a, b] = [0, 0].map(() => Math.floor(Math.random() * 250));
  await context.setExtraHTTPHeaders({ 'x-forwarded-for': `10.44.${a}.${b}` });
});

for (let part = 0; part < PARTS; part++)
  test(`the console stays empty on every shop page (${part + 1} of ${PARTS})`, async ({ page, request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      ([, address]) => new URL(address!).pathname,
    );
    expect(listed.length).toBeGreaterThan(40);
    const problems = listenToConsole(page);
    for (const path of [...listed, ...UNLISTED].filter((_, index) => index % PARTS === part))
      await visit(page, path);
    expect(problems).toEqual([]);
  });

async function signInAsOwner(page: Page) {
  test.skip(!email || !password, 'Set ADMIN_EMAIL and ADMIN_PASSWORD to the seeded owner account.');
  await page.goto('/admin/login');
  await page.getByLabel('Email or mobile number').fill(email!);
  await page.getByLabel('Password').fill(password!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL((url) => url.pathname === '/admin');
}

for (let part = 0; part < 2; part++)
  test(`the console stays empty on every admin page (${part + 1} of 2)`, async ({ page }) => {
    await signInAsOwner(page);
    const problems = listenToConsole(page);
    for (const path of ADMIN.filter((_, index) => index % 2 === part)) await visit(page, `/admin${path}`);
    expect(problems).toEqual([]);
  });

/** A new database has no bookings and no quote requests, so this makes one of each. */
async function bookAndAsk(page: Page) {
  const mobile = `03${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
  await page.goto('/services/oil-change');
  await page.waitForLoadState('networkidle');
  const booking = page.getByRole('form', { name: 'Book an oil change' });
  await booking.getByLabel('Your name').fill('Console Tester');
  await booking.getByLabel('Mobile number').fill(mobile);
  await booking.getByLabel('Your car').fill('Suzuki Alto 2022');
  await pickSlot(booking);
  await booking.getByRole('button', { name: 'Book oil change' }).click();
  await page.waitForURL(/\/bookings\/BK-/);

  await page.goto('/services/turning');
  await page.waitForLoadState('networkidle');
  const quote = page.getByRole('form', { name: 'Request a quote' });
  await quote.getByLabel('Your name').fill('Console Tester');
  await quote.getByLabel('Mobile number').fill(mobile);
  await quote.getByLabel('What do you need?').fill('Two brass bushes, the old ones are worn.');
  await quote.getByRole('button', { name: 'Request a quote' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'We have your request' })).toBeVisible();
}

test('the console stays empty when staff open a record', async ({ page }) => {
  await bookAndAsk(page);
  await signInAsOwner(page);
  const problems = listenToConsole(page);
  for (const list of RECORDS) {
    // Bookings open on this week's calendar, and the new one may be later.
    await page.goto(`/admin/${list}${list === 'bookings' ? '?view=list' : ''}`);
    // The list arrives after the page's frame.
    await page
      .locator(`main a[href^="/admin/${list}/"]:not([href$="/new"]):not([href*="/settings"])`)
      .first()
      .waitFor();
    const links = await page
      .locator(`main a[href^="/admin/${list}/"]`)
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')!));
    const record = links.find((href) => /\/[a-z0-9]{20,32}$/.test(href));
    expect(record, `a record in ${list}`).toBeTruthy();
    await visit(page, record!);
  }
  expect(problems).toEqual([]);
});

test('the console stays empty in a customer account', async ({ page }) => {
  const problems = listenToConsole(page);
  const number = `03${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
  await page.goto('/sign-up?next=/account');
  await page.getByLabel('Full name').fill('Console Tester');
  await page.getByLabel('Mobile number').fill(number);
  await page.getByLabel(/^Password/).fill(`edge-${number}`);
  await main(page).getByRole('button', { name: 'Create account' }).click();
  await page.waitForURL((url) => url.pathname === '/account');
  for (const path of ACCOUNT) await visit(page, `/account${path}`);
  expect(problems).toEqual([]);
});
