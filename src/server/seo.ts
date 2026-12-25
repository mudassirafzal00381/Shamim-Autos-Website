import 'server-only';
import { cache } from 'react';
import { BLOG_CATEGORIES } from '@/lib/content';
import { db } from './db';
import { getStoreInfo } from './store-info';

const ON_SALE = {
  status: 'ACTIVE',
  deletedAt: null,
  isDemo: false,
  variants: { some: { isActive: true } },
} as const;

/** Cheapest and dearest item on sale, for the shop's price range. Null while there are only demo products. */
export const getPriceRange = cache(async () => {
  const { _min, _max } = await db().productVariant.aggregate({
    where: { isActive: true, product: { status: 'ACTIVE', deletedAt: null, isDemo: false } },
    _min: { pricePaisa: true },
    _max: { pricePaisa: true },
  });
  return _min.pricePaisa !== null && _max.pricePaisa !== null
    ? { min: _min.pricePaisa, max: _max.pricePaisa }
    : null;
});

export type SitemapEntry = { path: string; updatedAt?: Date; images?: string[] };

const newest = (dates: Date[]) =>
  dates.length ? new Date(Math.max(...dates.map((date) => date.getTime()))) : undefined;

/** Every public page search engines should know. Demo products and sample looks are left out: they are not real. */
export async function sitemapEntries(now = new Date()): Promise<SitemapEntry[]> {
  // While the shop is in maintenance every page shows a notice, which is not worth listing.
  if ((await getStoreInfo()).maintenance) return [{ path: '/' }];
  const [products, categories, posts, policies, looks, services, faqs, blocks, gallery] = await Promise.all([
    db().product.findMany({
      where: { ...ON_SALE, category: { isActive: true } },
      orderBy: { updatedAt: 'desc' },
      take: 40_000,
      select: {
        slug: true,
        updatedAt: true,
        images: { orderBy: { sortOrder: 'asc' }, take: 5, select: { url: true } },
      },
    }),
    db().category.findMany({
      where: { isActive: true },
      orderBy: { path: 'asc' },
      select: { path: true, updatedAt: true },
    }),
    db().blogPost.findMany({
      where: { status: 'PUBLISHED', publishedAt: { lte: now } },
      orderBy: { publishedAt: 'desc' },
      select: { slug: true, category: true, updatedAt: true, coverUrl: true },
    }),
    db().contentBlock.findMany({
      where: { key: { startsWith: 'policy:' }, isPublished: true },
      select: { key: true, updatedAt: true },
    }),
    db().lookbookItem.findMany({
      where: { status: 'PUBLISHED', isDemo: false },
      select: { slug: true, createdAt: true, coverUrl: true },
    }),
    db().service.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db().faq.count({ where: { isPublished: true, topic: { not: { startsWith: 'service:' } } } }),
    db().contentBlock.findMany({
      where: { key: { in: ['home', 'about'] } },
      select: { key: true, updatedAt: true },
    }),
    db().galleryItem.count({ where: { isPublished: true, isDemo: false } }),
  ]);
  const edited = (key: string) => blocks.find((block) => block.key === key)?.updatedAt;
  // A category is only as good as its parents: one hidden parent hides the page.
  const open = new Set(categories.map((category) => category.path));
  const reachable = categories.filter(({ path }) =>
    path.split('/').every((_, index, parts) => open.has(parts.slice(0, index + 1).join('/'))),
  );
  const shelves = newest(products.map((product) => product.updatedAt));

  return [
    { path: '/', updatedAt: newest([edited('home'), shelves].filter((date) => date !== undefined)) },
    { path: '/shop', updatedAt: shelves },
    ...reachable.map(({ path, updatedAt }) => ({ path: `/shop/${path}`, updatedAt })),
    ...products.map((product) => ({
      path: `/product/${product.slug}`,
      updatedAt: product.updatedAt,
      images: product.images.map((image) => image.url),
    })),
    ...(services.length ? [{ path: '/services' }] : []),
    ...services.map(({ slug, updatedAt }) => ({ path: `/services/${slug}`, updatedAt })),
    { path: '/about', updatedAt: edited('about') },
    { path: '/contact' },
    { path: '/track' },
    ...(faqs ? [{ path: '/faq' }] : []),
    ...(gallery ? [{ path: '/gallery' }] : []),
    ...(looks.length ? [{ path: '/lookbook', updatedAt: newest(looks.map((look) => look.createdAt)) }] : []),
    ...looks.map((look) => ({
      path: `/lookbook/${look.slug}`,
      updatedAt: look.createdAt,
      images: [look.coverUrl],
    })),
    ...(posts.length ? [{ path: '/blog', updatedAt: newest(posts.map((post) => post.updatedAt)) }] : []),
    ...BLOG_CATEGORIES.flatMap(({ key }) => {
      const inside = posts.filter((post) => post.category === key);
      return inside.length
        ? [{ path: `/blog/category/${key}`, updatedAt: newest(inside.map((post) => post.updatedAt)) }]
        : [];
    }),
    ...posts.map((post) => ({
      path: `/blog/${post.slug}`,
      updatedAt: post.updatedAt,
      images: post.coverUrl ? [post.coverUrl] : undefined,
    })),
    ...policies.map(({ key, updatedAt }) => ({
      path: `/policies/${key.slice('policy:'.length)}`,
      updatedAt,
    })),
  ];
}
