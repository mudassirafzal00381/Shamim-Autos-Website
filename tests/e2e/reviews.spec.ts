import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { listenToConsole } from './console';

// Places a real order, delivers it and reviews it, so only run it against a test database.

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const main = (page: Page) => page.locator('#content');
const random = (count: number) => Math.floor(Math.random() * count);
const PART = 'Rear Brake Shoe Set';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: 180_000 });
test.skip(!email || !password, 'Set ADMIN_EMAIL and ADMIN_PASSWORD to the seeded owner account.');
test.skip(({ page }) => ![360, 1440].includes(page.viewportSize()!.width), 'Same journey at every width');

test('a guest reviews a delivered part, staff approve it, and it shows in the shop', async ({
  browser,
  page,
}) => {
  await page.context().setExtraHTTPHeaders({ 'x-forwarded-for': `10.89.${random(250)}.${random(250)}` });
  const problems = listenToConsole(page);
  await page.goto('/product/rear-brake-shoe-set');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(page.getByRole('dialog', { name: /Your cart/ })).toContainText(PART);
  await page.goto('/checkout');
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Full name').fill('Bilal Khan');
  await page
    .getByLabel('Mobile number', { exact: true })
    .fill(`03${String(random(10 ** 9)).padStart(9, '0')}`);
  await main(page).getByText('Store pickup', { exact: true }).click();
  await main(page).getByText('Cash on Delivery', { exact: true }).click();
  await page.getByRole('checkbox', { name: /I agree/ }).click();
  await page.getByRole('button', { name: /Place order/ }).click();
  await page.waitForURL(/\/thanks/);
  const { pathname, search } = new URL(page.url());
  const orderPage = pathname.replace('/thanks', '') + search;
  const number = /SA-\d{4}-\d{6}/.exec(pathname)![0];
  await page.goto(orderPage);
  await expect(page.getByRole('heading', { name: number })).toBeVisible();
  // Nothing to review before the part has arrived.
  await expect(page.getByRole('heading', { name: 'How are your parts?' })).toHaveCount(0);

  const staff = await (await browser.newContext({ viewport: page.viewportSize()! })).newPage();
  await staff.goto(`/admin/login?next=${encodeURIComponent(`/admin/orders?q=${number}`)}`);
  await staff.getByLabel('Email or mobile number').fill(email!);
  await staff.getByLabel('Password').fill(password!);
  await staff.getByRole('button', { name: 'Sign in' }).click();
  await staff.getByRole('link', { name: number }).first().click();
  for (const step of ['Confirm order', 'Mark as packed', 'Ready for pickup', 'Mark as delivered'])
    await staff.getByRole('button', { name: step }).click();
  await expect(staff.getByRole('link', { name: 'Send on WhatsApp' })).toHaveAttribute('href', /%23review/);

  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('heading', { name: 'How are your parts?' })).toBeVisible();
  await page.getByRole('button', { name: `Write a review of ${PART}` }).click();
  const form = page.getByRole('form', { name: `Review ${PART}` });
  await form.getByRole('button', { name: 'Send review' }).click();
  await expect(form.getByText('Choose 1 to 5 stars.')).toBeVisible();
  await expect(form.getByRole('radio').first()).toBeFocused();
  await form.getByText('4 stars, Good').click({ force: true });
  const words = `Fits my Cultus 2018, no noise. ${number}`;
  await form.getByLabel('Your review').fill(words);
  await form.locator('input[type=file]').setInputFiles({
    name: 'brakes.png',
    mimeType: 'image/png',
    buffer: readFileSync('public/brand/logo-email.png'),
  });
  await expect(form.getByRole('img', { name: 'Photo 1' })).toBeVisible();
  // Two handfuls dropped one after the other: the second must not slip past the limit of three.
  await form.locator('input[type=file]').evaluate(async (element) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 3000, height: 2000 });
    const paint = canvas.getContext('2d')!;
    for (let x = 0; x < 3000; x += 20)
      for (let y = 0; y < 2000; y += 20) {
        paint.fillStyle = `hsl(${(x * y) % 360} 80% 50%)`;
        paint.fillRect(x, y, 20, 20);
      }
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((made) => resolve(made!), 'image/jpeg', 1),
    );
    const drop = () => {
      const dataTransfer = new DataTransfer();
      for (let n = 0; n < 3; n++)
        dataTransfer.items.add(new File([blob], `${n}.jpg`, { type: 'image/jpeg' }));
      element.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
    };
    drop();
    await new Promise((resolve) => setTimeout(resolve, 60));
    drop();
  });
  await expect(form.getByText('You can add up to 3 photos.')).toBeVisible();
  await expect(form.getByRole('img', { name: /^Photo / })).toHaveCount(3, { timeout: 30_000 });
  const { violations } = await new AxeBuilder({ page }).include('#review').analyze();
  expect(violations.map((violation) => violation.id)).toEqual([]);
  // Twice on purpose: a double tap must not make two reviews.
  await form.getByRole('button', { name: 'Send review' }).dblclick();
  await expect(page.getByText('We read every review before it goes on the shop.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: `Write a review of ${PART}` })).toHaveCount(0);

  await page.goto('/product/rear-brake-shoe-set');
  await expect(page.getByText(words)).toHaveCount(0);

  await staff.goto(`/admin/reviews?q=${number}`);
  const card = staff.getByRole('article').filter({ hasText: words });
  await expect(card).toHaveCount(1);
  await expect(card.getByRole('list', { name: 'Customer photos' })).toBeVisible();
  await card.getByRole('button', { name: 'Approve' }).click();
  await expect(staff.getByText('Shown on the shop.')).toBeVisible();

  await page.goto('/product/rear-brake-shoe-set');
  const shown = page.locator('#reviews li').filter({ hasText: words });
  await expect(shown).toContainText('Bilal K.');
  await expect(shown).toContainText('Verified buyer');
  await page.goto(orderPage);
  await expect(main(page)).toContainText('Your review is on the shop.');

  // Other tests count on the sample reviews only.
  await staff.goto(`/admin/reviews?status=APPROVED&q=${number}`);
  await staff.getByRole('button', { name: 'Hide' }).click();
  await expect(staff.getByText('Hidden from the shop.')).toBeVisible();
  await staff.context().close();
  expect(problems).toEqual([]);
});
