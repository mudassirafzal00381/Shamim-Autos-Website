import { expect, type Page, test } from '@playwright/test';

const widthOf = (page: Page) => page.viewportSize()!.width;

/** Scrolls to the end in steps, so everything that appears on scroll has appeared. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.7) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((done) => setTimeout(done, 90));
    }
  });
}

test('the sections come in order, nothing stays hidden and nothing jumps', async ({ page }) => {
  await page.addInitScript(() => {
    const store = window as unknown as { shift: number; moved: string[] };
    store.shift = 0;
    store.moved = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources: { node: Node | null; previousRect: DOMRect; currentRect: DOMRect }[];
      })[])
        if (!entry.hadRecentInput) {
          store.shift += entry.value;
          for (const { node, previousRect: from, currentRect: to } of entry.sources)
            store.moved.push(
              `${Math.round(entry.startTime)} ms, scroll ${Math.round(scrollY)}, ${entry.value.toFixed(3)}: ` +
                `${node?.nodeName} "${(node instanceof Element && node.className) || node?.textContent?.slice(0, 40)}" ` +
                `y ${from.y} h ${from.height} to y ${to.y} h ${to.height}`,
            );
        }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parts that fit. Style that stands out.');
  await page.waitForLoadState('networkidle');
  await scrollThrough(page);

  const headings = await page.getByRole('heading', { level: 2 }).allTextContents();
  const wanted = [
    'Find it fast',
    'Inside the machine',
    'Most wanted',
    'Before. After.',
    'The workshop',
    'Tell us the car. We find the part.',
  ];
  expect(headings.map((text) => text.trim()).filter((text) => wanted.includes(text))).toEqual(wanted);

  // Pictures left out on phones (display: none) never appear, and need not.
  const waiting = await page
    .locator('[data-reveal]:not([data-shown])')
    .evaluateAll((all) => all.filter((item) => item.checkVisibility()).map((item) => item.className));
  expect(waiting).toEqual([]);
  const { shift, moved } = await page.evaluate(() => {
    const store = window as unknown as { shift: number; moved: string[] };
    return { shift: store.shift, moved: store.moved };
  });
  expect(shift, moved.join('\n')).toBeLessThan(0.05);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBe(0);
});

test('inside the machine: scrolling steps through the car on computers', async ({ page }) => {
  test.skip(widthOf(page) < 1024, 'Phones and tablets get plain cards');
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Inside the machine' });
  await section.scrollIntoViewIfNeeded();
  const steps = section.getByRole('list', { name: 'Steps' });
  await expect(section.locator('[data-step]')).toBeAttached();
  await steps.getByRole('button', { name: 'Lighting' }).click();
  await expect(steps.getByRole('button', { name: 'Lighting' })).toHaveAttribute('aria-current', 'step');
  await expect(section.getByRole('link', { name: 'See all lighting' })).toBeVisible();
  await expect(section.getByRole('link', { name: 'See all engine' })).toBeHidden();
});

test('inside the machine: five plain cards on phones and with reduced motion', async ({ page }) => {
  if (widthOf(page) >= 1024) await page.emulateMedia({ reducedMotion: 'reduce' });
  const scripts: string[] = [];
  page.on('response', async (response) => {
    if (!response.url().endsWith('.js')) return;
    if ((await response.text().catch(() => '')).includes('Missing plugin? gsap'))
      scripts.push(response.url());
  });
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Inside the machine' });
  await section.scrollIntoViewIfNeeded();
  for (const name of ['engine', 'brakes', 'suspension', 'lighting', 'interior'])
    await expect(section.getByRole('link', { name: `See all ${name}` })).toBeVisible();
  await expect(section.getByRole('list', { name: 'Steps' })).toBeHidden();
  await page.waitForLoadState('networkidle');
  expect(scripts.length, 'GSAP is not downloaded').toBe(0);
});

test('best sellers can be moved with the arrows and by dragging', async ({ page }) => {
  test.skip(widthOf(page) < 1024, 'Phones scroll by touch');
  await page.goto('/');
  const list = page.getByRole('list', { name: 'Best sellers' });
  await list.scrollIntoViewIfNeeded();
  const position = () => list.evaluate((node) => node.scrollLeft);
  await page.getByRole('button', { name: 'Best sellers: forward' }).click();
  await expect.poll(position).toBeGreaterThan(200);

  await page.waitForTimeout(600);
  // The page glides, so wait until the row has stopped before aiming at it.
  await list.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const top = async () => (await list.boundingBox())!.y;
  await expect
    .poll(async () => {
      const was = await top();
      await page.waitForTimeout(150);
      return was > 70 && was === (await top());
    })
    .toBe(true);
  const before = await position();
  const box = (await list.boundingBox())!;
  await page.mouse.move(box.x + 300, box.y + 120);
  await page.mouse.down();
  await page.mouse.move(box.x + 460, box.y + 120, { steps: 6 });
  await page.mouse.up();
  await expect.poll(position).toBeLessThan(before - 100);
  await expect(page).toHaveURL('/');
});

test('the last band opens the shop for the chosen car', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const band = page.getByRole('region', { name: 'Tell us the car. We find the part.' });
  await band.getByLabel('Make').selectOption('Toyota');
  await band.getByLabel('Model').selectOption('Corolla');
  await band.getByLabel('Year').selectOption('2018');
  await band.getByRole('button', { name: 'Find my parts' }).click();
  await expect(page).toHaveURL(/\/shop\?make=toyota&model=corolla&year=2018/);
});
