import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// The content pages, and the admin pages that edit them. Sends real contact messages and changes page
// headings and opening hours, so only run it against a test database.

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const random = (count: number) => Math.floor(Math.random() * count);
const only = (page: Page, width: number) =>
  test.skip(page.viewportSize()!.width !== width, `Checked at ${width} px`);

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ 'x-forwarded-for': `10.88.${random(250)}.${random(250)}` });
});

const PAGES = [
  '/about',
  '/lookbook',
  '/gallery',
  '/contact',
  '/faq',
  '/blog',
  '/blog/five-signs-your-brakes-need-attention',
  '/policies/returns',
];

for (const theme of ['dark', 'light'])
  for (const path of PAGES)
    test(`${path} in ${theme}: accessible, no sideways scroll, no errors`, async ({ page }) => {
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
      expect(
        violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(' | ')}`),
      ).toEqual([]);
      expect(errors).toEqual([]);
    });

test('the lookbook filters, opens full screen and leads to the products', async ({ page }) => {
  await page.goto('/lookbook');
  const looks = page.getByRole('button', { name: /^(Enlarge|Play): / });
  const all = await looks.count();
  const wheels = page.getByRole('button', { name: 'Interior', exact: true });
  await expect(async () => {
    await wheels.click();
    await expect(wheels).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
  }).toPass();
  expect(await looks.count()).toBeLessThan(all);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(looks).toHaveCount(all);

  await looks.first().click();
  const viewer = page.getByRole('dialog');
  await expect(viewer).toBeVisible();
  const caption = viewer.locator('p').filter({ hasText: '·' }).first();
  const first = await caption.textContent();
  await page.keyboard.press('ArrowRight');
  await expect(caption).not.toHaveText(first!);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();

  await page.getByRole('link', { name: /^Shop this look Corolla seat covers/ }).click();
  await expect(page).toHaveURL(/\/lookbook\/corolla-seat-covers#shop$/);
  await expect(page.getByRole('heading', { name: 'Shop this look' })).toBeInViewport();
});

test('questions can be searched', async ({ page }) => {
  await page.goto('/faq');
  const box = page.getByLabel('Search the questions');
  const account = page.getByText('Do I need an account to order?');
  await expect(async () => {
    await box.fill('tracking parcel');
    await expect(account).toBeHidden({ timeout: 500 });
  }).toPass();
  // One answer is left, so it is already open.
  await expect(page.getByText(/The courier and tracking number appear/)).toBeVisible();
  await box.fill('zebra');
  await expect(page.getByText(/Nothing matches/)).toBeVisible();
  await box.fill('');
  await expect(account).toBeVisible();
});

test('an article has contents, products and share buttons', async ({ page }) => {
  await page.goto('/blog/five-signs-your-brakes-need-attention');
  const desktop = page.viewportSize()!.width >= 1024;
  if (!desktop) await page.getByText('On this page').first().click();
  const contents = page.getByRole('navigation', { name: 'On this page' });
  await contents.getByRole('link', { name: '2. Grinding' }).click();
  await expect(page.getByRole('heading', { name: '2. Grinding' })).toBeInViewport();
  if (desktop)
    await expect(contents.getByRole('link', { name: '2. Grinding' })).toHaveAttribute(
      'aria-current',
      'location',
    );
  const products = page.getByRole('complementary', { name: 'Products for this job' });
  await expect(products.getByRole('heading', { name: 'Front Ceramic Brake Pads' })).toBeVisible();
  const share = page.getByRole('group', { name: 'Share this article' });
  await expect(share.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me\/\?text=/);
});

test('tips are listed by category, and unknown ones are 404s', async ({ page, request }) => {
  await page.goto('/blog');
  await page.getByRole('navigation', { name: 'Categories' }).getByRole('link', { name: 'Styling' }).click();
  await expect(page).toHaveURL(/\/blog\/category\/styling$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Styling' })).toBeVisible();
  for (const path of ['/blog/category/nope', '/blog/no-such-post', '/policies/nope', '/lookbook/nope'])
    expect((await request.get(path)).status(), path).toBe(404);
});

test('"Wrong turn." helps people back', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response!.status()).toBe(404);
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1, name: 'Wrong turn.' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(main.getByRole('link', { name: 'Go to the shop' })).toHaveAttribute('href', '/shop');
  await main.getByRole('searchbox').or(main.getByRole('combobox')).first().fill('brake');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/search\?q=brake/);
});

const phoneNumber = () => `03${String(random(10 ** 9)).padStart(9, '0')}`;

async function writeMessage(page: Page, name: string) {
  await page.goto('/contact');
  const form = page.getByRole('region', { name: 'Send a message' });
  const send = form.getByRole('button', { name: 'Send message' });
  await expect(async () => {
    await send.click();
    await expect(form.getByRole('alert').first()).toBeVisible({ timeout: 500 });
  }).toPass();
  await form.getByLabel('Your name').fill(name);
  await form.getByLabel('Mobile number').fill(phoneNumber());
  await form.getByLabel('Your message').fill('Do you have front brake pads for a 2018 Civic?');
  return { form, send };
}

test('the contact form checks what was typed, then sends', async ({ page }) => {
  const { form, send } = await writeMessage(page, 'Contact test');
  await send.click();
  await expect(form.getByRole('heading', { name: 'Message sent' })).toBeVisible();
});

test.describe('in the admin', () => {
  test.skip(!email || !password, 'Set ADMIN_EMAIL and ADMIN_PASSWORD to the seeded owner account.');
  test.describe.configure({ mode: 'serial', timeout: 120_000 });

  const signIn = async (page: Page, next: string) => {
    await page.goto(`/admin/login?next=${encodeURIComponent(next)}`);
    await page.getByLabel('Email or mobile number').fill(email!);
    await page.getByLabel('Password').fill(password!);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL((url) => url.pathname === next);
  };

  test('messages arrive, are answered and deleted', async ({ page }) => {
    only(page, 1440);
    const name = `Inbox ${Date.now()}`;
    const { form, send } = await writeMessage(page, name);
    await send.click();
    await expect(form.getByRole('heading', { name: 'Message sent' })).toBeVisible();

    await signIn(page, '/admin/messages');
    const row = page.getByRole('listitem').filter({ hasText: name });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Mark as answered' }).click();
    await expect(row).toBeHidden();
    await page.goto(`/admin/messages?show=done&q=${encodeURIComponent(name)}`);
    page.on('dialog', (dialog) => dialog.accept());
    await row.getByRole('button', { name: /^Delete/ }).click();
    await expect(row).toBeHidden();
  });

  test('a changed heading and new opening hours show on the site at once', async ({ page }) => {
    only(page, 1440);
    await signIn(page, '/admin/content/pages');
    const heading = page.locator('input[name="contact.title"]');
    const before = await heading.inputValue();
    const save = page.getByRole('button', { name: 'Save and publish' });
    await heading.fill('Come and talk to us');
    await save.click();
    await expect(page.getByText('Page headings saved.')).toBeVisible();

    await page.goto('/admin/settings');
    for (const day of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']) {
      await page.getByLabel(`${day}, opens`).fill('00:00');
      await page.getByLabel(`${day}, closes`).fill('23:59');
    }
    const store = page.getByRole('button', { name: 'Save store details' });
    if (await store.isEnabled()) {
      await store.click();
      await expect(page.getByText('Store details saved.')).toBeVisible();
    }
    await page.goto('/contact');
    await expect(page.getByRole('heading', { level: 1, name: 'Come and talk to us' })).toBeVisible();
    await expect(page.getByTestId('open-badge')).toContainText('Open now');

    await page.goto('/admin/content/pages');
    await heading.fill(before);
    await save.click();
    await expect(page.getByText('Page headings saved.')).toBeVisible();
  });

  test('policies are marked as drafts until someone has reviewed them', async ({ page }) => {
    only(page, 1440);
    await signIn(page, '/admin/content/policies');
    await expect(page.getByText('Draft — please review').first()).toBeVisible();
    await page.goto('/admin/content/policies/terms');
    await expect(page.getByText('Draft — please review')).toBeVisible();
    await expect(page.getByRole('switch', { name: 'I have reviewed this page' })).not.toBeChecked();
    // Visitors never see the note.
    await page.goto('/policies/terms');
    await expect(page.getByText('please review')).toHaveCount(0);
  });

  test('the content editors are accessible', async ({ page }) => {
    only(page, 360);
    await signIn(page, '/admin/content');
    for (const path of ['about', 'pages', 'gallery', 'blog/new', 'lookbook/new', 'policies/terms']) {
      await page.goto(`/admin/content/${path}`);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect.soft(overflow, `${path}: sideways scroll`).toBe(0);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect
        .soft(
          violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(' | ')}`),
          path,
        )
        .toEqual([]);
    }
  });
});
