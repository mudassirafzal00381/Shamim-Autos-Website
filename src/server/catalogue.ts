import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { type FitRow, getFitment } from '@/lib/fitment';
import type { TreeNode } from '@/lib/category-tree';
import type { ProductCard } from '@/lib/product';
import { pictureAlt } from '@/lib/seo';
import { PAGE_SIZE, parseFilters } from '@/lib/shop-filters';
import type { Vehicle } from '@/lib/vehicle';
import type { Prisma } from '@/generated/prisma/client';
import { db } from './db';
import { CATALOGUE } from './refresh';
import { brandFacetQuery, listingQuery, type QueryScope, rangeFacetQuery } from './product-query';

export const cardSelect = {
  id: true,
  slug: true,
  name: true,
  summary: true,
  condition: true,
  isUniversal: true,
  brand: { select: { name: true } },
  category: { select: { name: true, type: true } },
  images: { orderBy: { sortOrder: 'asc' }, take: 2, select: { url: true, alt: true } },
  specs: { orderBy: { sortOrder: 'asc' }, select: { name: true, value: true } },
  variants: {
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { pricePaisa: 'asc' }],
    select: {
      id: true,
      name: true,
      sku: true,
      partNumber: true,
      pricePaisa: true,
      compareAtPaisa: true,
      stock: true,
      lowStockAt: true,
    },
  },
  compatibility: {
    select: {
      yearFrom: true,
      yearTo: true,
      model: { select: { name: true, make: { select: { name: true } } } },
      variant: { select: { name: true } },
    },
  },
} satisfies Prisma.ProductSelect;

type CardRow = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

export const toFitRows = (rows: CardRow['compatibility']): FitRow[] =>
  rows.map((row) => ({
    make: row.model.make.name,
    model: row.model.name,
    variant: row.variant?.name ?? null,
    yearFrom: row.yearFrom,
    yearTo: row.yearTo,
  }));

/** "Toyota Corolla", "Honda Civic": each car the product is made for, once. */
export const carsFor = (rows: { model: { name: string; make: { name: string } } }[]) => [
  ...new Set(rows.map((row) => `${row.model.make.name} ${row.model.name}`)),
];

export async function ratingsFor(productIds: string[]) {
  if (!productIds.length) return new Map<string, { average: number; count: number }>();
  const rows = await db().review.groupBy({
    by: ['productId'],
    where: { productId: { in: productIds }, status: 'APPROVED' },
    _avg: { rating: true },
    _count: { _all: true },
  });
  return new Map(
    rows.map((row) => [row.productId, { average: row._avg.rating ?? 0, count: row._count._all }]),
  );
}

/** The car to work the fit out for. 'browser' is for stored pages: the visitor's own browser does it. */
export type CardCar = Vehicle | 'browser' | null;

export function toCard(row: CardRow, rating: ProductCard['rating'], vehicle: CardCar): ProductCard {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    brand: row.brand?.name ?? null,
    department: row.category.type,
    categoryName: row.category.name,
    condition: row.condition,
    images: row.images.map((image) => ({
      ...image,
      alt: pictureAlt(image.alt, row.name, carsFor(row.compatibility)),
    })),
    isUniversal: row.isUniversal,
    specs: row.specs,
    rating,
    variants: row.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      sku: variant.sku,
      partNumber: variant.partNumber,
      price: variant.pricePaisa,
      compareAt: variant.compareAtPaisa,
      stock: variant.stock,
      lowStockAt: variant.lowStockAt,
    })),
    ...(vehicle === 'browser'
      ? { fitment: null, fitRows: toFitRows(row.compatibility) }
      : {
          fitment: vehicle
            ? getFitment(
                { isUniversal: row.isUniversal, compatibility: toFitRows(row.compatibility) },
                vehicle,
              )
            : null,
        }),
  };
}

/** Cards in the order of `ids`. Deleted, hidden or unknown ids are skipped. */
export async function getCards(ids: string[], vehicle: CardCar): Promise<ProductCard[]> {
  if (!ids.length) return [];
  const [rows, ratings] = await Promise.all([
    db().product.findMany({
      where: { id: { in: ids }, status: 'ACTIVE', deletedAt: null, variants: { some: { isActive: true } } },
      select: cardSelect,
    }),
    ratingsFor(ids),
  ]);
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id) => {
    const row = byId.get(id);
    return row ? [toCard(row, ratings.get(id) ?? null, vehicle)] : [];
  });
}

// Listings are asked for far more often than they change, so the common ones are stored: no car, no words
// and no price typed in, which would each make their own copy. Every change to a product refreshes them.
const STORED = { revalidate: 600, tags: [CATALOGUE] };
const isCommon = ({ filters, vehicle }: QueryScope) =>
  !vehicle && !filters.q && filters.minPrice === null && filters.maxPrice === null;

async function readListing(scope: QueryScope) {
  const rows = await db().$queryRaw<{ id: string; total: number }[]>(listingQuery(scope, PAGE_SIZE));
  const cards = await getCards(
    rows.map((row) => row.id),
    scope.vehicle,
  );
  return { cards, total: rows[0]?.total ?? 0 };
}
const storedListing = unstable_cache(readListing, ['listing'], STORED);

export const listProducts = (scope: QueryScope) =>
  isCommon(scope) && scope.filters.page <= 2 && scope.filters.brands.length <= 1
    ? storedListing(scope)
    : readListing(scope);

export type Facets = {
  brands: { slug: string; name: string; count: number }[];
  /** Whole rupees, rounded outwards so the slider ends on round numbers. */
  price: { min: number; max: number } | null;
  hasUsed: boolean;
  total: number;
};

async function readFacets(scope: QueryScope): Promise<Facets> {
  const [brands, [range]] = await Promise.all([
    db().$queryRaw<Facets['brands']>(brandFacetQuery(scope)),
    db().$queryRaw<{ minPrice: number | null; maxPrice: number | null; used: number; total: number }[]>(
      rangeFacetQuery(scope),
    ),
  ]);
  const price =
    range?.minPrice != null && range.maxPrice != null
      ? {
          min: Math.floor(range.minPrice / 100 / 100) * 100,
          max: Math.ceil(range.maxPrice / 100 / 100) * 100,
        }
      : null;
  return { brands, price, hasUsed: (range?.used ?? 0) > 0, total: range?.total ?? 0 };
}
const storedFacets = unstable_cache(
  (categoryPath: string | null) => readFacets({ filters: parseFilters({}), categoryPath, vehicle: null }),
  ['facets'],
  STORED,
);

/** The choices in the filter panel. They ignore the filters already picked, so one copy serves a category. */
export const getFacets = (scope: QueryScope): Promise<Facets> =>
  isCommon(scope) ? storedFacets(scope.categoryPath) : readFacets(scope);

export type CategoryInfo = {
  id: string;
  name: string;
  path: string;
  type: 'PARTS' | 'DECORATION';
  description: string | null;
  seoText: string | null;
  /** What staff wrote for search engines, if anything. */
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: Date;
  imageUrl: string | null;
  bannerUrl: string | null;
  parent: { name: string; path: string } | null;
  ancestors: { name: string; path: string }[];
  children: { name: string; path: string }[];
};

/** All categories in one stored answer: a few dozen rows that almost every page needs. */
const allCategories = unstable_cache(
  () =>
    db().category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        parentId: true,
        name: true,
        path: true,
        type: true,
        description: true,
        seoText: true,
        seoTitle: true,
        seoDescription: true,
        updatedAt: true,
        imageUrl: true,
        bannerUrl: true,
      },
    }),
  ['categories'],
  STORED,
);
const categories = cache(allCategories);

/** One category by its path, with its parents for the breadcrumb and its children for the chips. */
export const getCategory = cache(async (path: string): Promise<CategoryInfo | null> => {
  const rows = await categories();
  const paths = path.split('/').map((_, index, parts) => parts.slice(0, index + 1).join('/'));
  const chain = paths.map((step) => rows.find((row) => row.path === step));
  // Hidden parents hide what is below them.
  if (chain.includes(undefined)) return null;
  const current = chain.at(-1)!;
  const link = ({ name, path: at }: { name: string; path: string }) => ({ name, path: at });
  const ancestors = chain.slice(0, -1).map((row) => link(row!));
  return {
    ...current,
    // Stored answers are kept as text, so the date comes back as a string.
    updatedAt: new Date(current.updatedAt),
    parent: ancestors.at(-1) ?? null,
    ancestors,
    children: rows.filter((row) => row.parentId === current.id).map(link),
  };
});

/** The two department trees, for the category filter. */
export const getCategoryTree = cache(async () => {
  const rows = await categories();
  const build = (parentId: string | null): TreeNode[] =>
    rows
      .filter((row) => row.parentId === parentId)
      .map((row) => ({ name: row.name, path: row.path, children: build(row.id) }));
  return build(null);
});
