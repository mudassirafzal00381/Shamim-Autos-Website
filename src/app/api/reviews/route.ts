import { after, NextResponse } from 'next/server';
import { MAX_REVIEW_PHOTOS } from '@/config/uploads';
import { fieldErrors } from '@/lib/action-result';
import { reviewSchema } from '@/schemas/review';
import { db } from '@/server/db';
import { canStoreFiles, detectPicture, imageSize, storePublicImage } from '@/server/private-files';
import { allowRequest } from '@/server/rate-limit';
import { checkReview, saveReview } from '@/server/reviews';
import { getAccount } from '@/server/session';
import { checkKey } from '@/server/signed-keys';
import { alertStaff } from '@/server/staff-alerts';

// Vercel refuses bodies over about 4.5 MB. The browser shrinks every photo well below this first.
const MAX_BODY = 4.4 * 1024 * 1024;

const refuse = (message: string, status = 400, fields?: Record<string, string>) =>
  NextResponse.json({ ok: false, message, fields }, { status });

/** A review of one delivered part, with up to three photos. Needs the order's private link or its account. */
export async function POST(request: Request) {
  // Cookies are sent along from other sites, so make sure the form is ours.
  const origin = request.headers.get('origin');
  if (origin && URL.parse(origin)?.host !== request.headers.get('host')) return refuse('Not allowed.', 403);

  try {
    if (Number(request.headers.get('content-length')) > MAX_BODY)
      return refuse('The photos are too large together. Send fewer or smaller ones.', 413);
    if (!(await allowRequest('review'))) return refuse('Too many reviews. Wait and try again.', 429);

    const form = await request.formData();
    const text = (name: string) => {
      const value = form.get(name);
      return typeof value === 'string' ? value : '';
    };
    const order = await db().order.findFirst({
      where: { number: text('number'), deletedAt: null },
      select: { id: true, number: true, status: true, customerId: true },
    });
    const allowed =
      order &&
      (checkKey('order', order.id, form.get('key')) ||
        (order.customerId !== null && (await getAccount())?.customerId === order.customerId));
    if (!allowed) return refuse('That order was not found.', 404);
    if (!(await allowRequest('review', order.id)))
      return refuse('Too many reviews. Wait and try again.', 429);

    const parsed = reviewSchema.safeParse({
      rating: text('rating'),
      title: text('title'),
      body: text('body'),
    });
    if (!parsed.success) return refuse('Check the marked fields.', 400, fieldErrors(parsed.error));
    const itemId = text('itemId');
    const checked = await checkReview(order, itemId);
    if (!checked.ok) return refuse(checked.message, 409);

    const files = form.getAll('photos').filter((file): file is File => file instanceof File && file.size > 0);
    if (files.length > MAX_REVIEW_PHOTOS) return refuse(`Send up to ${MAX_REVIEW_PHOTOS} photos.`);
    const photos = await Promise.all(files.map(async (file) => Buffer.from(await file.arrayBuffer())));
    if (!photos.every((bytes) => detectPicture(bytes)))
      return refuse('Photos must be JPG, PNG or WebP pictures.');

    // Without file storage the words are still worth keeping.
    const images = canStoreFiles()
      ? await Promise.all(
          photos.map(async (bytes) => {
            const { url, width, height } = await storePublicImage(
              'reviews',
              bytes,
              imageSize(bytes)!,
              checked.productName,
            );
            return { url, width, height };
          }),
        )
      : [];
    const { rating, title, body } = parsed.data;
    const saved = await saveReview(itemId, checked, { rating, title: title || null, body, images });
    if (!saved.ok) return refuse(saved.message, 409);

    after(() =>
      alertStaff(
        'review',
        {
          type: 'review',
          title: `Review to check: ${checked.productName}`,
          body: `${rating} of 5 stars from ${checked.customerName}`,
          href: '/admin/reviews',
        },
        [
          ['Part', checked.productName],
          ['Stars', `${rating} of 5`],
          ['Customer', checked.customerName],
          ['Order', order.number],
        ],
      ),
    );
    return NextResponse.json({ ok: true, photosMissing: photos.length - images.length });
  } catch (error) {
    console.error('Review failed', error);
    return refuse('We could not save your review. Try again.', 500);
  }
}
