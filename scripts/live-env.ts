// The first part of `pnpm check:live`: are the values in .env complete and fit for the live site?
// Pure, so tests/unit/live-env.test.ts can try every mistake.

export type Finding = { state: 'ok' | 'warn' | 'fail'; name: string; note?: string };

const LOCAL = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/;

const url = (value: string | undefined) => (value ? URL.parse(value) : null);

/** The database's address without the part that differs between Neon's pooled and direct connections. */
const databaseOf = (address: URL) => `${address.hostname.replace('-pooler.', '.')}${address.pathname}`;

export function checkEnv(env: Record<string, string | undefined>): Finding[] {
  const found: Finding[] = [];
  const add = (state: Finding['state'], name: string, note?: string) => found.push({ state, name, note });
  const need = (name: string, why: string) => {
    if (env[name]?.trim()) return true;
    add('fail', name, `is empty. ${why}`);
    return false;
  };

  if (need('NEXT_PUBLIC_SITE_URL', 'Links in emails and Google use it.')) {
    const site = url(env.NEXT_PUBLIC_SITE_URL);
    if (!site)
      add('fail', 'NEXT_PUBLIC_SITE_URL', 'is not a web address. Write it like https://www.example.com');
    else if (LOCAL.test(site.host)) add('fail', 'NEXT_PUBLIC_SITE_URL', 'still points to this computer.');
    else if (site.protocol !== 'https:') add('fail', 'NEXT_PUBLIC_SITE_URL', 'must start with https://');
    else if (site.pathname !== '/' || env.NEXT_PUBLIC_SITE_URL!.trim().endsWith('/'))
      add('warn', 'NEXT_PUBLIC_SITE_URL', 'should be the domain only, without a slash at the end.');
    else if (site.hostname.endsWith('.vercel.app'))
      add('warn', 'NEXT_PUBLIC_SITE_URL', 'is the Vercel address. Change it once your own domain works.');
    else add('ok', 'NEXT_PUBLIC_SITE_URL', site.origin);
  }

  const pooled = need('DATABASE_URL', 'The site cannot start without it.') ? url(env.DATABASE_URL) : null;
  const direct = need('DIRECT_URL', 'Migrations and backups use it.') ? url(env.DIRECT_URL) : null;
  if (env.DATABASE_URL && !pooled)
    add('fail', 'DATABASE_URL', 'is not a database address. Copy it again from Neon.');
  if (env.DIRECT_URL && !direct)
    add('fail', 'DIRECT_URL', 'is not a database address. Copy it again from Neon.');
  if (pooled) {
    if (LOCAL.test(pooled.host)) add('fail', 'DATABASE_URL', 'points to this computer, not to Neon.');
    else if (!pooled.hostname.includes('-pooler.'))
      add('warn', 'DATABASE_URL', 'has no "-pooler". In Neon, copy it with Connection pooling switched on.');
    else add('ok', 'DATABASE_URL', 'pooled');
  }
  if (direct) {
    if (direct.hostname.includes('-pooler.'))
      add('fail', 'DIRECT_URL', 'has "-pooler". In Neon, copy it with Connection pooling switched off.');
    else if (!LOCAL.test(direct.host)) add('ok', 'DIRECT_URL', 'direct');
  }
  if (pooled && direct && databaseOf(pooled) !== databaseOf(direct))
    add('fail', 'DATABASE_URL and DIRECT_URL', 'belong to two different databases or branches.');

  for (const [name, why] of [
    ['AUTH_SECRET', 'Sign-in and order links need it.'],
    ['CRON_SECRET', 'Booking reminders and sale dates need it.'],
  ] as const) {
    if (!need(name, why)) continue;
    const value = env[name]!;
    if (value.length < 32) add('fail', name, 'is too short. Make a new random one, 32 characters or more.');
    else if (name === 'CRON_SECRET' && !/^[\w-]+$/.test(value))
      add('fail', name, 'may only have letters, numbers, - and _.');
    else add('ok', name);
  }
  if (env.AUTH_SECRET && env.AUTH_SECRET === env.CRON_SECRET)
    add('fail', 'AUTH_SECRET and CRON_SECRET', 'are the same. Make a different one for each.');

  const cloudinary = ['NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
  if (cloudinary.map((name) => need(name, 'Pictures cannot be uploaded without it.')).every(Boolean))
    add('ok', 'Cloudinary keys');

  if (need('RESEND_API_KEY', 'No email is sent without it.')) {
    if (env.RESEND_API_KEY!.startsWith('re_')) add('ok', 'RESEND_API_KEY');
    else add('fail', 'RESEND_API_KEY', 'does not look like a Resend key. They start with re_');
  }
  if (need('EMAIL_FROM', 'No email is sent without it.')) {
    const address = /^(?:[^<>]+<)?([^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>?$/.exec(env.EMAIL_FROM!.trim())?.[1];
    if (!address) add('fail', 'EMAIL_FROM', 'should look like: Shamim Autos <orders@mail.example.com>');
    else if (address.endsWith('@resend.dev'))
      add('fail', 'EMAIL_FROM', "is Resend's test address, which reaches only you. Use your own domain.");
    else add('ok', 'EMAIL_FROM', address);
  }

  if (env.LOCAL_FILES_DIR)
    add('fail', 'LOCAL_FILES_DIR', 'is for testing only. Remove it here and in Vercel.');
  if (env.SEED_DEMO !== 'false')
    add('warn', 'SEED_DEMO', 'is not "false". Running the seed would add the sample products again.');
  return found;
}
