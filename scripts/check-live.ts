/**
 * Checks that the live site is ready: settings, database, email, picture upload and admin sign-in.
 *
 *   pnpm check:live                 everything, with the values in .env
 *   pnpm check:live --no-email      without sending the test email (also: --no-upload, --no-login, --no-site)
 *   pnpm check:live --site <url>    another address than NEXT_PUBLIC_SITE_URL, for example the vercel.app one
 *
 * It sends one email to ADMIN_EMAIL, uploads two tiny pictures and deletes them again, and signs in to the
 * admin once. It changes nothing in the shop. How to use it: DEPLOYMENT.md
 */
import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { parseArgs } from 'node:util';
import { createElement } from 'react';
import { checkEnv, type Finding } from './live-env';

// The server modules refuse to load outside Next.js. This script is server code too, so let them.
registerHooks({
  resolve: (specifier, context, next) =>
    specifier === 'server-only'
      ? { url: 'data:text/javascript,', shortCircuit: true }
      : next(specifier, context),
});

const { values: options } = parseArgs({
  options: {
    site: { type: 'string' },
    'no-email': { type: 'boolean' },
    'no-upload': { type: 'boolean' },
    'no-login': { type: 'boolean' },
    'no-site': { type: 'boolean' },
  },
});
const env = process.env;
const SITE = (options.site ?? env.NEXT_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');

const count = { ok: 0, warn: 0, fail: 0, skip: 0 };
const SIGN = { ok: '  OK    ', warn: '  LOOK  ', fail: '  FAIL  ', skip: '  -     ' };
function say(state: keyof typeof count, name: string, note = '') {
  count[state]++;
  console.log(`${SIGN[state]}${name}${note ? `: ${note}` : ''}`);
}
/** The reason only. Error texts from the database driver can hold the address, so passwords are taken out. */
const reason = (error: unknown) =>
  (error instanceof Error ? error.message : String(error))
    .replace(/\/\/[^@\s/]+@/g, '//***@')
    .replace(/\s+/g, ' ')
    .slice(0, 240);

/** Runs one part. A part that breaks is one failure, and the next part still runs. */
async function part(title: string, run: () => Promise<void> | void) {
  console.log(`\n${title}`);
  try {
    await run();
  } catch (error) {
    say('fail', title, reason(error));
  }
}

const { db } = await import('../src/server/db');

async function database() {
  const { PrismaPg } = await import('@prisma/adapter-pg');
  const { PrismaClient } = await import('../src/generated/prisma/client');
  await db().$queryRaw`select 1`;
  const started = performance.now();
  await db().$queryRaw`select 1`;
  say('ok', "The site's connection", `answers in ${Math.round(performance.now() - started)} ms from here`);

  const direct = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DIRECT_URL }) });
  try {
    const rows = await direct.$queryRaw<{ name: string }[]>`
      select migration_name as name from "_prisma_migrations" where finished_at is not null and rolled_back_at is null`;
    say('ok', 'The direct connection');
    const done = new Set(rows.map((row) => row.name));
    const missing = readdirSync('prisma/migrations', { withFileTypes: true })
      .filter((item) => item.isDirectory() && !done.has(item.name))
      .map((item) => item.name);
    if (missing.length) say('fail', 'Tables', `run pnpm db:deploy. Missing: ${missing.join(', ')}`);
    else say('ok', 'Tables', `all ${done.size} migrations are in`);
  } finally {
    await direct.$disconnect();
  }
}

/** Sample values that must not meet a real customer, and things only the owner can fill in. */
async function shopData() {
  const { getSetting } = await import('../src/server/settings');
  const { demoCounts } = await import('../src/server/admin/demo');
  const active = { isActive: true };
  const [owners, demo, accounts, zones, coupons, hours, policies, products, store, payments] =
    await Promise.all([
      db().user.findMany({ where: { role: 'OWNER', ...active }, select: { totpEnabledAt: true } }),
      demoCounts(),
      db().paymentAccount.findMany({ where: active, select: { method: true, title: true } }),
      db().shippingZone.findMany({ where: active, select: { name: true, isDefault: true } }),
      db().coupon.count({ where: { ...active, code: { startsWith: 'SAMPLE' } } }),
      db().slotRule.count({ where: active }),
      db().contentBlock.findMany({ where: { type: 'policy' }, select: { title: true, data: true } }),
      db().product.count({ where: { status: 'ACTIVE', deletedAt: null, isDemo: false } }),
      getSetting('store'),
      getSetting('payments'),
    ]);

  if (!owners.length)
    say('fail', 'Owner account', 'there is none. Fill in ADMIN_… in .env and run pnpm db:seed');
  else if (owners.some((owner) => !owner.totpEnabledAt))
    say('warn', 'Two-step sign-in', 'is off for an owner. Switch it on under Sign-in security.');
  else say('ok', 'Owner account', 'with two-step sign-in');

  if (accounts.some((account) => account.title.includes('SAMPLE')))
    say(
      'fail',
      'Payment accounts',
      'SAMPLE accounts are shown to customers. Replace them under Payment settings.',
    );
  const without = (['JAZZCASH', 'EASYPAISA', 'BANK_TRANSFER'] as const).filter(
    (method) => payments[method].enabled && !accounts.some((account) => account.method === method),
  );
  if (without.length)
    say(
      'warn',
      'Payment accounts',
      `none for ${without.join(', ')}. Add one, or switch that way to pay off.`,
    );
  else if (!accounts.some((account) => account.title.includes('SAMPLE'))) say('ok', 'Payment accounts');

  if (!zones.length)
    say('fail', 'Delivery', 'there are no zones, so nobody can order by courier. See Shipping.');
  else if (zones.some((zone) => zone.name.includes('(sample)')))
    say('fail', 'Delivery', 'sample zones and prices are in use. Set your own under Shipping.');
  else if (!zones.some((zone) => zone.isDefault))
    say('warn', 'Delivery', 'no zone covers the cities that are not listed.');
  else say('ok', 'Delivery', `${zones.length} zones`);

  if (coupons)
    say('fail', 'Coupons', `${coupons} SAMPLE codes give real discounts. Delete them under Coupons.`);
  const samples = Object.values(demo).reduce((sum, number) => sum + number, 0);
  if (samples) say('warn', 'Demo data', `${samples} sample records. Remove them under Demo data.`);
  else say('ok', 'No demo data');
  if (products) say('ok', 'Products', `${products} published`);
  else say('warn', 'Products', 'none of your own are published yet.');
  if (!hours)
    say('warn', 'Booking hours', 'are empty, so nobody can book. See Bookings, Hours and closed days.');
  const drafts = policies.filter((item) => (item.data as { needsReview?: boolean } | null)?.needsReview);
  if (drafts.length)
    say('warn', 'Policies', `not reviewed yet: ${drafts.map((item) => item.title ?? '?').join(', ')}`);
  if (!store.address) say('warn', 'Shop address', 'is empty. See Settings, Store details.');
  if (store.maintenance) say('warn', 'Maintenance mode', 'is on: customers cannot see the shop.');
}

async function email() {
  if (options['no-email']) return say('skip', 'Not sent, as you asked');
  const to = env.ADMIN_EMAIL?.trim();
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM || !to)
    return say('fail', 'Not sent', 'RESEND_API_KEY, EMAIL_FROM and ADMIN_EMAIL are all needed.');
  const { sendEmail } = await import('../src/server/email');
  const { NoticeEmail } = await import('../src/emails/BookingEmail');
  const text = 'This is a test from the live check. If you can read it, order emails work.';
  const sent = await sendEmail({
    to,
    subject: 'Shamim Autos: email works',
    body: createElement(NoticeEmail, {
      title: 'Email works',
      lines: [],
      text,
      link: SITE,
      linkLabel: 'Open the site',
    }),
  });
  if (!sent) return say('fail', 'Test email', 'Resend refused it. The reason is in the lines above.');
  say('ok', 'Test email', `sent to ${to}. Check that it arrived, and not in spam.`);

  const { resolveTxt } = await import('node:dns/promises');
  const domain = env.EMAIL_FROM.split('@').pop()!.replace(/>.*$/, '').trim();
  const parts = domain.split('.');
  const names = parts.map((_, index) => parts.slice(index).join('.')).filter((name) => name.includes('.'));
  const records = await Promise.all(names.map((name) => resolveTxt(`_dmarc.${name}`).catch(() => [])));
  if (records.flat(2).some((text) => text.startsWith('v=DMARC1'))) say('ok', 'DMARC record');
  else
    say(
      'warn',
      'DMARC record',
      'not found. Without it, more emails land in spam. See DEPLOYMENT.md, part 5.',
    );
}

const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

async function deletePicture(id: string, type: 'upload' | 'authenticated') {
  const params = { public_id: id, timestamp: String(Math.floor(Date.now() / 1000)), type };
  // Cloudinary signs the values in alphabetical order, followed by the secret.
  const text = `public_id=${id}&timestamp=${params.timestamp}&type=${type}${env.CLOUDINARY_API_SECRET}`;
  const body = new URLSearchParams({
    ...params,
    api_key: env.CLOUDINARY_API_KEY!,
    signature: createHash('sha1').update(text).digest('hex'),
  });
  const cloud = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const answer = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, {
    method: 'POST',
    body,
  });
  const { result } = (await answer.json().catch(() => ({}))) as { result?: string };
  if (result !== 'ok') say('warn', 'Clean-up', `delete ${id} by hand in Cloudinary.`);
}

async function upload() {
  if (options['no-upload']) return say('skip', 'Not tried, as you asked');
  if (!env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET)
    return say('fail', 'Not tried', 'the three Cloudinary values are needed.');
  const { privateFileUrl, storePrivateFile, storePublicImage } = await import('../src/server/private-files');

  const picture = await storePublicImage('content', PIXEL, { width: 1, height: 1 }, 'live check');
  try {
    const shown = await fetch(picture.url);
    if (shown.ok) say('ok', 'Shop picture', 'uploaded and shown');
    else say('fail', 'Shop picture', `uploaded, but its address answers ${shown.status}`);
  } finally {
    await deletePicture(picture.cloudinaryId!, 'upload');
  }

  const file = await storePrivateFile('payment-proofs', PIXEL);
  const id = file.replace(/\.[^.]+$/, '');
  try {
    const cloud = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const [staff, stranger] = await Promise.all([
      fetch(privateFileUrl(file)),
      fetch(`https://res.cloudinary.com/${cloud}/image/authenticated/${file}`),
    ]);
    if (!staff.ok) say('fail', 'Payment screenshot', `staff cannot open it (${staff.status})`);
    else if (stranger.ok) say('fail', 'Payment screenshot', 'anyone with the address can open it');
    else say('ok', 'Payment screenshot', 'staff can open it, strangers cannot');
  } finally {
    await deletePicture(id, 'authenticated');
  }
}

async function site() {
  if (options['no-site']) return say('skip', 'Not checked, as you asked');
  const base = URL.parse(SITE);
  if (!base) return say('fail', 'Not checked', 'NEXT_PUBLIC_SITE_URL is missing.');
  const live = base.protocol === 'https:';
  const get = (path: string) => fetch(new URL(path, base), { redirect: 'manual' });

  const home = await get('/');
  if (home.status !== 200) return say('fail', SITE, `answers ${home.status}, not 200`);
  say('ok', SITE, 'opens');
  const html = await home.text();
  if (!html.includes('Shamim Autos')) say('fail', 'Home page', 'this is another website.');

  const missing = ['content-security-policy', 'strict-transport-security', 'x-frame-options'].filter(
    (name) => !home.headers.has(name),
  );
  if (missing.length) say('fail', 'Security headers', `missing: ${missing.join(', ')}`);
  else say('ok', 'Security headers');

  const map = await (await get('/sitemap.xml')).text();
  const first = /<loc>([^<]+)<\/loc>/.exec(map)?.[1];
  if (first && URL.parse(first)?.host === base.host) say('ok', 'Sitemap', 'uses this address');
  else
    say('fail', 'Sitemap', `uses ${first ?? 'nothing'}. Set NEXT_PUBLIC_SITE_URL in Vercel, then redeploy.`);

  const job = await get('/api/cron/hourly');
  if (job.status === 401) say('ok', 'Scheduled job', 'is closed to strangers');
  else say('fail', 'Scheduled job', `answers ${job.status} to strangers instead of 401`);

  if (!live) return say('skip', 'https and www', 'this address has no https');
  const other = base.hostname.startsWith('www.') ? base.hostname.slice(4) : `www.${base.hostname}`;
  const starts = [`http://${base.host}/`];
  if (!base.hostname.endsWith('.vercel.app')) starts.push(`https://${other}/`);
  for (const start of starts) {
    const end = await fetch(start).catch(() => null);
    if (end && URL.parse(end.url)?.origin === base.origin) say('ok', start, 'leads to the site');
    else say('fail', start, end ? `ends at ${end.url}` : 'does not answer. See DEPLOYMENT.md, part 7.');
  }
}

async function login() {
  if (options['no-login']) return say('skip', 'Not tried, as you asked');
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD)
    return say('skip', 'Not tried', `ADMIN_PASSWORD is empty. Sign in yourself at ${SITE}/admin`);
  const { chromium } = await import('@playwright/test');
  // Edge is on every Windows computer. Playwright's own browser is the second choice.
  const browser = await chromium
    .launch({ channel: 'msedge' })
    .catch(() => chromium.launch())
    .catch(() => null);
  if (!browser) return say('skip', 'Not tried', `no browser found. Sign in yourself at ${SITE}/admin`);
  try {
    const page = await browser.newPage();
    await page.goto(`${SITE}/admin/login`);
    await page.getByLabel('Email or mobile number').fill(env.ADMIN_EMAIL);
    await page.getByLabel('Password').fill(env.ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    const inside = page.waitForURL((address) => address.pathname === '/admin').then(() => 'inside');
    const code = page
      .getByLabel('Code')
      .waitFor()
      .then(() => 'code');
    const refused = page
      .getByRole('main')
      .getByRole('alert')
      .first()
      .waitFor()
      .then(() => 'refused');
    const result = await Promise.any([inside, code, refused]).catch(() => 'nothing');
    // The ones that lost the race end when the browser closes.
    for (const promise of [inside, code, refused]) promise.catch(() => {});
    if (result === 'code') return say('ok', 'Admin sign-in', 'the password works; the code step comes next');
    if (result !== 'inside')
      return say(
        'fail',
        'Admin sign-in',
        'refused. If you changed the password, update ADMIN_PASSWORD or empty it.',
      );
    say('ok', 'Admin sign-in', 'works');

    const cookie = (await page.context().cookies()).find((item) => item.name.endsWith('sa-admin'));
    const tokenHash = createHash('sha256')
      .update(cookie?.value ?? '')
      .digest('hex');
    const { count: ended } = await db().adminSession.deleteMany({ where: { tokenHash } });
    if (ended) say('ok', 'Same database', 'the site and .env use the same one');
    else say('fail', 'Same database', 'the site uses another database than .env. Compare with Vercel.');
  } finally {
    await browser.close();
  }
}

console.log(`Live check for ${SITE || '(no address)'}`);
await part('1. Settings in .env', () =>
  checkEnv(env).forEach(({ state, name, note }: Finding) => say(state, name, note)),
);
await part('2. Database', database);
await part('3. Shop data', shopData);
await part('4. Email', email);
await part('5. Pictures', upload);
await part('6. Site', site);
await part('7. Admin sign-in', login);
await db()
  .$disconnect()
  .catch(() => {});

console.log(`\n${count.ok} fine, ${count.warn} to look at, ${count.fail} to fix, ${count.skip} not checked.`);
console.log(
  count.fail
    ? 'Not ready yet. Fix the lines marked FAIL and run it again.'
    : 'Nothing is broken. Read the lines marked LOOK before you open the shop.',
);
process.exit(count.fail ? 1 : 0);
