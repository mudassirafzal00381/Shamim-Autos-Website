// Photographs the modelled parts in scripts/studio and saves them in public/placeholders.
// Run with: pnpm demo:pictures            every picture
//           pnpm demo:pictures piston     only the files whose name contains "piston"
//           pnpm demo:pictures --missing  only the files that are not there yet
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { SHOTS } from './studio/shots.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const only = process.argv.slice(2).filter((word) => !word.startsWith('--'));
const draft = process.argv.includes('--draft');
const missing = process.argv.includes('--missing');
const target = process.env.STUDIO_OUT ?? path.join(root, 'public/placeholders');

const browser = await chromium.launch({
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
page.on('console', (message) => message.type() === 'error' && console.error(message.text()));
page.on('pageerror', (error) => console.error(error.message));
await page.route('http://studio.test/**', async (route) => {
  const name = new URL(route.request().url()).pathname;
  const file = name.startsWith('/three/')
    ? path.join(root, 'node_modules/three', name.slice(7))
    : name.endsWith('.woff2')
      ? path.join(root, 'scripts/fonts', name)
      : path.join(root, 'scripts', name);
  try {
    await route.fulfill({
      body: await readFile(file),
      contentType: TYPES[path.extname(file)] ?? 'text/plain',
    });
  } catch {
    await route.fulfill({ status: 404, body: '' });
  }
});
await page.goto('http://studio.test/studio/studio.html');
await page.waitForFunction('window.studioReady', null, { timeout: 20_000 });

const started = Date.now();
let count = 0;
for (const [name, shot] of Object.entries(SHOTS)) {
  if (only.length && !only.some((word) => name.includes(word))) continue;
  // Pictures the shop itself uses go beside the logo; the rest are stand-ins for photos.
  const file = path.join(name.startsWith('brand/') ? path.join(root, 'public') : target, `${name}.webp`);
  if (missing && existsSync(file)) continue;
  const scale = draft ? 0.5 : 1;
  const picture = await page.evaluate((options) => window.shoot(options), {
    ...shot,
    width: Math.round(shot.width * scale),
    height: Math.round(shot.height * scale),
    samples: draft ? 16 : (shot.samples ?? 56),
  });
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(
    file,
    await sharp(Buffer.from(picture.split(',')[1], 'base64'))
      .webp({ quality: 84 })
      .toBuffer(),
  );
  count += 1;
}
console.log(`Took ${count} pictures in ${Math.round((Date.now() - started) / 1000)} s.`);
await browser.close();
