import { expect, type Page, test } from '@playwright/test';

// Shop pages and lists are stored, so these check that they never show old prices or somebody else's car.

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const car = { make: 'Suzuki', model: 'Cultus', year: 2018 };
const chooseCar = (page: Page) =>
  page
    .context()
    .addCookies([
      { name: 'sa-car', value: encodeURIComponent(JSON.stringify(car)), url: 'http://localhost:3100' },
    ]);

test('a price changed in the admin shows in the shop at once', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 1440, 'Once is enough');
  test.skip(!email || !password, 'Needs the seeded owner account');
  test.slow();

  // Ask twice, so both the page and the list are stored.
  await page.goto('/shop/decoration/car-care');
  const card = page.locator('main article').last();
  const name = (await card.getByRole('link').first().innerText()).trim();
  const slug = (await card.getByRole('link', { name }).first().getAttribute('href'))!;
  await page.goto(slug);
  await page.reload();

  await page.goto('/admin/login?next=/admin/products');
  await page.getByLabel('Email or mobile number').fill(email!);
  await page.getByLabel('Password').fill(password!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL((url) => url.pathname === '/admin/products');
  await page.goto(`/admin/products?q=${encodeURIComponent(name)}`);
  await page.getByRole('link', { name }).first().click();
  const price = page.getByLabel('Price (Rs)', { exact: true });
  const old = await price.inputValue();
  const save = async (value: string) => {
    // Typing before the page's script is ready mixes the old and new price.
    await page.waitForLoadState('networkidle');
    await price.fill(value);
    await expect(price).toHaveValue(value);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('All changes saved')).toBeVisible();
  };
  await save('7,777');
  const admin = page.url();
  try {
    await page.goto(slug);
    await expect(page.getByText('Rs 7,777').first()).toBeVisible();
    await page.goto('/shop/decoration/car-care');
    await expect(page.locator('main article', { hasText: name }).first()).toContainText('Rs 7,777');
  } finally {
    await page.goto(admin);
    await save(old);
  }
});

test('a stored service page knows the visitor’s car', async ({ page }) => {
  await chooseCar(page);
  await page.goto('/services/oil-change');
  await expect(page.getByRole('textbox', { name: /car/i }).first()).toHaveValue(/Cultus/);
});

test('people who save data get no video, 3D or smooth scroll code', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 1440, 'Phones never get them');
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', { value: { saveData: true, addEventListener() {} } }),
  );
  await page.goto('/');
  await page.mouse.wheel(0, 2000);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('video[autoplay], canvas')).toHaveCount(0);
  await expect(page.locator('html.lenis')).toHaveCount(0);
});
