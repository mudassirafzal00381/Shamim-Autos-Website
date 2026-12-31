import type { NextConfig } from 'next';
import { SECURITY_HEADERS, shopPolicy } from './src/config/security';

// Private or endless pages. The pages say "noindex" themselves too; this also covers their redirects and files.
const NOT_FOR_SEARCH = ['admin', 'account', 'cart', 'checkout', 'search', 'order', 'api'];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Nothing on the site is drawn wider than 1920 px, so larger copies would only cost time to make.
    deviceSizes: [420, 640, 828, 1080, 1280, 1536, 1920],
    // A picture never changes under the same address, so its small copies are kept for a month.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' }],
  },
  // The workshop pages closed in December 2026. Old links and search results lead to what the shop sells instead.
  redirects: async () => [
    { source: '/services/oil-change', destination: '/shop/spare-parts/oils-and-lubricants', permanent: true },
    {
      source: '/services/turning',
      destination: '/shop/spare-parts/turned-and-machined-parts',
      permanent: true,
    },
    { source: '/services/decoration', destination: '/shop/decoration', permanent: true },
    { source: '/services', destination: '/shop', permanent: true },
  ],
  headers: async () => [
    { source: '/:path*', headers: SECURITY_HEADERS },
    // The admin has a stricter policy of its own, from src/proxy.ts.
    {
      source: '/:path((?!admin(?:/|$)).*)',
      headers: [{ key: 'Content-Security-Policy', value: shopPolicy() }],
    },
    {
      source: `/:section(${NOT_FOR_SEARCH.join('|')})/:path*`,
      headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
    },
  ],
};

export default nextConfig;
