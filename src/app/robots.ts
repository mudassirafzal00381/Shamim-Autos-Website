import type { MetadataRoute } from 'next';
import { site } from '@/config/site';

// Private pages (admin, account, cart, checkout, search results) are not listed here on purpose. They carry a
// "noindex" mark, which search engines can only obey if they are allowed to read it. See next.config.ts.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: new URL('/sitemap.xml', site.url).toString(),
  };
}
