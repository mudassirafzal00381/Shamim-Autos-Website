import { expect, type Page, test } from '@playwright/test';

// The home page's car and the small movements that carry information. MOTION.md lists where each one is.

const widthOf = (page: Page) => page.viewportSize()!.width;
const only = (page: Page, width: number) => test.skip(widthOf(page) !== width, 'Once is enough');

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('sa-intro', '1')));

/** Notes where the car is in every frame from now on. */
const watchCar = (page: Page) =>
  page.evaluate(() => {
    const car = document.querySelector('[data-hero-car]')!;
    const seen: number[] = [];
    (window as unknown as { carWas: number[] }).carWas = seen;
    const look = () => {
      seen.push(Math.round(car.getBoundingClientRect().left));
      requestAnimationFrame(look);
    };
    look();
  });
const carWas = (page: Page) => page.evaluate(() => (window as unknown as { carWas: number[] }).carWas);
const finder = (page: Page) => page.getByRole('form', { name: 'Find parts for your car' }).first();

async function pickCar(page: Page) {
  const form = finder(page);
  await form.getByLabel('Make').selectOption('Honda');
  await form.getByLabel('Model').selectOption('Civic');
  await form.getByLabel('Year').selectOption('2018');
}

test('choosing a car sends the one on the home page round and back to its place', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await watchCar(page);
  await pickCar(page);
  const [start] = await carWas(page);
  const width = widthOf(page);
  await expect.poll(async () => Math.max(...(await carWas(page)))).toBeGreaterThan(width);
  await expect.poll(async () => Math.min(...(await carWas(page)))).toBeLessThan(-width / 2);
  await expect.poll(async () => (await carWas(page)).at(-1)).toBe(start);
  // First ahead, then from behind.
  const path = await carWas(page);
  expect(path.indexOf(Math.max(...path))).toBeLessThan(path.indexOf(Math.min(...path)));
  // The page itself never grew wider.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

  await finder(page).getByRole('button', { name: 'Find my parts' }).click();
  await expect(page).toHaveURL(/\/shop\?.*make=/);
});

test('the car stays where it is with reduced motion', async ({ page }) => {
  only(page, 1440);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await watchCar(page);
  await pickCar(page);
  await page.waitForTimeout(1500);
  expect(new Set(await carWas(page)).size).toBe(1);
});

test('the department highlight glides from one tab to the next', async ({ page }) => {
  await page.goto('/shop/spare-parts');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    const real = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.hasAttribute('data-pill'))
        (window as unknown as { glide: string }).glide = String((frames as Keyframe[])[0]!.transform);
      return real.call(this, frames, options);
    };
  });
  await page
    .getByRole('navigation', { name: 'Departments' })
    .getByRole('link', { name: 'Decoration' })
    .click();
  await expect(page).toHaveURL(/decoration/);
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { glide?: string }).glide))
    .toMatch(/translate\(-\d/);
});

test('search grows out of its button, clears and closes', async ({ page }) => {
  await page.goto('/faq');
  await page.waitForLoadState('networkidle');
  const button = page.getByRole('button', { name: 'Search (Ctrl+K)' });
  await button.click();
  const box = page.getByRole('combobox', { name: 'Search the shop' });
  await expect(box).toBeFocused();
  await expect(page.getByRole('button', { name: 'Clear search' })).toHaveCount(0);
  await box.fill('brake');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(box).toHaveValue('');
  await expect(box).toBeFocused();
  await page.getByRole('button', { name: 'Close search' }).click();
  await expect(box).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('product cards lean while the mouse moves and lie flat again after it', async ({ page }) => {
  only(page, 1440);
  await page.goto('/shop/decoration');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  const card = page.locator('main article').first();
  await card.scrollIntoViewIfNeeded();
  const area = (await card.boundingBox())!;
  const lean = () => card.evaluate((node) => (node as HTMLElement).style.getPropertyValue('--tilt-y'));
  await page.mouse.move(area.x + 20, area.y + 60);
  await page.mouse.move(area.x + area.width - 20, area.y + 90, { steps: 6 });
  await expect.poll(lean, { intervals: [5, 5, 5] }).not.toBe('0.00deg');
  await expect.poll(lean).toBe('');
});

test('the heart fills, stays full on the next visit and drains again', async ({ page }) => {
  await page.goto('/shop/decoration');
  await page.waitForLoadState('networkidle');
  const save = page.getByRole('button', { name: /^Save .* to wishlist/ }).first();
  const name = (await save.getAttribute('aria-label'))!.replace('Save ', '').replace(' to wishlist', '');
  await save.click();
  const saved = page.getByRole('button', { name: `Remove ${name} from wishlist` });
  await expect(saved.locator('.liquid-in')).toBeAttached();
  await page.reload();
  // Already full: nothing moves by itself.
  await expect(saved.locator('.liquid-still')).toBeAttached();
  await saved.click();
  await expect(
    page
      .getByRole('button', { name: `Save ${name} to wishlist` })
      .first()
      .locator('.liquid-out'),
  ).toBeAttached();
});

test('"Add to cart" answers with a tick and keeps its size', async ({ page }) => {
  await page.goto('/shop/decoration/car-care');
  await page.locator('main article h3 a').first().click();
  await expect(page).toHaveURL(/\/product\//);
  // Not by role: the cart that opens hides the page behind it from screen readers.
  const button = page.locator('main button', { hasText: /^\s*Add to cart\s*$/ }).first();
  await page.waitForLoadState('networkidle');
  const before = await button.evaluate((node: HTMLElement) => [node.offsetWidth, node.offsetHeight]);
  await button.click();
  await expect(button.locator('.check-draw')).toBeAttached();
  expect(await button.evaluate((node: HTMLElement) => [node.offsetWidth, node.offsetHeight])).toEqual(before);
});
