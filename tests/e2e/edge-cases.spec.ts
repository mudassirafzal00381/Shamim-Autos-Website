import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { expect, type Page, test } from '@playwright/test';
import sharp from 'sharp';
import { PrismaClient } from '../../src/generated/prisma/client';
import { listenToConsole } from './console';

// What goes wrong for real customers: things sell out and codes end while they fill in the form.
// The tests change the database half-way, on records of their own, so only run them against a test database
// (global-setup.ts refuses any other).

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const mark = `edge-${randomUUID().slice(0, 8)}`;
const random = (count: number) => Math.floor(Math.random() * count);
const newMobile = () => `03${String(random(10 ** 9)).padStart(9, '0')}`;
const main = (page: Page) => page.locator('#content');

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: 90_000 });
test.skip(({ page }) => ![360, 1440].includes(page.viewportSize()!.width), 'Same code at every width');
let problems: string[] = [];
test.beforeEach(async ({ context, page }) => {
  problems = listenToConsole(page);
  await context.setExtraHTTPHeaders({ 'x-forwarded-for': `10.55.${random(250)}.${random(250)}` });
});

// Whatever goes wrong for the customer, the page itself must not.
test.afterEach(() => expect(problems).toEqual([]));

test.afterAll(async () => {
  const orders = { order: { contactName: { startsWith: mark } } };
  await db.stockMovement.deleteMany({ where: { variant: { product: { name: { startsWith: mark } } } } });
  await db.payment.deleteMany({ where: orders });
  await db.order.deleteMany({ where: { contactName: { startsWith: mark } } });
  await db.product.deleteMany({ where: { name: { startsWith: mark } } });
  await db.coupon.deleteMany({ where: { code: { startsWith: mark.toUpperCase() } } });
  await db.$disconnect();
});

/** A product of this test alone, with one option. */
async function product(stock: number) {
  const category = await db.category.findFirstOrThrow({ where: { path: 'spare-parts' } });
  const id = randomUUID().slice(0, 8);
  const { name, variants } = await db.product.create({
    data: {
      name: `${mark} part ${id}`,
      slug: `${mark}-${id}`,
      status: 'ACTIVE',
      categoryId: category.id,
      variants: { create: { sku: `${mark}-${id}`, regularPaisa: 100_000, pricePaisa: 100_000, stock } },
    },
    include: { variants: true },
  });
  return { name, id: variants[0]!.id };
}

async function checkoutWith(page: Page, lines: { variantId: string; quantity: number }[], coupon = '') {
  await page.addInitScript(
    (state) => {
      if (sessionStorage.getItem('edge-cart')) return;
      sessionStorage.setItem('edge-cart', '1');
      localStorage.setItem('sa-cart', JSON.stringify({ state, version: 0 }));
    },
    { lines, coupon },
  );
  await page.goto('/checkout');
  await expect(page.getByLabel('Full name')).toBeVisible();
}

async function fillIn(page: Page, { phone = newMobile(), payment = 'Cash on Delivery' } = {}) {
  await page.getByLabel('Full name').fill(`${mark} buyer`);
  await page.getByLabel('Mobile number', { exact: true }).fill(phone);
  await page.locator('#checkout-city').click();
  await page.getByPlaceholder('Type your city').fill('Lahore');
  await page
    .getByRole('option', { name: /^Lahore/ })
    .first()
    .click();
  await page.getByLabel('Full address').fill('House 12, Street 4, Gulberg III');
  await main(page).getByText(payment, { exact: true }).click();
  await page.getByRole('checkbox', { name: /I agree/ }).click();
  return phone;
}

const place = (page: Page) => page.getByRole('button', { name: /Place order/ });
const thanked = async (page: Page) => {
  await page.waitForURL(/\/order\/SA-\d{4}-\d{6}\/thanks/);
  await expect(page.getByRole('heading', { name: /Thank you/ })).toBeVisible();
};

test('checkout with an empty cart leads back to the shop', async ({ page }) => {
  await page.goto('/checkout');
  await expect(main(page)).toContainText('Your cart is empty');
  await expect(place(page)).toHaveCount(0);
  await expect(
    main(page)
      .getByRole('link', { name: /shop|parts|browse/i })
      .first(),
  ).toBeVisible();
});

test('an item that sells out during checkout is shown, taken out, and the rest is ordered', async ({
  page,
}) => {
  const [gone, stays] = [await product(1), await product(5)];
  await checkoutWith(page, [
    { variantId: gone.id, quantity: 1 },
    { variantId: stays.id, quantity: 2 },
  ]);
  const phone = await fillIn(page);
  await db.productVariant.update({ where: { id: gone.id }, data: { stock: 0 } });
  await place(page).click();
  await expect(main(page).getByText(/Some items changed while you were shopping/)).toBeVisible();
  await expect(main(page).getByText(/Some items have sold out/)).toBeVisible();
  await page.getByRole('button', { name: 'Update my cart' }).click();
  await expect(main(page).getByText(/Some items have sold out/)).toHaveCount(0);
  // The old refusal no longer applies.
  await expect(main(page).getByText(/Some items changed while you were shopping/)).toHaveCount(0);
  await place(page).click();
  await thanked(page);
  const orders = await db.order.findMany({ where: { contactPhone: phone }, include: { items: true } });
  expect(orders).toHaveLength(1);
  expect(orders[0]!.items.map((item) => [item.variantId, item.quantity])).toEqual([[stays.id, 2]]);
});

test('when everything sells out, the cart can be emptied', async ({ page }) => {
  const only = await product(1);
  await checkoutWith(page, [{ variantId: only.id, quantity: 1 }]);
  await fillIn(page);
  await db.product.update({ where: { slug: only.name.replace(' part ', '-') }, data: { status: 'DRAFT' } });
  await place(page).click();
  await page.getByRole('button', { name: 'Update my cart' }).click();
  await expect(main(page)).toContainText('Your cart is empty');
});

test('wrong mobile numbers are refused, and every usual way to write one works', async ({ page }) => {
  const { id } = await product(5);
  await checkoutWith(page, [{ variantId: id, quantity: 1 }]);
  const field = page.getByLabel('Mobile number', { exact: true });
  const wrong = main(page).getByText(/Enter an 11-digit mobile number/);
  for (const number of ['0333', '0333602185', '033360218570', '042 35761234', '0333602185a']) {
    await field.fill(number);
    await field.blur();
    await expect(wrong, number).toBeVisible();
  }
  const phone = await fillIn(page, { phone: '+92 0321 4445566' });
  expect(phone).toContain('0321');
  await expect(wrong).toHaveCount(0);
  await place(page).click();
  await thanked(page);
  expect(await db.order.count({ where: { contactPhone: '03214445566', contactName: `${mark} buyer` } })).toBe(
    1,
  );
});

test('pressing Place order again and again makes one order', async ({ page }) => {
  // The last one in stock, so a second order could not hide.
  const { id } = await product(1);
  await checkoutWith(page, [{ variantId: id, quantity: 1 }]);
  const phone = await fillIn(page);
  await place(page).click({ clickCount: 4, delay: 20 });
  await thanked(page);
  expect(await db.order.count({ where: { contactPhone: phone } })).toBe(1);
  expect((await db.productVariant.findUniqueOrThrow({ where: { id } })).stock).toBe(0);
});

test('a code that ends during checkout can be removed, and the order goes through', async ({ page }) => {
  const { id } = await product(5);
  const code = `${mark}-${random(1e6)}`.toUpperCase();
  await db.coupon.create({ data: { code, type: 'PERCENT', value: 10 } });
  await checkoutWith(page, [{ variantId: id, quantity: 1 }], code);
  const phone = await fillIn(page);
  await db.coupon.update({ where: { code }, data: { endsAt: new Date(Date.now() - 1000) } });
  await place(page).click();
  await expect(main(page).getByText(/To order without the code/)).toBeVisible();
  if (page.viewportSize()!.width < 1024) await page.getByRole('button', { name: 'Remove the code' }).click();
  else await page.getByLabel('Discount code').fill('');
  await expect(main(page).getByText(/This code has expired/)).toHaveCount(0);
  await place(page).click();
  await thanked(page);
  expect(await db.order.findFirstOrThrow({ where: { contactPhone: phone } })).toMatchObject({
    discountPaisa: 0,
    couponCode: null,
  });
});

test('an expired code is refused in the cart', async ({ page }) => {
  const { id } = await product(5);
  const code = `${mark}-${random(1e6)}`.toUpperCase();
  await db.coupon.create({
    data: { code, type: 'PERCENT', value: 10, endsAt: new Date(Date.now() - 86_400_000) },
  });
  await page.addInitScript(
    (variantId) =>
      localStorage.setItem(
        'sa-cart',
        JSON.stringify({ state: { lines: [{ variantId, quantity: 1 }], coupon: '' }, version: 0 }),
      ),
    id,
  );
  await page.goto('/cart');
  await page.getByLabel('Discount code').fill(code.toLowerCase());
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(main(page).getByText('This code has expired.')).toBeVisible();
});

/** A photo as large as a new phone makes: 48 megapixels, well over the 4 MB the server takes. */
const hugePhoto = async () => {
  const [width, height] = [8000, 6000];
  const noise = Buffer.from(Uint8Array.from({ length: (width / 8) * (height / 8) * 3 }, () => random(256)));
  const buffer = await sharp(noise, { raw: { width: width / 8, height: height / 8, channels: 3 } })
    .resize(width, height)
    .jpeg({ quality: 92 })
    .toBuffer();
  expect(buffer.length).toBeGreaterThan(8 * 1024 * 1024);
  // From a file: the test tool passes no more than 50 MB directly.
  const file = test.info().outputPath('huge.jpg');
  await writeFile(file, buffer);
  return { file, buffer };
};

test('a huge payment screenshot is made smaller and arrives; other files are refused at once', async ({
  page,
}) => {
  const { id } = await product(5);
  await checkoutWith(page, [{ variantId: id, quantity: 1 }]);
  const phone = await fillIn(page, { payment: 'JazzCash' });
  const picker = page.getByLabel('Payment screenshot or receipt');
  await picker.setInputFiles({
    name: 'list.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4'),
  });
  await expect(main(page).getByText('Use a JPG, PNG or WebP picture.')).toBeVisible();
  await picker.setInputFiles({
    name: 'fake.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from('not a picture'),
  });
  await expect(main(page).getByText(/could not be opened/)).toBeVisible();
  await expect(main(page).getByText('Choose a file', { exact: true })).toBeVisible();

  await picker.setInputFiles((await hugePhoto()).file);
  await expect(main(page).getByText('huge.jpg')).toBeVisible();
  await expect(main(page).getByText(/could not be opened/)).toHaveCount(0);
  await place(page).click();
  await thanked(page);
  expect(page.url()).not.toContain('upload=failed');
  expect(await db.order.findFirstOrThrow({ where: { contactPhone: phone } })).toMatchObject({
    paymentStatus: 'PROOF_SUBMITTED',
  });
});

test('strangers cannot send pictures to the admin', async ({ request, baseURL }) => {
  const answer = await request.post('/admin/upload', {
    headers: { origin: baseURL! },
    multipart: {
      folder: 'products',
      width: '1',
      height: '1',
      file: { name: 'huge.jpg', mimeType: 'image/jpeg', buffer: (await hugePhoto()).buffer },
    },
  });
  expect(answer.status()).toBe(401);
});
