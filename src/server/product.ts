import 'server-only';
import { cache } from 'react';
import { CITIES, type City } from '@/config/delivery';
import { couldBeSlug } from '@/lib/content';
import { pictureAlt } from '@/lib/seo';
import { parseFilters } from '@/lib/shop-filters';
import type { Prisma } from '@/generated/prisma/client';
import { cardSelect, carsFor, getCards, ratingsFor, toCard, toFitRows } from './catalogue';
import { db } from './db';
import { listingQuery } from './product-query';

const detailSelect = {
  ...cardSelect,
  description: true,
  videoUrl: true,
  isDemo: true,
  seoTitle: true,
  seoDescription: true,
  updatedAt: true,
  images: {
    orderBy: { sortOrder: 'asc' },
    select: { url: true, alt: true, width: true, height: true, variantId: true },
  },
  category: {
    select: { id: true, name: true, type: true, path: true, parent: { select: { name: true, path: true } } },
  },
  installService: { select: { name: true, slug: true, fromPricePaisa: true, isActive: true } },
  compatibility: {
    orderBy: [{ model: { make: { name: 'asc' } } }, { model: { name: 'asc' } }, { yearFrom: 'asc' }],
    select: {
      id: true,
      yearFrom: true,
      yearTo: true,
      note: true,
      model: { select: { name: true, slug: true, make: { select: { name: true, slug: true } } } },
      variant: { select: { name: true } },
    },
  },
} satisfies Prisma.ProductSelect;

/** A product for its page, or null when it is missing, hidden or deleted. */
export const getProduct = cache(async (slug: string) => {
  if (!couldBeSlug(slug)) return null;
  const row = await db().product.findFirst({
    where: { slug, status: 'ACTIVE', deletedAt: null, variants: { some: { isActive: true } } },
    select: detailSelect,
  });
  if (!row) return null;
  const ratings = await ratingsFor([row.id]);
  const card = toCard(row, ratings.get(row.id) ?? null, null);
  const altFor = (alt: string) => pictureAlt(alt, row.name, carsFor(row.compatibility));
  return {
    ...card,
    images: row.images.map((image) => ({ ...image, alt: altFor(image.alt) })),
    description: row.description,
    videoUrl: row.videoUrl,
    isDemo: row.isDemo,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    updatedAt: row.updatedAt,
    category: row.category,
    installService: row.installService?.isActive ? row.installService : null,
    compatibility: row.compatibility.map((item) => ({
      id: item.id,
      make: item.model.make.name,
      model: item.model.name,
      variant: item.variant?.name ?? null,
      yearFrom: item.yearFrom,
      yearTo: item.yearTo,
      note: item.note,
    })),
    fitRows: toFitRows(row.compatibility),
  };
});

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProduct>>>;

export type ReviewSummary = {
  average: number;
  count: number;
  /** Count of reviews per star, index 0 is one star. */
  stars: number[];
  reviews: {
    id: string;
    rating: number;
    title: string | null;
    body: string | null;
    author: string;
    verified: boolean;
    createdAt: Date;
    helpful: number;
    /** The shop's answer, if staff replied. */
    reply: string | null;
    images: { url: string; alt: string; width: number; height: number }[];
  }[];
};

export async function getReviews(productId: string): Promise<ReviewSummary> {
  // The page lists the 30 most helpful; the average and the bars count every one.
  const [byStar, rows] = await Promise.all([
    db().review.groupBy({
      by: ['rating'],
      where: { productId, status: 'APPROVED' },
      _count: { _all: true },
    }),
    db().review.findMany({
      where: { productId, status: 'APPROVED' },
      orderBy: [{ votes: { _count: 'desc' } }, { createdAt: 'desc' }],
      take: 30,
      select: {
        id: true,
        rating: true,
        title: true,
        body: true,
        createdAt: true,
        orderItemId: true,
        reply: true,
        customer: { select: { name: true } },
        images: {
          orderBy: { sortOrder: 'asc' },
          select: { url: true, alt: true, width: true, height: true },
        },
        _count: { select: { votes: true } },
      },
    }),
  ]);
  const stars = [0, 0, 0, 0, 0];
  for (const row of byStar) stars[row.rating - 1] = row._count._all;
  const count = stars.reduce((sum, value) => sum + value, 0);
  return {
    count,
    average: count ? stars.reduce((sum, value, index) => sum + value * (index + 1), 0) / count : 0,
    stars,
    reviews: rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      title: row.title,
      body: row.body,
      // First name and initial only.
      author: shortName(row.customer.name),
      verified: row.orderItemId !== null,
      createdAt: row.createdAt,
      helpful: row._count.votes,
      reply: row.reply,
      images: row.images,
    })),
  };
}

const shortName = (name: string) => {
  const [first, last] = name.trim().split(/\s+/);
  if (!first) return 'Customer';
  return last && !/^\d+$/.test(last) ? `${first} ${last[0]}.` : name.trim();
};

// Product pages are stored and shown to everyone, so these lists are the same for every car. The browser
// marks what fits the visitor's car and hides what is listed only for others (see `RailItem`).

/** Popular products in a category. Skips `excludeIds`. */
export async function categoryPicks(categoryPath: string, excludeIds: string[], take = 8) {
  const scope = { filters: parseFilters({}), categoryPath, vehicle: null };
  const rows = await db().$queryRaw<{ id: string }[]>(listingQuery(scope, take + excludeIds.length));
  return getCards(
    rows
      .map((row) => row.id)
      .filter((id) => !excludeIds.includes(id))
      .slice(0, take),
    'browser',
  );
}

/**
 * The products staff picked in the admin first, then the same category, topped up from the parent category
 * when the category is small.
 */
export async function relatedProducts(product: ProductDetail) {
  const picked = await db().productRelation.findMany({
    where: { productId: product.id },
    orderBy: { sortOrder: 'asc' },
    take: 8,
    select: { relatedId: true },
  });
  const chosen = await getCards(
    picked.map((row) => row.relatedId),
    'browser',
  );
  if (chosen.length >= 4) return chosen;
  const own = [
    ...chosen,
    ...(await categoryPicks(
      product.category.path,
      [product.id, ...chosen.map((card) => card.id)],
      8 - chosen.length,
    )),
  ];
  if (own.length >= 4 || !product.category.parent) return own;
  const more = await categoryPicks(
    product.category.parent.path,
    [product.id, ...own.map((card) => card.id)],
    8 - own.length,
  );
  return [...own, ...more];
}

/**
 * What other customers had in the same order, most often first. Only from orders that were not cancelled or
 * returned, so it stays empty until the shop has sold things together.
 */
export async function alsoBought(productId: string) {
  const rows = await db().$queryRaw<{ id: string }[]>`
    SELECT other."productId" AS id
    FROM "OrderItem" mine
    JOIN "ProductVariant" own ON own.id = mine."variantId" AND own."productId" = ${productId}
    JOIN "Order" o ON o.id = mine."orderId" AND o."deletedAt" IS NULL
      AND o.status NOT IN ('CANCELLED', 'RETURNED')
    JOIN "OrderItem" also ON also."orderId" = o.id
    JOIN "ProductVariant" other ON other.id = also."variantId" AND other."productId" <> ${productId}
    GROUP BY other."productId"
    ORDER BY COUNT(DISTINCT o.id) DESC, MAX(o."createdAt") DESC
    LIMIT 8`;
  return getCards(
    rows.map((row) => row.id),
    'browser',
  );
}

/** Decoration from other categories that goes with this piece. Empty for spare parts. */
export async function completeTheLook(product: ProductDetail) {
  if (product.department !== 'DECORATION') return [];
  const picks = await categoryPicks('decoration', [product.id], 16);
  return picks.filter((card) => card.categoryName !== product.category.name).slice(0, 8);
}

export type DeliveryEstimate = { minDays: number; maxDays: number };

/** Delivery days by the fastest rate for every city in the city list, from the shipping zones. Cities with no zone use the default zone. */
export const getDeliveryEstimates = cache(async (): Promise<Partial<Record<City, DeliveryEstimate>>> => {
  const zones = await db().shippingZone.findMany({
    where: { isActive: true },
    select: {
      cities: true,
      isDefault: true,
      rates: { where: { isActive: true }, select: { minDays: true, maxDays: true } },
    },
  });
  const days = (rates: { minDays: number; maxDays: number }[]) =>
    rates.length
      ? {
          minDays: Math.min(...rates.map((rate) => rate.minDays)),
          maxDays: Math.min(...rates.map((rate) => rate.maxDays)),
        }
      : null;
  const fallback = zones.find((zone) => zone.isDefault);
  const result: Partial<Record<City, DeliveryEstimate>> = {};
  for (const city of CITIES) {
    const zone =
      zones.find((item) => item.cities.some((name) => name.toLowerCase() === city.toLowerCase())) ?? fallback;
    const estimate = zone && days(zone.rates);
    if (estimate) result[city] = estimate;
  }
  return result;
});
