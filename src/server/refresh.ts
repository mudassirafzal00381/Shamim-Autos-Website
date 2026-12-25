import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';
import { db } from './db';

/** On every stored answer about the catalogue: listings, filters and categories. */
export const CATALOGUE = 'catalogue';

/** Every stored page and answer in the shop. For changes that can show anywhere. */
export function refreshShop() {
  revalidatePath('/', 'layout');
  revalidateTag(CATALOGUE, { expire: 0 });
}

/** After an order, only what shows these products' stock. Call it inside `after()`. */
export async function refreshStock(variantIds: string[]) {
  const products = await db().product.findMany({
    where: { variants: { some: { id: { in: variantIds } } } },
    select: { slug: true },
  });
  for (const { slug } of products) revalidatePath(`/product/${slug}`);
  revalidatePath('/');
  revalidateTag(CATALOGUE, { expire: 0 });
}
