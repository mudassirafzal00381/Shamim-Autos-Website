import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page, test } from '@playwright/test';

const isDesktop = (page: Page) => page.viewportSize()!.width >= 1024;

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

async function expectAccessible(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  const found = violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(' | ')}`);
  expect(found, where).toEqual([]);
}

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const PAGES = [
  '/',
  '/shop',
  '/product/rear-brake-shoe-set',
  '/checkout',
  '/services/oil-change',
  '/lookbook',
];

for (const path of PAGES) {
  test(`${path}: fingers can hit everything and text is easy to read`, async ({ page }) => {
    test.skip(page.viewportSize()!.width !== 360, 'Phones have the least room');
    await open(page, path);
    const found = await page.evaluate(() => {
      const shown = (element: Element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return (
          style.visibility !== 'hidden' &&
          Number(style.opacity) > 0 &&
          box.width > 1 &&
          box.height > 1 &&
          !element.closest('[aria-hidden="true"], [inert]')
        );
      };
      const small = [...document.querySelectorAll('a[href], button, select, input, summary')].filter(
        (element) => {
          // A link inside a sentence may be as tall as its line, and a labelled box is as large as its label.
          if (
            element.matches('.sr-only') ||
            !shown(element) ||
            (element.tagName === 'A' && getComputedStyle(element).display === 'inline')
          )
            return false;
          const role = element.getAttribute('role') ?? element.getAttribute('type') ?? '';
          if (/checkbox|radio|switch/.test(role)) return false;
          // A card's title link covers the whole card.
          if (parseFloat(getComputedStyle(element, '::after').height) >= 44) return false;
          const { width, height } = element.getBoundingClientRect();
          return width < 43.5 || height < 43.5;
        },
      );
      const tiny = [...document.querySelectorAll('main p, main li, main dd')].filter((element) => {
        const own = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE);
        const words = own
          .map((node) => node.textContent)
          .join('')
          .trim();
        const size = parseFloat(getComputedStyle(element).fontSize);
        return shown(element) && words !== '' && size < (words.length > 120 ? 16 : 12);
      });
      const name = (element: Element) =>
        (element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 50) ||
        element.outerHTML.slice(0, 80);
      return { small: small.map(name), tiny: tiny.map(name) };
    });
    expect(found).toEqual({ small: [], tiny: [] });
  });
}

test('the first Tab offers to skip to the content', async ({ page }) => {
  await open(page, '/shop');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#content')).toBeFocused();
});

for (const path of ['/', '/product/rear-brake-shoe-set', '/services/oil-change']) {
  test(`${path}: the keyboard reaches everything, with a visible mark`, async ({ page }) => {
    test.skip(![360, 1440].includes(page.viewportSize()!.width), 'Phone and computer layouts');
    test.slow();
    await open(page, path);
    // The page keeps the notes itself: asking it after every key would take minutes.
    await page.evaluate(() => {
      const notes = { stops: 0, unmarked: [] as string[], done: false };
      Object.assign(window, { notes });
      const seen = new Set<Element>();
      const marked = (node: Element | null) => {
        if (!node) return false;
        const style = getComputedStyle(node);
        const outlined = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
        return outlined || style.boxShadow !== 'none';
      };
      document.addEventListener('focusin', ({ target }) => {
        const element = target as Element;
        if (seen.has(element)) return void (notes.done = true);
        seen.add(element);
        notes.stops++;
        // Cards draw the mark around themselves. Read after the short fade of the mark.
        setTimeout(() => {
          if (
            document.activeElement !== element ||
            marked(element) ||
            marked(element.closest('article, label'))
          )
            return;
          notes.unmarked.push((element.getAttribute('aria-label') ?? element.outerHTML).slice(0, 80));
        }, 5);
      });
    });
    type Notes = { stops: number; unmarked: string[]; done: boolean };
    const notes = () => page.evaluate(() => (window as unknown as { notes: Notes }).notes);
    for (let round = 0; round < 12 && !(await notes()).done; round++)
      for (let step = 0; step < 15; step++) await page.keyboard.press('Tab', { delay: 8 });
    const { stops, unmarked } = await notes();
    expect(stops).toBeGreaterThan(25);
    expect(unmarked).toEqual([]);
  });
}

/** Tab stays inside, axe is happy, Escape closes, and the keyboard is back where it was. */
async function expectTrap(page: Page, opener: Locator, dialog: Locator, name: string) {
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  await expectAccessible(page, name);
  for (let step = 0; step < 25; step++) await page.keyboard.press(step % 5 === 4 ? 'Shift+Tab' : 'Tab');
  expect(
    await dialog.evaluate((node) => node.contains(document.activeElement)),
    `${name} keeps the focus`,
  ).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
}

test('panels keep the keyboard inside and give it back', async ({ page }) => {
  test.skip(![360, 1440].includes(page.viewportSize()!.width), 'Phone and computer layouts');
  await open(page, '/shop');
  if (isDesktop(page)) {
    const shop = page.getByRole('button', { name: 'Shop', exact: true });
    await shop.focus();
    await page.keyboard.press('Enter');
    const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Brake System' });
    await expect(link).toBeVisible();
    await expectAccessible(page, 'shop menu');
    await link.focus();
    await page.keyboard.press('Escape');
    await expect(link).toBeHidden();
    await expect(shop).toBeFocused();
  } else {
    for (const [button, title] of [
      ['Open menu', 'Menu'],
      [/^Filters/, 'Filters'],
    ] as const) {
      const opener = page.getByRole('button', { name: button });
      await opener.focus();
      await page.keyboard.press('Enter');
      await expectTrap(page, opener, page.getByRole('dialog', { name: title }), title);
    }
  }
});

test('the cart drawer traps the keyboard and changes are announced', async ({ page }) => {
  test.skip(![360, 1440].includes(page.viewportSize()!.width), 'Phone and computer layouts');
  await open(page, '/product/rear-brake-shoe-set');
  const add = page.getByRole('button', { name: /^Add to cart/ }).first();
  await add.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('1 item in your cart')).toBeAttached();
  await expectTrap(page, add, page.getByRole('dialog', { name: /cart/i }), 'cart');
});

test('a form says what is wrong and moves to it', async ({ page }) => {
  await open(page, '/contact');
  await page.getByRole('button', { name: 'Send message' }).click();
  const name = page.getByRole('textbox', { name: 'Your name' });
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription(/name/i);
  await expectAccessible(page, 'form with errors');
});
