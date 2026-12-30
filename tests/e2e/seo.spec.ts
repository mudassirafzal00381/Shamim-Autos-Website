import { expect, type Page, test } from '@playwright/test';

// What search engines, social networks and the statistics services receive. Places one real order, so only
// run it against a test database.

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(async ({ context, page }) => {
  const random = () => Math.floor(Math.random() * 250);
  await context.setExtraHTTPHeaders({ 'x-forwarded-for': `10.${random()}.${random()}.${random()}` });
  // Nothing here depends on the layout, except the buying journey, which phones use most.
  test.skip(page.viewportSize()!.width !== 360, 'Same code at every width');
});

const PRODUCT = '/product/rear-brake-shoe-set';
const TIP = '/blog/five-signs-your-brakes-need-attention';
const OPEN = [
  '/',
  '/shop',
  '/shop/spare-parts',
  '/shop/spare-parts/brake-system',
  '/services',
  '/services/oil-change',
  '/services/turning',
  '/services/decoration',
  '/about',
  '/contact',
  '/faq',
  '/gallery',
  '/lookbook',
  '/blog',
  '/blog/category/brakes-and-suspension',
  TIP,
  '/policies/returns',
  '/policies/privacy',
  '/track',
  PRODUCT,
];

const jsonLd = (page: Page) =>
  page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.flatMap((script) => {
      const data = JSON.parse(script.textContent!);
      return (data['@graph'] ?? [data]) as Record<string, unknown>[];
    }),
  );
const attribute = (page: Page, selector: string, name = 'content') =>
  page.locator(selector).first().getAttribute(name);

test('every public page has its own title, description, address and share card', async ({ page }) => {
  test.setTimeout(120_000);
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const path of OPEN) {
    await page.goto(path);
    const title = await page.title();
    expect(title, path).toContain('Shamim Autos');
    expect(title.match(/Shamim Autos/g), path).toHaveLength(1);
    expect(titles.get(title), `${path} shares its title`).toBeUndefined();
    titles.set(title, path);
    const description = (await attribute(page, 'meta[name="description"]'))!;
    expect(description.length, `${path}: ${description}`).toBeGreaterThan(40);
    expect(descriptions.get(description), `${path} shares its description`).toBeUndefined();
    descriptions.set(description, path);
    const canonical = (await attribute(page, 'link[rel="canonical"]', 'href'))!;
    expect(new URL(canonical).pathname, path).toBe(path);
    for (const tag of ['og:title', 'og:description', 'og:image', 'og:url', 'og:site_name'])
      expect(await attribute(page, `meta[property="${tag}"]`), `${path} ${tag}`).toBeTruthy();
    expect(await attribute(page, 'meta[name="twitter:card"]')).toBe('summary_large_image');
    await expect(page.locator('h1'), path).toHaveCount(1);
    const crumbs = (await jsonLd(page)).filter((item) => item['@type'] === 'BreadcrumbList');
    expect(crumbs, `${path} breadcrumbs`).toHaveLength(path === '/' ? 0 : 1);
  }
});

test('structured data describes the shop, a product, a tip, questions and a service', async ({ page }) => {
  const types = async (path: string) => {
    await page.goto(path);
    return new Map((await jsonLd(page)).map((item) => [item['@type'] as string, item]));
  };
  const home = await types('/');
  expect([...home.keys()]).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'AutoPartsStore']));
  expect(home.get('AutoPartsStore')).toMatchObject({ telephone: '+923236011476' });
  const product = (await types(PRODUCT)).get('Product')!;
  expect(product).toMatchObject({ name: 'Rear Brake Shoe Set' });
  expect(JSON.stringify(product.offers)).toMatch(/"priceCurrency":"PKR"/);
  expect((await types(TIP)).get('Article')).toMatchObject({ publisher: { name: expect.any(String) } });
  expect((await types('/faq')).has('FAQPage')).toBe(true);
  expect((await types('/services/oil-change')).has('Service')).toBe(true);
});

test('private pages and search results stay out of search engines', async ({ page, request }) => {
  for (const path of ['/cart', '/checkout', '/search?q=oil', '/sign-in', '/compare', '/wishlist', PRODUCT]) {
    await page.goto(path);
    expect(await attribute(page, 'meta[name="robots"]'), path).toContain('noindex');
  }
  for (const path of [
    '/admin',
    '/admin/login',
    '/account',
    '/cart',
    '/checkout',
    '/search',
    '/api/search?q=oil',
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.headers()['x-robots-tag'], path).toBe('noindex');
  }
  expect((await request.get('/shop')).headers()['x-robots-tag']).toBeUndefined();
});

test('page two of a list has its own address, a filtered list does not', async ({ page }) => {
  const canonical = async (path: string) => {
    await page.goto(path);
    const url = new URL((await attribute(page, 'link[rel="canonical"]', 'href'))!);
    return url.pathname + url.search;
  };
  expect(await canonical('/shop?page=2')).toBe('/shop?page=2');
  expect(await page.title()).toContain('page 2');
  expect(await canonical('/shop?page=2&sort=newest')).toBe('/shop');
});

test('the sitemap lists only public pages that open', async ({ request }) => {
  test.setTimeout(120_000);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Sitemap: .+\/sitemap\.xml/);
  const xml = await (await request.get('/sitemap.xml')).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]!).pathname);
  expect(paths).toEqual(expect.arrayContaining(['/', '/shop', '/shop/decoration/lighting', '/contact', TIP]));
  expect(new Set(paths).size).toBe(paths.length);
  expect(
    paths.filter((path) => /^\/(admin|account|cart|checkout|search|order|bookings|api)/.test(path)),
  ).toEqual([]);
  // Demo products have invented prices.
  expect(paths).not.toContain(PRODUCT);
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
  }
});

test('share cards are drawn for products, categories and tips', async ({ page, request }) => {
  for (const path of [PRODUCT, '/shop/spare-parts/brake-system', TIP]) {
    await page.goto(path);
    const url = new URL((await attribute(page, 'meta[property="og:image"]'))!);
    expect(url.pathname, path).toMatch(/^\/og\/(product|category|tip)\//);
    const response = await request.get(url.pathname + url.search);
    expect(response.status(), path).toBe(200);
    const body = await response.body();
    expect(response.headers()['content-type']).toBe('image/png');
    expect([body.readUInt32BE(16), body.readUInt32BE(20)]).toEqual([1200, 630]);
    // WhatsApp ignores heavy pictures.
    expect(body.length).toBeLessThan(600_000);
  }
  expect((await request.get('/og/product/no-such-thing')).status()).toBe(404);
  expect((await request.get('/og/anything/else')).status()).toBe(404);
});

test('shopping is measured by both services, and private links never reach them', async ({
  page,
  context,
}) => {
  test.setTimeout(90_000);
  const sent: { to: string; args: unknown[] }[] = [];
  const outside: string[] = [];
  await page.exposeFunction('report', (to: string, args: string) =>
    sent.push({ to, args: JSON.parse(args) }),
  );
  // The IDs are normally set in the admin. Written into the page here, so other tests are not measured.
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === 'www.googletagmanager.com') {
      outside.push(page.url());
      return route.fulfill({
        contentType: 'text/javascript',
        body: `(() => {
          const send = (args) => { report('ga', JSON.stringify([...args])); args[2]?.event_callback?.(); };
          const queue = window.dataLayer;
          queue.forEach(send);
          queue.push = (...items) => items.forEach(send);
        })()`,
      });
    }
    if (url.hostname === 'connect.facebook.net') {
      outside.push(page.url());
      return route.fulfill({
        contentType: 'text/javascript',
        body: `(() => {
          fbq.callMethod = (...args) => report('meta', JSON.stringify(args));
          fbq.queue.forEach((args) => fbq.callMethod(...args));
        })()`,
      });
    }
    if (url.hostname !== 'localhost') return route.abort();
    if (request.resourceType() !== 'document') return route.continue();
    const response = await route.fetch({ maxRedirects: 0 });
    if (!(response.headers()['content-type'] ?? '').includes('text/html')) return route.fulfill({ response });
    const html = await response.text();
    const body = html.replace(
      /\\"ga4Id\\":null,\\"metaPixelId\\":null/g,
      '\\"ga4Id\\":\\"G-TEST12345\\",\\"metaPixelId\\":\\"123456789012\\"',
    );
    expect(body, 'the IDs were put in the page').not.toBe(html);
    return route.fulfill({ response, body });
  });
  const event = (name: string) => sent.find(({ args }) => args[0] === 'event' && args[1] === name)?.args[2];
  const metaNames = () => sent.filter(({ to }) => to === 'meta').map(({ args }) => args[1]);

  await page.goto(PRODUCT);
  // Read at once: a page that stays quiet for some seconds loads them by itself.
  expect(outside, 'nothing loads with the page').toEqual([]);
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect.poll(() => event('add_to_cart')).toMatchObject({ currency: 'PKR', items: [{ quantity: 1 }] });
  expect(event('view_item')).toMatchObject({ items: [{ item_name: 'Rear Brake Shoe Set' }] });
  const drawer = page.getByRole('dialog', { name: /Your cart/ });
  await expect(drawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();

  context.on('page', (popup) => void popup.close());
  await page.evaluate(() =>
    document.addEventListener('click', (click) => click.preventDefault(), { capture: true, once: true }),
  );
  await page.locator('#content a[href*="wa.me/92"]').first().click();
  await expect.poll(() => event('whatsapp_click')).toMatchObject({ page: PRODUCT });
  expect(JSON.stringify(sent)).not.toContain('wa.me');

  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Test Buyer');
  await page.getByLabel('Mobile number', { exact: true }).fill(`03${String(Date.now()).slice(-9)}`);
  await page.locator('#checkout-city').click();
  await page.getByPlaceholder('Type your city').fill('Lahore');
  await page
    .getByRole('option', { name: /^Lahore/ })
    .first()
    .click();
  await page.getByLabel('Full address').fill('House 12, Street 4, Gulberg III');
  await page.locator('#content').getByText('Cash on Delivery', { exact: true }).click();
  await page.getByRole('checkbox', { name: /I agree/ }).click();
  await expect.poll(() => event('begin_checkout')).toMatchObject({ currency: 'PKR' });
  await page.getByRole('button', { name: /Place order/ }).click();
  await page.waitForURL(/\/thanks\?key=/);
  const number = /SA-\d{4}-\d{6}/.exec(page.url())![0];
  expect(event('purchase')).toMatchObject({ transaction_id: number, currency: 'PKR' });
  expect(metaNames()).toEqual(
    expect.arrayContaining(['ViewContent', 'AddToCart', 'Contact', 'InitiateCheckout', 'Purchase']),
  );

  // The confirmation page holds a private key and the customer's details.
  const before = outside.length;
  await expect(page.getByRole('heading', { name: 'Thank you, Test' })).toBeVisible();
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(1500);
  expect(outside).toHaveLength(before);
  expect(outside.join()).not.toContain('key=');
  for (const secret of ['key=', 'Test Buyer', 'Gulberg', '/thanks'])
    expect(JSON.stringify(sent)).not.toContain(secret);
});
