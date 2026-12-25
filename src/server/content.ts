import 'server-only';
import { cache } from 'react';
import {
  couldBeSlug,
  ABOUT_DEFAULTS,
  type AboutContent,
  aboutSchema,
  BLOG_CATEGORIES,
  HOME_DEFAULTS,
  type HomeContent,
  homeSchema,
  PAGES_DEFAULTS,
  type PagesContent,
  pagesSchema,
  type PolicySlug,
  type PromoData,
} from '@/lib/content';
import { readingMinutes } from '@/lib/article';
import type { RichNode } from '@/lib/rich-text';
import { db } from './db';

// What the public pages read from the Content area. Pages that use these are revalidated by the admin actions
// on save, and every few minutes for scheduled items.

const block = (key: string) => db().contentBlock.findUnique({ where: { key } });

/** Saved home page content, with defaults for anything missing or broken. */
export const getHomeContent = cache(async (): Promise<HomeContent> => {
  const row = await block('home');
  const parsed = homeSchema.safeParse(row?.data);
  return parsed.success ? parsed.data : HOME_DEFAULTS;
});

export const getAboutContent = cache(async (): Promise<AboutContent> => {
  const row = await block('about');
  const parsed = aboutSchema.safeParse(row?.data);
  return parsed.success ? parsed.data : ABOUT_DEFAULTS;
});

/** Headings and introductions of the simple pages. */
export const getPagesContent = cache(async (): Promise<PagesContent> => {
  const row = await block('pages');
  const parsed = pagesSchema.safeParse(row?.data ?? {});
  return parsed.success ? parsed.data : PAGES_DEFAULTS;
});

export const getGallery = (take = 60) =>
  db().galleryItem.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    take,
    select: { id: true, area: true, caption: true, imageUrl: true, videoUrl: true },
  });

/** Banners whose dates include now. */
export async function activePromos(now = new Date()) {
  const rows = await db().contentBlock.findMany({
    where: {
      type: 'promo',
      isPublished: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
      ],
    },
    orderBy: { sortOrder: 'asc' },
    take: 3,
  });
  return rows.map((row) => ({
    id: row.id,
    title: row.title ?? '',
    ...(row.data as PromoData),
    endsAt: row.endsAt,
  }));
}

export const getTestimonials = () =>
  db().testimonial.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    take: 12,
    select: { id: true, name: true, city: true, vehicle: true, quote: true, rating: true },
  });

export async function getPolicy(slug: PolicySlug) {
  const row = await db().contentBlock.findUnique({ where: { key: `policy:${slug}` } });
  if (!row?.isPublished) return null;
  return {
    title: row.title ?? '',
    body: (row.data as { body?: RichNode }).body ?? null,
    updatedAt: row.updatedAt,
  };
}

export const getFaqs = (topics?: string[]) =>
  db().faq.findMany({
    where: {
      isPublished: true,
      ...(topics ? { topic: { in: topics } } : { topic: { not: { startsWith: 'service:' } } }),
    },
    orderBy: [{ topic: 'asc' }, { sortOrder: 'asc' }],
    select: { id: true, topic: true, question: true, answer: true },
  });

const livePost = (now: Date) => ({ status: 'PUBLISHED' as const, publishedAt: { lte: now } });

export async function getBlogPosts(take = 60, category?: string, now = new Date()) {
  const posts = await db().blogPost.findMany({
    where: { ...livePost(now), category },
    orderBy: { publishedAt: 'desc' },
    take,
    select: {
      slug: true,
      title: true,
      excerpt: true,
      coverUrl: true,
      publishedAt: true,
      category: true,
      body: true,
    },
  });
  return posts.map(({ body, ...post }) => ({ ...post, minutes: readingMinutes(body as RichNode) }));
}

/** Categories with at least one live post, in menu order. */
export async function getBlogCategories(now = new Date()) {
  const rows = await db().blogPost.groupBy({ by: ['category'], where: livePost(now) });
  const used = new Set(rows.map((row) => row.category));
  return BLOG_CATEGORIES.filter(({ key }) => used.has(key));
}

export const getBlogPost = cache(async (slug: string) =>
  !couldBeSlug(slug)
    ? null
    : db().blogPost.findFirst({
        where: { slug, ...livePost(new Date()) },
        include: { products: { orderBy: { sortOrder: 'asc' }, select: { productId: true } } },
      }),
);

/** Tips that mention this product, or products of this category, newest first. */
export const relatedTips = (
  { productId, categoryPath }: { productId?: string; categoryPath: string },
  take = 3,
) =>
  db().blogPost.findMany({
    where: {
      ...livePost(new Date()),
      products: {
        some: {
          OR: [
            ...(productId ? [{ productId }] : []),
            {
              product: {
                category: { OR: [{ path: categoryPath }, { path: { startsWith: `${categoryPath}/` } }] },
              },
            },
          ],
        },
      },
    },
    orderBy: { publishedAt: 'desc' },
    take,
    select: { slug: true, title: true, excerpt: true },
  });

export const getLookbook = () =>
  db().lookbookItem.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    take: 120,
    select: {
      slug: true,
      title: true,
      vehicle: true,
      category: true,
      coverUrl: true,
      description: true,
      _count: { select: { products: { where: { product: { status: 'ACTIVE', deletedAt: null } } } } },
    },
  });

export const getLookbookItem = cache(async (slug: string) =>
  !couldBeSlug(slug)
    ? null
    : db().lookbookItem.findFirst({
        where: { slug, status: 'PUBLISHED' },
        include: {
          products: {
            where: { product: { status: 'ACTIVE', deletedAt: null } },
            include: {
              product: {
                select: {
                  slug: true,
                  name: true,
                  images: { take: 1, orderBy: { sortOrder: 'asc' }, select: { url: true, alt: true } },
                  variants: {
                    take: 1,
                    orderBy: { pricePaisa: 'asc' },
                    where: { isActive: true },
                    select: { pricePaisa: true },
                  },
                },
              },
            },
          },
        },
      }),
);
