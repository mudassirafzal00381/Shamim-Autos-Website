// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { adminPolicy, SECURITY_HEADERS, shopPolicy } from '@/config/security';
import { safeNext } from '@/lib/safe-next';
import { isCommonPassword, passwordField } from '@/schemas/account';
import { passwordSchema } from '@/schemas/admin-staff';
import { db } from '@/server/db';
import {
  detectPicture,
  imageSize,
  isPrivateAddress,
  storeImageFromUrl,
  storePublicImage,
} from '@/server/private-files';
import { allowRequest, clearRequests } from '@/server/rate-limit';
import { checkKey, signKey } from '@/server/signed-keys';

let visitor = '203.0.113.1';
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': visitor }) }));
afterEach(() => vi.unstubAllGlobals());

const png = (width: number, height: number) => {
  const bytes = Buffer.alloc(32);
  Buffer.from('89504e470d0a1a0a', 'hex').copy(bytes);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
};

describe('uploads', () => {
  it('goes by what a file contains, not by its name', () => {
    expect(detectPicture(png(800, 600))?.mime).toBe('image/png');
    expect(imageSize(png(800, 600))).toEqual({ width: 800, height: 600 });
    for (const text of [
      '%PDF-1.7 receipt',
      '<svg xmlns="http://www.w3.org/2000/svg">',
      '<script>alert(1)</script>',
      'GIF89a',
      '',
    ])
      expect(detectPicture(Buffer.from(text)), text).toBeNull();
  });

  it('refuses a picture start without a picture, and one that would unpack to something huge', () => {
    expect(detectPicture(Buffer.from([0xff, 0xd8, 0xff]))).toBeNull();
    expect(detectPicture(png(0, 600))).toBeNull();
    expect(detectPicture(png(60_000, 60_000))).toBeNull();
  });

  it('never stores anything else', async () => {
    await expect(
      storePublicImage('products', Buffer.from('%PDF-1.7'), { width: 1, height: 1 }),
    ).rejects.toThrow('Unsupported');
  });
});

describe('pictures from links in an import file', () => {
  it('knows private addresses', () => {
    for (const address of [
      '127.0.0.1',
      '10.1.2.3',
      '172.16.0.1',
      '192.168.1.1',
      '169.254.169.254',
      '100.64.0.1',
      '0.0.0.0',
      '::1',
      'fd00::1',
      'fe80::1',
      '::ffff:127.0.0.1',
    ])
      expect(isPrivateAddress(address), address).toBe(true);
    for (const address of ['8.8.8.8', '172.32.0.1', '2606:4700::1111'])
      expect(isPrivateAddress(address), address).toBe(false);
  });

  it('does not call them, directly or after a redirect', async () => {
    const calls = vi.fn(
      async () =>
        new Response(null, { status: 302, headers: { location: 'https://169.254.169.254/latest' } }),
    );
    vi.stubGlobal('fetch', calls);
    for (const link of [
      'http://8.8.8.8/a.png',
      'https://127.0.0.1/a.png',
      'https://[::1]/a.png',
      'https://8.8.8.8:8443/a.png',
      'https://localhost/a.png',
    ])
      await expect(storeImageFromUrl('products', link), link).rejects.toThrow('Only public');
    expect(calls).not.toHaveBeenCalled();
    await expect(storeImageFromUrl('products', 'https://8.8.8.8/a.png')).rejects.toThrow('Only public');
    expect(calls).toHaveBeenCalledTimes(1);
  });

  it('stops reading at 5 MB', async () => {
    vi.stubGlobal('fetch', async () => new Response(new Uint8Array(5 * 1024 * 1024 + 1)));
    await expect(storeImageFromUrl('products', 'https://8.8.8.8/a.png')).rejects.toThrow('over 5 MB');
  });
});

describe('passwords', () => {
  it('refuses the ones people try first', () => {
    for (const password of [
      'password123',
      'Pakistan1947',
      '12345678',
      '87654321',
      'aaaaaaaa',
      'abcabcabc',
      'corolla2018',
      'short',
    ])
      expect(passwordField.safeParse(password).success, password).toBe(false);
    for (const password of ['test-4821930571', 'blue mango river', 'kq7m-3xpa-9tzw'])
      expect(passwordField.safeParse(password).success, password).toBe(true);
    expect(isCommonPassword('admin123')).toBe(true);
  });

  it('asks more of staff', () => {
    const ok = (next: string) => passwordSchema.safeParse({ current: 'x', next, repeat: next }).success;
    expect(ok('kq7m-3xpa-9tzw')).toBe(true);
    for (const weak of ['short1', 'onlylettershere', '83920174652', 'password12345', `a1${'x'.repeat(80)}`])
      expect(ok(weak), weak).toBe(false);
  });
});

describe('private links', () => {
  it('open one thing only', () => {
    vi.stubEnv('AUTH_SECRET', 'test-secret');
    const key = signKey('proof', 'order-1');
    expect(checkKey('proof', 'order-1', key)).toBe(true);
    expect(checkKey('order', 'order-1', key)).toBe(false);
    expect(checkKey('proof', 'order-2', key)).toBe(false);
    for (const bad of ['', null, undefined, [key], `${key}x`])
      expect(checkKey('proof', 'order-1', bad)).toBe(false);
    vi.unstubAllEnvs();
  });

  it('never lead to another site after signing in', () => {
    for (const next of ['//evil.example', 'https://evil.example', '/\\evil.example', 'javascript:alert(1)'])
      expect(safeNext(next, '/account'), next).toBe('/account');
    expect(safeNext('/checkout', '/account')).toBe('/checkout');
  });
});

describe('security headers', () => {
  const rules = (text: string) =>
    Object.fromEntries(text.split('; ').map((rule) => [rule.split(' ')[0], rule]));

  it('names every place the shop may load from', () => {
    const shop = rules(shopPolicy());
    expect(shop['default-src']).toBe("default-src 'self'");
    expect(shop['frame-ancestors']).toBe("frame-ancestors 'none'");
    expect(shop['object-src']).toBe("object-src 'none'");
    expect(shop['script-src']).not.toMatch(/\*|unsafe-eval|https:(?!\/\/)/);
    expect(shop['img-src']).toContain('https://res.cloudinary.com');
  });

  it('lets the admin run only its own scripts', () => {
    const scripts = rules(adminPolicy('abc', 'sha256-x'))['script-src'];
    expect(scripts).toContain("'nonce-abc'");
    expect(scripts).not.toMatch(/unsafe|google|facebook/);
  });

  it('includes the rest', () => {
    expect(SECURITY_HEADERS.map(({ key }) => key)).toEqual(
      expect.arrayContaining([
        'X-Frame-Options',
        'Referrer-Policy',
        'Permissions-Policy',
        'Strict-Transport-Security',
      ]),
    );
  });
});

describe.skipIf(!process.env.DATABASE_URL)('limits in the database', () => {
  it('locks one account after too many wrong passwords, from any address', async () => {
    const account = `test-${randomUUID()}`;
    const tries: boolean[] = [];
    for (let i = 0; i < 9; i++) {
      visitor = `203.0.113.${i}`;
      tries.push(await allowRequest('login', account));
    }
    expect(tries).toEqual([...Array(8).fill(true), false]);
    expect(await allowRequest('login', `other-${account}`)).toBe(true);
    // The right password starts the count again.
    await clearRequests('login', account);
    expect(await allowRequest('login', account)).toBe(true);
    await clearRequests('login', account);
    await clearRequests('login', `other-${account}`);
  });

  it('locks a staff account sooner, and counts every try when they come at once', async () => {
    const account = `test-${randomUUID()}`;
    const answers = await Promise.all(Array.from({ length: 12 }, () => allowRequest('admin-login', account)));
    expect(answers.filter(Boolean)).toHaveLength(6);
    await clearRequests('admin-login', account);
  });

  it('keeps no address of a visitor', async () => {
    visitor = '198.51.100.77';
    await allowRequest('contact');
    expect(await db().rateLimit.count({ where: { key: { contains: '198.51' } } })).toBe(0);
  });
});
