import type { Page } from '@playwright/test';

/** Said by the browser about the computer the tests run on, or about itself, not about our pages. */
const NOT_OURS = [
  // 3D without a graphics card.
  /GPU stall|swiftshader|WebGL.*(?:fallback|deprecated)/i,
  // The browser had a larger copy of the logo from the page before, and used that one.
  /logo-full\.png.* was preloaded using link preload but not used/,
];

/** Collects everything the browser complains about: errors, warnings, scripts that stop, files that do not load. */
export function listenToConsole(page: Page) {
  const problems: string[] = [];
  const where = () => URL.parse(page.url())?.pathname ?? '';
  page.on('console', (message) => {
    if (
      ['error', 'warning'].includes(message.type()) &&
      !NOT_OURS.some((known) => known.test(message.text()))
    )
      problems.push(`${where()} ${message.type()}: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`${where()} stopped: ${error.message}`));
  page.on('response', (answer) => {
    if (answer.status() >= 400) problems.push(`${where()} ${answer.status()}: ${answer.url()}`);
  });
  return problems;
}
