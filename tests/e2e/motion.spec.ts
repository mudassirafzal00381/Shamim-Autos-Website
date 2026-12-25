import { expect, type Page, test } from '@playwright/test';

const introState = (page: Page) => page.evaluate(() => document.documentElement.dataset.intro);

test.describe('intro', () => {
  test('plays once per session, for a second at most', async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver(() => {
        const state = document.documentElement?.dataset.intro;
        if (!state) return;
        const log = ((window as unknown as { introLog: [string, number][] }).introLog ??= []);
        if (log.at(-1)?.[0] !== state) log.push([state, performance.now()]);
      }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-intro'] });
    });
    await page.goto('/faq');
    await expect.poll(() => introState(page)).toBe('over');
    await expect(page.locator('.intro')).toBeHidden();
    const log = await page.evaluate(() => (window as unknown as { introLog: [string, number][] }).introLog);
    expect(log.map(([state]) => state)).toEqual(['on', 'over']);
    // A second by the timer; the rest is what a busy test computer adds.
    expect(log[1]![1] - log[0]![1]).toBeLessThan(1500);

    await page.goto('/faq');
    expect(await introState(page)).toBeUndefined();
  });

  test('covers the page, and any click ends it', async ({ page }) => {
    // Stop the clock that would end it, so the click is what does.
    await page.addInitScript(() => {
      const real = window.setTimeout;
      window.setTimeout = ((task: TimerHandler, wait?: number, ...rest: unknown[]) =>
        real(task, wait === 1000 ? 60_000 : wait, ...rest)) as typeof window.setTimeout;
    });
    await page.goto('/faq', { waitUntil: 'commit' });
    await expect.poll(() => introState(page)).toBe('on');
    await expect(page.locator('.intro')).toHaveCSS('display', 'grid');
    await page.mouse.click(100, 200);
    await expect.poll(() => introState(page)).toBe('skipped');
    await expect(page.locator('.intro')).toBeHidden();
  });

  test('is skipped with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/faq');
    expect(await introState(page)).toBeUndefined();
  });
});

test('moving to another page shows the bar, animates the content and leaves the header alone', async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem('sa-intro', '1'));
  await page.goto('/faq');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    const log: string[] = [];
    (window as unknown as { moved: string[] }).moved = log;
    const real = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      log.push(this.id || this.tagName);
      return real.apply(this, args);
    };
  });
  // A slow server, so the bar has something to wait for.
  await page.route('**/*_rsc*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.continue();
  });
  const track = page.locator('footer').getByRole('link', { name: 'Track' }).first();
  // On phones the footer's groups are folded away.
  if (!(await track.isVisible())) await page.locator('footer').getByText('Help', { exact: true }).click();
  await track.click();
  await expect(page.locator('.nav-progress')).toBeAttached();
  await expect(page).toHaveURL(/\/track/);
  await expect(page.locator('.nav-progress')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { moved: string[] }).moved)).toEqual(['content']);
});

test('a car chosen before the script is ready still counts', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('sa-intro', '1'));
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  const band = page.getByRole('region', { name: 'Tell us the car. We find the part.' });
  await band.getByLabel('Make').selectOption('Toyota');
  release();
  await band.getByLabel('Model').selectOption('Corolla');
});

test('labels float up when a field is used, and no page grows wider', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('sa-intro', '1'));
  await page.goto('/services/turning');
  const field = page.getByLabel('What do you need?');
  const label = page.locator('label', { hasText: 'What do you need?' });
  await field.scrollIntoViewIfNeeded();
  // Both boxes in one go: the section itself may still be moving.
  const top = () =>
    label.evaluate(
      (node: HTMLLabelElement) => node.getBoundingClientRect().y - node.control!.getBoundingClientRect().y,
    );
  const resting = await top();
  await field.fill('A shaft for a Mehran');
  await expect.poll(top).toBeLessThan(resting - 4);
  const extra = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await extra()).toBeLessThanOrEqual(0);
  await field.fill('');
  await field.blur();
  await expect.poll(top).toBeGreaterThan(resting - 1);
  expect(await extra()).toBeLessThanOrEqual(0);
});

test('3D stays off phones and with reduced motion', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const scripts: string[] = [];
  page.on('response', async (response) => {
    if (!response.url().includes('/_next/static/') || !response.url().includes('.js')) return;
    if ((await response.text().catch(() => '')).includes('WebGLRenderer')) scripts.push(response.url());
  });
  await page.goto('/shop/decoration/wheels-and-rims');
  await page.waitForTimeout(isMobile ? 1500 : 2500);
  expect(scripts).toEqual([]);
  await expect(page.locator('[data-rim]')).toHaveAttribute('data-rim', 'picture');
});
