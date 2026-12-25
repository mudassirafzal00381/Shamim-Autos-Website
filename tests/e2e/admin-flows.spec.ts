import { randomUUID } from 'node:crypto';
import { type Browser, expect, type Page, test } from '@playwright/test';

// What staff do all day, and what each role may not do. It changes products, bookings and staff accounts, so
// only run it against a test database.

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const random = (count: number) => Math.floor(Math.random() * count);
const digits = (length: number) => String(Math.floor(Math.random() * 10 ** length)).padStart(length, '0');
const visitor = () => ({ 'x-forwarded-for': `10.66.${random(250)}.${random(250)}` });
const main = (page: Page) => page.getByRole('main');
const only = (page: Page, ...widths: number[]) =>
  test.skip(!widths.includes(page.viewportSize()!.width), 'Same code at every width');

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: 120_000 });
test.skip(!email || !password, 'Set ADMIN_EMAIL and ADMIN_PASSWORD to the seeded owner account.');
test.beforeEach(async ({ context }) => context.setExtraHTTPHeaders(visitor()));

async function enter(page: Page, login: string, secret: string) {
  await page.getByLabel('Email or mobile number').fill(login);
  await page.getByLabel('Password').fill(secret);
  await page.getByRole('button', { name: 'Sign in' }).click();
}
async function signIn(page: Page, next = '/admin', login = email!, secret = password!) {
  await page.goto(`/admin/login?next=${encodeURIComponent(next)}`);
  await enter(page, login, secret);
  await page.waitForURL((url) => url.pathname === next);
}
/** Somebody else, on their own device. */
const another = async (browser: Browser, page: Page) =>
  (
    await browser.newContext({
      viewport: page.viewportSize()!,
      extraHTTPHeaders: visitor(),
      reducedMotion: 'reduce',
    })
  ).newPage();

test('staff cannot open what belongs to the owner', async ({ browser, page }) => {
  only(page, 360, 1440);
  const name = `Test Helper ${digits(5)}`;
  const login = `helper-${digits(9)}@example.test`;
  await signIn(page, '/admin/staff');
  await page.getByRole('button', { name: 'Add staff member' }).click();
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Email').fill(login);
  await page.locator('#new-staff-role').selectOption('STAFF');
  await page.locator('form').getByRole('button', { name: /^Add/ }).click();
  const secret = (await page.getByRole('status').locator('code').textContent())!;

  const staff = await another(browser, page);
  await signIn(staff, '/admin/orders', login, secret);
  for (const allowed of ['/admin', '/admin/orders', '/admin/bookings', '/admin/quotes'])
    expect((await staff.goto(allowed))!.status(), allowed).toBe(200);
  for (const closed of [
    '/admin/staff',
    '/admin/settings',
    '/admin/activity',
    '/admin/demo-data',
    '/admin/products',
    '/admin/products/new',
    '/admin/products/import',
    '/admin/inventory',
    '/admin/customers',
    '/admin/reports',
    '/admin/coupons',
    '/admin/shipping',
    '/admin/payment-settings',
    '/admin/content/home',
  ]) {
    await staff.goto(closed);
    await expect(staff.getByRole('heading', { level: 1 }), closed).toHaveText('404');
    expect(
      await staff
        .locator('form')
        .filter({ has: staff.locator('input[name]') })
        .count(),
      closed,
    ).toBe(0);
  }
  await staff.goto('/admin/orders');
  for (const link of ['Staff', 'Settings', 'Products', 'Reports'])
    await expect(staff.getByRole('link', { name: link, exact: true })).toHaveCount(0);
  for (const file of [
    '/admin/customers-file',
    '/admin/products-file?kind=export',
    '/admin/reports-file?report=sales',
  ])
    expect([401, 403, 404], file).toContain((await staff.request.get(file)).status());

  // Switched off by the owner: the next click ends at the sign-in page.
  page.on('dialog', (dialog) => void dialog.accept());
  await page
    .getByRole('listitem')
    .filter({ hasText: name })
    .getByRole('button', { name: 'Switch off' })
    .click();
  await expect(page.getByText(`${name} switched off.`)).toBeVisible();
  await staff.goto('/admin/orders');
  await expect(staff).toHaveURL(/\/admin\/login/);
  await staff.context().close();
});

test('a customer cannot reach the admin', async ({ page }) => {
  only(page, 1440);
  const secret = `test-${digits(10)}`;
  const login = `buyer-${digits(10)}@example.test`;
  await page.goto('/sign-up');
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Full name').fill('Test Buyer');
  await page.getByLabel('Mobile number').fill(`03${digits(9)}`);
  await page.getByLabel('Email (optional)').fill(login);
  await page.getByLabel('Password').fill(secret);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Test' })).toBeVisible({ timeout: 30_000 });

  // Signed in to the shop, and still a stranger here.
  for (const closed of ['/admin', '/admin/orders', '/admin/settings']) {
    await page.goto(closed);
    await expect(page).toHaveURL(/\/admin\/login/);
  }
  await enter(page, login, secret);
  await expect(page.getByRole('alert').first()).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('wrong passwords lock the account for a while', async ({ page }) => {
  only(page, 1440);
  const login = `nobody-${digits(9)}@example.test`;
  await page.goto('/admin/login');
  await page.waitForLoadState('networkidle');
  for (let i = 0; i < 6; i++) {
    await enter(page, login, `wrong-${i}-password`);
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled({ timeout: 15_000 });
    await expect(page.getByRole('alert').first()).not.toContainText(/too many/i);
  }
  await enter(page, login, 'wrong-again-password');
  await expect(page.getByRole('alert').filter({ hasText: /too many/i })).toBeVisible();
});

test('a product is copied, changed, put on sale and deleted', async ({ page }) => {
  only(page, 1440);
  await signIn(page, '/admin/products');
  await page.goto('/admin/products?q=rear+brake+shoe');
  await page
    .getByRole('button', { name: /^Duplicate Rear Brake Shoe Set/ })
    .first()
    .click();
  await page.waitForURL(/\/admin\/products\/(?!new)[\w-]{20,}$/);
  const name = `E2E Copy ${randomUUID().slice(0, 6)}`;
  await page.getByLabel('Product name').fill(name);
  await page.locator('#status').selectOption('ACTIVE');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('All changes saved')).toBeVisible();
  const shop = await page.getByRole('link', { name: 'View in shop' }).getAttribute('href');
  expect((await page.goto(shop!))!.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();

  await page.goto(`/admin/products?q=${encodeURIComponent(name)}`);
  await page.getByRole('checkbox', { name: `Select ${name}` }).check();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('1 product deleted.')).toBeVisible();
  // Gone from the shop at once, and still there to restore.
  expect((await page.request.get(shop!)).status()).toBe(404);
  await page.goto(`/admin/products?status=DELETED&q=${encodeURIComponent(name)}`);
  await expect(page.getByRole('checkbox', { name: `Select ${name}` })).toBeVisible();
});

test('a spreadsheet adds products as drafts and says which rows are wrong', async ({ page }) => {
  only(page, 1440);
  const id = randomUUID().slice(0, 6).toUpperCase();
  const csv = [
    'SKU,Product name,Category,Price (Rs),Sale price (Rs),Stock,Status,Fits cars',
    `IMP-${id}-1,Import Filter ${id},spare-parts/filters,"1,250",990,8,active,Toyota Corolla 2014-2020`,
    `IMP-${id}-2,Import Without Price ${id},spare-parts/filters,,,3,active,`,
  ].join('\n');
  await signIn(page, '/admin/products/import');
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: 'products.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByRole('button', { name: /Check|Preview/ }).click();
  // The rows with problems come first, with the reason.
  await expect(page.getByRole('cell', { name: /^Price must be/ })).toBeVisible();
  await page.getByRole('button', { name: 'All rows' }).click();
  await expect(page.getByRole('cell', { name: `Import Filter ${id}` })).toBeVisible();
  await page.getByRole('button', { name: 'Import 1 row' }).click();
  await expect(page.getByRole('heading', { name: 'Import finished' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('listitem').filter({ hasText: 'Products added' })).toContainText('1');

  // Marked active in the file, but a product without a picture waits as a draft and stays out of the shop.
  await page.goto(`/admin/products?q=IMP-${id}-1`);
  const row = page.getByRole('row').filter({ hasText: `Import Filter ${id}` });
  await expect(row).toContainText('Draft');
  await expect(row).toContainText('990');
  await page.goto(`/search?q=IMP-${id}-1`);
  await expect(page.getByRole('heading', { name: 'Nothing matches these filters' })).toBeVisible();
});

test('staff take a booking at the counter and see it through', async ({ page }) => {
  only(page, 360, 1440);
  const customer = `Walk In ${digits(6)}`;
  await signIn(page, '/admin/bookings/new');
  await page.getByRole('checkbox', { name: /^Fit it in at another time/ }).click();
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel('Date and time').fill(`${tomorrow}T11:${String(random(60)).padStart(2, '0')}`);
  await page.getByLabel('Full name').fill(customer);
  await page.getByLabel('Mobile number').fill(`03${digits(9)}`);
  await page.getByLabel('Staff note (optional)').fill('Pays in cash');
  await page.locator('main form button[type="submit"]').last().click();
  await page.waitForURL(/\/admin\/bookings\/(?!new)[\w-]{20,}/);
  await expect(main(page)).toContainText(customer);

  await page.getByRole('button', { name: 'Start work' }).click();
  await page.getByRole('button', { name: 'Mark completed' }).click();
  await expect(main(page)).toContainText('Its status cannot change any more');
  await page.goto(`/admin/bookings?view=list&range=all&q=${encodeURIComponent(customer)}`);
  await expect(main(page)).toContainText(customer);
  await expect(main(page)).toContainText('Completed');
});

test('a customer keeps cars in the garage', async ({ page }) => {
  only(page, 360, 1440);
  await page.goto('/sign-up?next=%2Faccount%2Fgarage');
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Full name').fill('Test Driver');
  await page.getByLabel('Mobile number').fill(`03${digits(9)}`);
  await page.getByLabel('Password').fill(`test-${digits(10)}`);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'My garage' })).toBeVisible({ timeout: 30_000 });

  const form = main(page).getByRole('form', { name: 'Find parts for your car' });
  const add = async (make: string, model: string, year: string) => {
    await form.getByLabel('Make').selectOption(make);
    await form.getByLabel('Model').selectOption(model);
    await form.getByLabel('Year').selectOption(year);
    await form.getByRole('button', { name: 'Add to my garage' }).click();
    await expect(
      main(page)
        .getByRole('listitem')
        .filter({ hasText: `${make} ${model}` }),
    ).toBeVisible();
  };
  await add('Toyota', 'Corolla', '2018');
  await add('Suzuki', 'Mehran', '2012');
  await page.getByRole('button', { name: /^Make Suzuki Mehran.* the default car$/ }).click();
  await expect(main(page).getByRole('listitem').filter({ hasText: 'Suzuki Mehran' })).toContainText(
    'Default',
  );
  await page.getByRole('button', { name: /^Remove Toyota Corolla/ }).click();
  await expect(main(page).getByRole('button', { name: /^Remove / })).toHaveCount(1);

  // The default car is the one the shop filters by.
  await main(page).getByRole('link', { name: 'Shop parts' }).click();
  await expect(page).toHaveURL(/make=suzuki.*model=mehran/i);
});

test('files that are not pictures are refused', async ({ page }) => {
  only(page, 1440);
  await signIn(page);
  const send = (name: string, mimeType: string, body: Buffer | string) =>
    page.request.post('/admin/upload', {
      headers: { origin: new URL(page.url()).origin },
      multipart: {
        folder: 'products',
        width: '10',
        height: '10',
        about: 'test',
        file: { name, mimeType, buffer: Buffer.from(body) },
      },
    });
  // A name and a type are only claims: what counts is inside.
  expect((await send('photo.png', 'image/png', '<script>alert(1)</script>')).ok()).toBe(false);
  expect((await send('photo.jpg', 'image/jpeg', '%PDF-1.7')).ok()).toBe(false);
  expect((await send('drawing.svg', 'image/svg+xml', '<svg xmlns="http://www.w3.org/2000/svg"/>')).ok()).toBe(
    false,
  );
  expect((await send('big.png', 'image/png', Buffer.alloc(5 * 1024 * 1024 + 1))).ok()).toBe(false);
});

test('every answer carries the security headers, and the browser blocks nothing we need', async ({
  page,
}) => {
  only(page, 360, 1440);
  test.setTimeout(240_000);
  const blocked: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy|Refused to/i.test(message.text()))
      blocked.push(`${page.url()}: ${message.text()}`);
  });
  const visit = async (path: string) => {
    const answer = (await page.goto(path))!;
    const headers = answer.headers();
    expect(headers['content-security-policy'], path).toContain("frame-ancestors 'none'");
    expect(headers['x-frame-options'], path).toBe('DENY');
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['referrer-policy'], path).toBeTruthy();
    expect(headers['permissions-policy'], path).toBeTruthy();
    expect(headers['x-powered-by'], path).toBeUndefined();
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 800) {
        window.scrollTo(0, y);
        await new Promise((done) => setTimeout(done, 60));
      }
    });
    await page.waitForLoadState('networkidle');
    return headers['content-security-policy']!;
  };
  for (const path of [
    '/',
    '/shop',
    '/product/rear-brake-shoe-set',
    '/checkout',
    '/services/oil-change',
    '/services/turning',
    '/gallery',
    '/contact',
    '/blog',
    '/track',
  ])
    expect(await visit(path), path).not.toContain('nonce-');

  await signIn(page);
  for (const path of [
    '/admin',
    '/admin/reports',
    '/admin/products/new',
    '/admin/products/import',
    '/admin/content/home',
    '/admin/content/blog/new',
    '/admin/bookings',
    '/admin/payment-settings',
  ]) {
    const policy = await visit(path);
    expect(policy, path).toContain('nonce-');
    expect(/script-src[^;]*/.exec(policy)![0], path).not.toContain('unsafe');
  }
  // The text editor starts, so its scripts and styles are allowed.
  await page.goto('/admin/products/new');
  await expect(page.locator('.ProseMirror').first()).toBeVisible();
  expect(blocked).toEqual([]);
});
