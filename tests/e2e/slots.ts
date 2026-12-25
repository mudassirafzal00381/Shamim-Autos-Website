import { expect, type Locator } from '@playwright/test';

const random = (count: number) => Math.floor(Math.random() * count);

/** Picks a free time at random, so tests running side by side rarely want the same one. */
export async function pickSlot(form: Locator, firstDay = 0) {
  const days = form.locator('[aria-label="Date"] button:not([disabled])');
  await expect(days.first()).toBeVisible();
  const count = await days.count();
  await days.nth(Math.min(count - 1, firstDay + random(Math.max(1, Math.min(8, count - firstDay))))).click();
  const times = form.locator('[aria-label^="Time on"] button:not([disabled])');
  await times.nth(random(await times.count())).click();
}
