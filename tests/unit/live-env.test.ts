import { describe, expect, it } from 'vitest';
import { checkEnv } from '../../scripts/live-env';

const secret = (letter: string) => letter.repeat(44);
const good = {
  NEXT_PUBLIC_SITE_URL: 'https://www.example.com',
  DATABASE_URL: 'postgresql://u:p@ep-one-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require',
  DIRECT_URL: 'postgresql://u:p@ep-one.ap-southeast-1.aws.neon.tech/neondb?sslmode=require',
  AUTH_SECRET: secret('a'),
  CRON_SECRET: secret('b'),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'demo',
  CLOUDINARY_API_KEY: '1',
  CLOUDINARY_API_SECRET: '2',
  RESEND_API_KEY: 're_x',
  EMAIL_FROM: 'Shamim Autos <orders@mail.example.com>',
  SEED_DEMO: 'false',
};
const states = (change: Record<string, string | undefined>) =>
  checkEnv({ ...good, ...change })
    .filter((item) => item.state !== 'ok')
    .map((item) => `${item.state} ${item.name}`);

describe('live settings', () => {
  it('accepts a complete set', () => expect(states({})).toEqual([]));

  it.each([
    [{ NEXT_PUBLIC_SITE_URL: 'http://localhost:3000' }, 'fail NEXT_PUBLIC_SITE_URL'],
    [{ NEXT_PUBLIC_SITE_URL: 'www.example.com' }, 'fail NEXT_PUBLIC_SITE_URL'],
    [{ NEXT_PUBLIC_SITE_URL: 'http://www.example.com' }, 'fail NEXT_PUBLIC_SITE_URL'],
    [{ NEXT_PUBLIC_SITE_URL: 'https://www.example.com/' }, 'warn NEXT_PUBLIC_SITE_URL'],
    [{ NEXT_PUBLIC_SITE_URL: 'https://shop.vercel.app' }, 'warn NEXT_PUBLIC_SITE_URL'],
    [{ DATABASE_URL: good.DIRECT_URL }, 'warn DATABASE_URL'],
    [{ DIRECT_URL: good.DATABASE_URL }, 'fail DIRECT_URL'],
    [{ DIRECT_URL: good.DIRECT_URL.replace('ep-one', 'ep-two') }, 'fail DATABASE_URL and DIRECT_URL'],
    [{ AUTH_SECRET: 'short' }, 'fail AUTH_SECRET'],
    [{ CRON_SECRET: good.AUTH_SECRET }, 'fail AUTH_SECRET and CRON_SECRET'],
    [{ CLOUDINARY_API_SECRET: '' }, 'fail CLOUDINARY_API_SECRET'],
    [{ RESEND_API_KEY: 'abc' }, 'fail RESEND_API_KEY'],
    [{ EMAIL_FROM: 'Shamim Autos' }, 'fail EMAIL_FROM'],
    [{ EMAIL_FROM: 'a@resend.dev' }, 'fail EMAIL_FROM'],
    [{ LOCAL_FILES_DIR: '.local' }, 'fail LOCAL_FILES_DIR'],
    [{ SEED_DEMO: undefined }, 'warn SEED_DEMO'],
  ])('notices %o', (change, expected) => expect(states(change)).toEqual([expected]));

  it('never repeats a secret', () => {
    const text = JSON.stringify(checkEnv({ ...good, AUTH_SECRET: 'hunter2', DATABASE_URL: 'pass-word' }));
    expect(text).not.toMatch(/hunter2|pass-word/);
  });
});
