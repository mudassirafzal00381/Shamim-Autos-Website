import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const isDesktop = (page: Page) => page.viewportSize()!.width >= 1024;
const PAGES = [
  '/',
  '/design-system',
  '/shop/decoration/lighting',
  '/product/rear-brake-shoe-set',
  '/search?q=brake',
  '/compare',
  '/no-such-page',
];

// Skips entry animations so checks see the finished page.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const path of PAGES) {
  for (const theme of ['dark', 'light']) {
    test(`${path} in ${theme}: accessible, no sideways scroll, no console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      page.on('pageerror', (error) => errors.push(error.message));
      await page.addInitScript((value) => localStorage.setItem('sa-theme', value), theme);
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'])
        .analyze();
      const summary = violations.map(
        ({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(' | ')}`,
      );
      expect(summary).toEqual([]);
      expect(errors.filter((text) => !text.includes('404'))).toEqual([]);
    });
  }
}

test('every internal link leads to a real page', async ({ page, request }) => {
  test.skip(page.viewportSize()!.width !== 1440, 'Links are the same at every width');
  await page.goto('/');
  await page.getByRole('button', { name: 'Shop' }).click();
  const links = await page
    .locator('a[href^="/"]')
    .evaluateAll((nodes) => [...new Set(nodes.map((node) => node.getAttribute('href')!))]);
  expect(links.length).toBeGreaterThan(30);
  // Products that another test is just taking away again.
  for (const link of links.filter((href) => !href.startsWith('/product/edge-')))
    expect((await request.get(link)).status(), link).toBe(200);
});

test('unknown addresses return a real 404', async ({ request }) => {
  expect((await request.get('/no-such-page')).status()).toBe(404);
  expect((await request.get('/shop/spare-parts/not-a-category')).status()).toBe(404);
  // Signs the database cannot compare.
  for (const place of ['product', 'blog', 'blog/category', 'lookbook', 'policies', 'shop', 'og/product'])
    expect((await request.get(`/${place}/%00`)).status(), place).toBe(404);
});

test('the closed workshop pages lead to what the shop sells', async ({ request }) => {
  for (const [old, target] of [
    ['/services', '/shop'],
    ['/services/oil-change', '/shop/spare-parts/oils-and-lubricants'],
    ['/services/turning', '/shop/spare-parts/turned-and-machined-parts'],
    ['/services/decoration', '/shop/decoration'],
  ] as const) {
    const answer = await request.get(old, { maxRedirects: 0 });
    expect(answer.status(), old).toBe(308);
    expect(answer.headers().location, old).toBe(target);
    expect((await request.get(target)).status(), target).toBe(200);
  }
  for (const gone of ['/bookings/BK-2026-000001', '/account/bookings', '/admin/bookings', '/api/slots'])
    expect((await request.get(gone)).status(), gone).toBe(404);
});

test('a menu leads to a category', async ({ page }) => {
  await page.goto('/');
  if (isDesktop(page)) {
    await page.getByRole('button', { name: 'Shop' }).click();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Brake System' }).click();
  } else {
    await page.getByRole('button', { name: 'Open menu' }).click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await menu.getByRole('button', { name: 'Spare Parts' }).click();
    await menu.getByRole('link', { name: 'Brake System' }).click();
    await expect(menu).toBeHidden();
  }
  await expect(page).toHaveURL('/shop/spare-parts/brake-system');
  await expect(page.getByRole('heading', { level: 1, name: 'Brake System' })).toBeVisible();
});

test('the shop menu has room for its columns', async ({ page }) => {
  test.skip(!isDesktop(page), 'Desktop menu only');
  await page.goto('/');
  await page.getByRole('button', { name: 'Shop' }).click();
  const columns = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('list')
    .filter({ hasText: 'Brake System' });
  const box = await columns.last().boundingBox();
  expect(box!.width).toBeGreaterThan(450);
});

test('mobile menu entries share one size', async ({ page }) => {
  test.skip(isDesktop(page), 'Mobile menu only');
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const size = (role: 'button' | 'link', name: string) =>
    page
      .getByRole('dialog')
      .getByRole(role, { name })
      .evaluate((node) => getComputedStyle(node).fontSize);
  expect(await size('button', 'Spare Parts')).toBe(await size('link', 'Lookbook'));
});

test('green text turns dark green in the light theme', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sa-theme', 'light'));
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'See the whole shop' })).toHaveCSS('color', 'rgb(44, 119, 10)');
});

test('the chosen car is remembered', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Add your car' }).click();
  const dialog = page.getByRole('dialog', { name: 'Your car' });
  await dialog.getByLabel('Make').selectOption('Toyota');
  await dialog.getByLabel('Model').selectOption('Corolla');
  await dialog.getByLabel('Year').selectOption('2018');
  await dialog.getByRole('button', { name: 'Save my car' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Your car: Toyota Corolla 2018' })).toBeVisible();
});

test('the top bar stays hidden once dismissed', async ({ page }) => {
  await page.goto('/');
  const bar = page.getByRole('button', { name: 'Hide this message' });
  await bar.click();
  await expect(bar).toBeHidden();
  await page.reload();
  await expect(bar).toBeHidden();
});

test('the bottom bar marks the current page', async ({ page }) => {
  await page.goto('/shop/decoration');
  const bar = page.getByRole('navigation', { name: 'Quick links' });
  if (isDesktop(page)) return expect(bar).toBeHidden();
  await expect(bar.getByRole('link', { name: 'Shop' })).toHaveAttribute('aria-current', 'page');
  await bar.getByRole('link', { name: 'Cart' }).click();
  await expect(bar.getByRole('link', { name: 'Cart' })).toHaveAttribute('aria-current', 'page');
});

test('the newsletter form explains a bad email', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email address').fill('ali@');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByText('Enter a full email')).toBeVisible();
});

test('the bottom bar opens the search with the box ready to type in', async ({ page }) => {
  await page.goto('/faq');
  if (isDesktop(page)) return;
  await page.waitForLoadState('networkidle');
  await page.getByRole('navigation', { name: 'Quick links' }).getByRole('link', { name: 'Search' }).click();
  await expect(page.getByRole('combobox', { name: 'Search the shop' })).toBeFocused();
  await expect(page).toHaveURL(/\/faq/);
});

test('the WhatsApp button never covers the first screen of a phone', async ({ page }) => {
  await page.goto('/shop');
  const button = page.getByRole('link', { name: 'Chat with us on WhatsApp' });
  if (isDesktop(page)) return expect(button).toBeVisible();
  await expect(button).toBeHidden();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
  await page.waitForTimeout(200);
  await expect(button).toBeHidden();
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
  await expect(button).toBeVisible();
});
