// Security headers, used by next.config.ts and by src/proxy.ts. Relative imports only: next.config.ts loads this
// file before the "@/" shortcut works.

const GOOGLE = 'https://www.googletagmanager.com';
const GOOGLE_DATA = 'https://*.google-analytics.com https://*.analytics.google.com';
const META = 'https://connect.facebook.net';
const META_DATA = 'https://www.facebook.com';
const CLOUDINARY = 'https://res.cloudinary.com';

type PolicyOptions = {
  /** What scripts may run besides the site's own files. */
  scripts: string;
  development?: boolean;
  /** Vercel's comment toolbar, which it adds to preview addresses only. */
  preview?: boolean;
  /** Turns any http:// address into https://. Not on a computer running the site itself, which has no https. */
  https?: boolean;
};

/** What a page may load, and from where. Everything not named here is refused by the browser. */
function policy({ scripts, development, preview, https }: PolicyOptions): string {
  const toolbar = preview ? ' https://vercel.live' : '';
  return [
    "default-src 'self'",
    `script-src 'self' ${scripts}${development ? " 'unsafe-eval'" : ''}${toolbar}`,
    `style-src 'self' 'unsafe-inline'${toolbar}`,
    // api.cloudinary.com serves staff the private payment screenshots.
    `img-src 'self' data: blob: ${CLOUDINARY} https://api.cloudinary.com ${GOOGLE} ${GOOGLE_DATA} ${META_DATA}${toolbar}`,
    `font-src 'self'${toolbar}`,
    `media-src 'self' blob: ${CLOUDINARY}`,
    `connect-src 'self' ${GOOGLE} ${GOOGLE_DATA} ${META} ${META_DATA}${development ? ' ws:' : ''}${toolbar}`,
    // The map on the contact page.
    `frame-src https://www.google.com${toolbar}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
}

const where = () => ({
  development: process.env.NODE_ENV === 'development',
  preview: process.env.VERCEL_ENV === 'preview',
  https: Boolean(process.env.VERCEL),
});

/**
 * The shop. Its pages are stored and sent to everyone, so they cannot carry a one-time code for each inline
 * script; Next's own inline scripts therefore need 'unsafe-inline'. Other sites' scripts stay blocked.
 */
export const shopPolicy = () => policy({ ...where(), scripts: `'unsafe-inline' ${GOOGLE} ${META}` });

/** The admin, made fresh for each visit: only scripts that carry this visit's code run. No statistics. */
export const adminPolicy = (nonce: string, inlineHash: string) =>
  policy({ ...where(), scripts: `'nonce-${nonce}' '${inlineHash}' 'strict-dynamic'` });

export const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  // Two years. Browsers ignore it on addresses without https, such as localhost.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];
