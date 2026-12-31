import 'server-only';
import type { ProductCard } from '@/lib/product';
import { lowestPrice } from '@/lib/product';
import { parseFilters } from '@/lib/shop-filters';
import { getCards, listProducts } from './catalogue';
import { db } from './db';

const popular = (categoryPath: string | null) =>
  listProducts({ filters: parseFilters({}), categoryPath, vehicle: null });

/** What sold most in the last 90 days, topped up with popular products while there are few orders. */
export async function bestSellers(count = 10): Promise<ProductCard[]> {
  const from = new Date(Date.now() - 90 * 86_400_000);
  const rows = await db().$queryRaw<{ id: string }[]>`
    SELECT p.id
    FROM "OrderItem" oi
    JOIN "Order" o ON o.id = oi."orderId"
    JOIN "ProductVariant" v ON v.id = oi."variantId"
    JOIN "Product" p ON p.id = v."productId"
    WHERE o."deletedAt" IS NULL AND o."status"::text NOT IN ('CANCELLED', 'RETURNED') AND o."createdAt" >= ${from}
      AND p."deletedAt" IS NULL AND p."status" = 'ACTIVE'
    GROUP BY p.id
    ORDER BY sum(oi.quantity) DESC, p.id
    LIMIT ${count}`;
  const sold = await getCards(
    rows.map((row) => row.id),
    null,
  );
  if (sold.length >= count) return sold;
  const known = new Set(sold.map((card) => card.id));
  const { cards } = await popular(null);
  return [...sold, ...cards.filter((card) => !known.has(card.id))].slice(0, count);
}

/** The five stops of "Inside the machine", in scroll order. */
const STOPS = [
  {
    key: 'engine',
    name: 'Engine',
    path: 'spare-parts/engine-parts',
    text: 'Belts, mounts and gaskets that keep it pulling.',
  },
  {
    key: 'brakes',
    name: 'Brakes',
    path: 'spare-parts/brake-system',
    text: 'Pads, shoes and discs, matched to your car.',
  },
  {
    key: 'suspension',
    name: 'Suspension',
    path: 'spare-parts/suspension-and-steering',
    text: 'Shocks, bushes and links for a car that tracks straight.',
  },
  {
    key: 'lighting',
    name: 'Lighting',
    path: 'decoration/lighting',
    text: 'LED headlights, fog lamps and DRLs for a clear view at night.',
  },
  {
    key: 'interior',
    name: 'Interior',
    path: 'decoration/interior-styling',
    text: 'Seat covers, mats and trims for the view you see every day.',
  },
] as const;

export type StopKey = (typeof STOPS)[number]['key'];

export async function machineStops() {
  const active = await db().category.findMany({
    where: { path: { in: STOPS.map((stop) => stop.path) }, isActive: true },
    select: { path: true },
  });
  const paths = new Set(active.map((row) => row.path));
  return Promise.all(
    STOPS.filter((stop) => paths.has(stop.path)).map(async (stop) => {
      const { cards } = await popular(stop.path);
      return {
        ...stop,
        products: cards.slice(0, 3).map((card) => ({
          slug: card.slug,
          name: card.name,
          image: card.images[0] ?? null,
          pricePaisa: lowestPrice(card).price,
        })),
      };
    }),
  );
}

export type MachineStop = Awaited<ReturnType<typeof machineStops>>[number];

const DEFAULT_TILES = [
  'spare-parts/engine-parts',
  'spare-parts/brake-system',
  'spare-parts/oils-and-lubricants',
  'spare-parts/suspension-and-steering',
  'decoration/lighting',
  'decoration/interior-styling',
  'decoration/exterior-styling',
  'decoration/wheels-and-rims',
];

/** The categories staff picked for the home page, or a balanced eight. */
export async function homeCategories(ids: string[]) {
  const rows = await db().category.findMany({
    where: { isActive: true, ...(ids.length ? { id: { in: ids } } : { path: { in: DEFAULT_TILES } }) },
    select: { id: true, name: true, slug: true, path: true, icon: true, imageUrl: true },
  });
  const order = ids.length ? ids : DEFAULT_TILES;
  const keyOf = (row: (typeof rows)[number]) => order.indexOf(ids.length ? row.id : row.path);
  return rows.sort((a, b) => keyOf(a) - keyOf(b));
}

/** Part brands with something in the shop, for the moving row until staff choose their own. Sample brands stay out: the shop has not said it sells them. */
export const stockedBrands = () =>
  db().brand.findMany({
    where: { isDemo: false, products: { some: { status: 'ACTIVE', deletedAt: null } } },
    orderBy: { name: 'asc' },
    take: 24,
    select: { name: true, logoUrl: true },
  });

/** Newest finished cars. The first one with a before photo becomes the comparison. */
export async function homeLooks() {
  const looks = await db().lookbookItem.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    take: 8,
    select: { slug: true, title: true, vehicle: true, coverUrl: true, beforeUrl: true },
  });
  const main = looks.find((look) => look.beforeUrl) ?? looks[0];
  return main ? { main, rest: looks.filter((look) => look !== main).slice(0, 6) } : null;
}
