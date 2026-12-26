import { readFileSync } from 'node:fs';
import { expect as baseExpect, type Page, test } from '@playwright/test';

// Needs the seeded demo catalogue (pnpm db:seed) in the database the server uses.
// These pages query the database. With three test browsers and the server on one laptop a
// page can take several seconds (one request alone takes 0.1 to 0.3 s), so they get more time.
test.slow();
const expect = baseExpect.configure({ timeout: 20_000 });

const isDesktop = (page: Page) => page.viewportSize()!.width >= 1024;

/** Opens a page and waits until its scripts are running, so clicks and keys reach React. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

/** Opens the filters: the sidebar on desktop, the bottom sheet on smaller screens. */
async function filters(page: Page) {
  if (isDesktop(page)) return page.getByRole('complementary', { name: 'Filters' });
  await page.getByRole('button', { name: /^Filters/ }).click();
  return page.getByRole('dialog', { name: 'Filters' });
}

test('choose a car, filter, open a product and see that it fits', async ({ page }) => {
  await open(page, '/');
  const hero = page.getByRole('form', { name: 'Find parts for your car' }).first();
  await hero.getByLabel('Make').selectOption('Suzuki');
  await hero.getByLabel('Model').selectOption('Cultus');
  await hero.getByLabel('Year').selectOption('2018');
  await hero.getByRole('button', { name: 'Find my parts' }).click();

  await expect(page).toHaveURL(/\/shop\?make=suzuki&model=cultus&year=2018/);
  await expect(page.getByText('Showing parts that fit your')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Your car: Suzuki Cultus 2018. Change or clear' }),
  ).toBeVisible();

  const panel = await filters(page);
  await panel.getByRole('link', { name: 'Brake System' }).click();
  await expect(page).toHaveURL(/\/shop\/spare-parts\/brake-system\?make=suzuki/);
  await expect(page.getByRole('heading', { name: 'Brake System', level: 1 })).toBeVisible();

  const card = page.getByRole('article').filter({ hasText: 'Rear Brake Shoe Set' });
  await expect(card.getByText('Fits your car')).toBeVisible();
  await card.getByRole('link', { name: 'Rear Brake Shoe Set' }).click();

  await expect(page.getByRole('heading', { name: 'Rear Brake Shoe Set', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fits your Suzuki Cultus 2018' })).toBeVisible();
});

test('filters live in the address and can be removed as chips', async ({ page }) => {
  await open(page, '/shop/spare-parts?stock=1&sale=1');
  const chips = page.getByRole('list', { name: 'Active filters' });
  await expect(chips.getByRole('link')).toHaveCount(2);
  await chips.getByRole('link', { name: 'Remove filter: On sale' }).click();
  await expect(page).toHaveURL(/\/shop\/spare-parts\?stock=1$/);
  await expect(chips.getByRole('link')).toHaveCount(1);
});

test('an empty result offers WhatsApp with the search filled in', async ({ page }) => {
  await page.goto('/search?q=zzqqxx');
  const link = page.getByRole('link', { name: 'Ask on WhatsApp' });
  await expect(link).toBeVisible();
  expect(decodeURIComponent((await link.getAttribute('href'))!)).toContain('zzqqxx');
});

test('search forgives typos and finds part numbers', async ({ page }) => {
  await page.goto('/search?q=brke+pads');
  await expect(page.getByRole('article').filter({ hasText: 'Front Brake Pads' }).first()).toBeVisible();
  await page.goto('/search?q=DEMO-PN-0014');
  await expect(page.getByText(/Showing 1 of 1 product$/)).toBeVisible();
});

test('the search box opens with Ctrl+K and shows results as you type', async ({ page }) => {
  test.skip(!isDesktop(page), 'Keyboard shortcut is for desktop');
  await open(page, '/shop');
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox', { name: 'Search the shop' });
  await box.fill('headlite');
  await expect(page.getByRole('option', { name: /LED Headlight Bulb/ }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
});

test('wishlist and compare remember products', async ({ page }) => {
  await open(page, '/shop/decoration/lighting');
  const card = page.getByRole('article').first();
  const name = (await card.getByRole('heading').textContent())!;
  await card.getByRole('button', { name: `Save ${name} to wishlist` }).click();
  // Phone cards keep only the heart on the picture; there, Compare is on the product's own page.
  const compare = card.getByRole('button', { name: `Compare ${name}` });
  await card.hover();
  if (await compare.isVisible()) await compare.click();
  else {
    await card.getByRole('heading').getByRole('link').click();
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
  }

  await page.goto('/wishlist');
  await expect(page.getByRole('article').filter({ hasText: name })).toBeVisible();
  await page.goto('/compare');
  await expect(page.getByRole('columnheader', { name: new RegExp(name) })).toBeVisible();
});

test('a product can be added to the cart', async ({ page }) => {
  await open(page, '/product/rear-brake-shoe-set');
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Your cart (1)' })).toContainText('Rear Brake Shoe Set');
});

test('sorting changes the order and the address', async ({ page }) => {
  await open(page, '/shop/spare-parts');
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('price-asc');
  await expect(page).toHaveURL(/sort=price-asc/);
  await expect(page.getByRole('combobox', { name: 'Sort by' })).toHaveValue('price-asc');
});

test('product pictures open full screen', async ({ page }) => {
  await open(page, '/product/rear-brake-shoe-set');
  await page.getByRole('button', { name: 'View pictures full screen' }).click();
  const viewer = page.getByRole('dialog', { name: 'Rear Brake Shoe Set' });
  await expect(viewer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
});

test('unknown products and categories are real 404s', async ({ request }) => {
  expect((await request.get('/product/no-such-product')).status()).toBe(404);
  expect((await request.get('/shop/spare-parts/no-such-category')).status()).toBe(404);
});

test('the first pictures do not wait behind the scripts', async ({ page }) => {
  // The products are part of the page, not a piece that arrives later and is held back.
  const answer = await page.goto('/shop');
  const html = await answer!.text();
  expect(html.indexOf('<article')).toBeGreaterThan(0);
  expect(html.indexOf('<article')).toBeLessThan(html.indexOf('</main>'));
  for (const path of ['/shop', '/product/rear-brake-shoe-set']) {
    await page.goto(path);
    await expect(page.locator('#content img[data-nimg]').first()).toHaveAttribute('fetchpriority', 'high');
  }
  // A blurred stand-in counts as a second picture that waits for the scripts: shop list 85 instead of 100.
  for (const path of ['/shop', '/blog', '/gallery']) {
    await page.goto(path);
    await expect(page.locator('#content img[fetchpriority=high]').first()).toHaveCSS(
      'background-image',
      'none',
    );
  }
});

/** Holds the site's fonts back, then adds up how far the pages move once they arrive. */
async function expectNoJumps(page: Page) {
  await page.setViewportSize({ width: 412, height: 823 });
  await page.route('**/*.woff2', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.continue();
  });
  await page.addInitScript(() => {
    const seen = window as unknown as { shift: number };
    seen.shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) seen.shift += (entry as unknown as { value: number }).value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  for (const path of ['/', '/product/rear-brake-shoe-set', '/shop', '/services/oil-change', '/checkout']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift);
    expect(shift, path).toBeLessThan(0.05);
  }
}

test('nothing jumps when the fonts arrive late', async ({ page }) => {
  test.skip(isDesktop(page), 'a phone problem: headlines and labels broke in another place');
  await expectNoJumps(page);
});

test.describe('on an Android phone', () => {
  // The imitation puts Roboto inside the stylesheet, which the shop's own rules would block.
  test.use({ bypassCSP: true });

  test('nothing jumps when the fonts arrive late', async ({ page }) => {
    test.skip(isDesktop(page), 'a phone problem: headlines and labels broke in another place');
    const roboto = (name: string) =>
      `url(data:font/woff2;base64,${readFileSync(`tests/e2e/fonts/roboto-${name}.woff2`, 'base64')})`;
    // Android has Roboto and no Arial, and draws Roboto wherever Arial or sans-serif is asked for.
    const everythingElse =
      `@font-face{font-family:Android;font-weight:400;src:${roboto('regular')}}` +
      `@font-face{font-family:Android;font-weight:700;src:${roboto('bold')}}`;
    let changed = 0;
    await page.route('**/*.css', async (route) => {
      const response = await route.fetch();
      const css = (await response.text())
        .replace(/local\((["']?)(.+?)\1\)/g, (_, _quote, name) => {
          changed += 1;
          return name === 'Roboto' ? roboto('regular') : 'local("Not on this phone")';
        })
        .replace(/Arial,\s*sans-serif/g, 'Android');
      await route.fulfill({ response, body: css + everythingElse });
    });
    await expectNoJumps(page);
    expect(changed, 'stand-in fonts found in the stylesheet').toBeGreaterThan(0);
  });
});
