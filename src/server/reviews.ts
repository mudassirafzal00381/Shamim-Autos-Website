import 'server-only';
import type { OrderStatus } from '@/lib/order-status';
import type { ReviewStatus } from '@/generated/prisma/enums';
import { db } from './db';
import { isUniqueClash } from './unique';

type ReviewedOrder = { id: string; status: OrderStatus; customerId: string | null };

/** Reviews open when the parts have arrived, so every review comes from somebody who has the part. */
export const canReview = (order: ReviewedOrder) => order.status === 'DELIVERED' && order.customerId !== null;

export type Reviewable = {
  itemId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  /** What this customer already wrote. One review per product, however often it was bought. */
  review: { rating: number; status: ReviewStatus } | null;
};

/** The products of a delivered order that are still in the shop, each once. */
export async function getReviewables(order: ReviewedOrder): Promise<Reviewable[]> {
  if (!canReview(order)) return [];
  const items = await db().orderItem.findMany({
    where: { orderId: order.id, variant: { product: { status: 'ACTIVE', deletedAt: null } } },
    orderBy: { id: 'asc' },
    select: {
      id: true,
      imageUrl: true,
      variant: {
        select: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              reviews: {
                where: { customerId: order.customerId! },
                take: 1,
                select: { rating: true, status: true },
              },
            },
          },
        },
      },
    },
  });
  const byProduct = new Map<string, Reviewable>();
  for (const { id, imageUrl, variant } of items) {
    const product = variant!.product;
    if (byProduct.has(product.id)) continue;
    byProduct.set(product.id, {
      itemId: id,
      name: product.name,
      slug: product.slug,
      imageUrl,
      review: product.reviews[0] ?? null,
    });
  }
  return [...byProduct.values()];
}

export type NewReview = {
  rating: number;
  title: string | null;
  body: string;
  images: { url: string; width: number; height: number }[];
};

type Checked =
  | { ok: true; productId: string; productName: string; customerId: string; customerName: string }
  | { ok: false; message: string };

/** Whether this item of the order may be reviewed. Asked before any photo is stored. */
export async function checkReview(order: ReviewedOrder, itemId: string): Promise<Checked> {
  if (!canReview(order)) return { ok: false, message: 'You can review your parts once they are delivered.' };
  const [item, customer] = await Promise.all([
    db().orderItem.findFirst({
      where: { id: itemId, orderId: order.id },
      select: {
        variant: { select: { product: { select: { id: true, name: true, status: true, deletedAt: true } } } },
      },
    }),
    db().customer.findUnique({
      where: { id: order.customerId! },
      select: { id: true, name: true, isBlocked: true },
    }),
  ]);
  const product = item?.variant?.product;
  if (!product || product.status !== 'ACTIVE' || product.deletedAt)
    return { ok: false, message: 'This part is no longer in the shop.' };
  if (!customer || customer.isBlocked) return { ok: false, message: 'Reviews are closed for this order.' };
  const written = await db().review.findUnique({
    where: { productId_customerId: { productId: product.id, customerId: customer.id } },
    select: { id: true },
  });
  if (written) return { ok: false, message: ALREADY };
  return {
    ok: true,
    productId: product.id,
    productName: product.name,
    customerId: customer.id,
    customerName: customer.name,
  };
}

const ALREADY = 'You have already reviewed this part.';

/** Saves a review for staff to approve. Nothing shows in the shop before that. */
export async function saveReview(
  itemId: string,
  { productId, productName, customerId }: { productId: string; productName: string; customerId: string },
  { rating, title, body, images }: NewReview,
): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  try {
    const { id } = await db().review.create({
      data: {
        productId,
        customerId,
        orderItemId: itemId,
        rating,
        title,
        body,
        images: {
          create: images.map((image, sortOrder) => ({
            ...image,
            alt: `${productName}, photo from a customer`,
            sortOrder,
          })),
        },
      },
      select: { id: true },
    });
    return { ok: true, id };
  } catch (error) {
    // Two taps at the same moment: the database keeps the first.
    if (isUniqueClash(error)) return { ok: false, message: ALREADY };
    throw error;
  }
}
