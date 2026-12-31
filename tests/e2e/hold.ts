import { expect, type Locator } from '@playwright/test';

/** Presses a HoldButton for as long as it asks. */
export async function hold(button: Locator) {
  // It answers only once the page's script is ready, and never while it is busy.
  await expect(button).toBeEnabled();
  await button.scrollIntoViewIfNeeded();
  await button.click({ delay: 1200 });
}
