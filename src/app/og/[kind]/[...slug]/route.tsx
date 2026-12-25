import { BLOG_CATEGORIES, optionLabel } from '@/lib/content';
import { formatPaisa } from '@/lib/money';
import { hasPriceRange, lowestPrice } from '@/lib/product';
import { site } from '@/config/site';
import { getCategory } from '@/server/catalogue';
import { getBlogPost } from '@/server/content';
import { getProduct } from '@/server/product';
import { allowRequest } from '@/server/rate-limit';
import { drawShareCard, type ShareCard } from '@/server/share-card';

type Props = { params: Promise<{ kind: string; slug: string[] }> };

/**
 * The picture as a JPEG data address. The renderer cannot read WebP or AVIF, so the site's own picture
 * resizer converts it, which also limits it to the places pictures may come from.
 */
async function pictureData(url: string | null | undefined, request: Request) {
  if (!url) return null;
  // Behind Vercel the shop's own address is used; elsewhere, the one the visitor asked.
  const origin = process.env.VERCEL ? site.url : new URL(request.url).origin;
  try {
    const response = await fetch(`${origin}/_next/image?url=${encodeURIComponent(url)}&w=750&q=75`, {
      headers: { Accept: 'image/jpeg' },
      signal: AbortSignal.timeout(6000),
    });
    const type = response.headers.get('content-type') ?? '';
    if (!response.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
  } catch {
    return null;
  }
}

async function findCard(kind: string, slug: string[], request: Request): Promise<ShareCard | null> {
  if (kind === 'product' && slug.length === 1) {
    const product = await getProduct(slug[0]!);
    if (!product) return null;
    const cheapest = lowestPrice(product);
    const range = hasPriceRange(product);
    return {
      eyebrow: [product.brand, product.category.name].filter(Boolean).join(' / '),
      title: product.name,
      price: {
        label: range ? 'From' : '',
        amount: formatPaisa(cheapest.price),
        was:
          !range && cheapest.compareAt && cheapest.compareAt > cheapest.price
            ? formatPaisa(cheapest.compareAt)
            : null,
      },
      picture: await pictureData(product.images[0]?.url, request),
    };
  }
  if (kind === 'category') {
    const category = await getCategory(slug.join('/').toLowerCase());
    if (!category) return null;
    return {
      eyebrow: category.parent?.name ?? 'Shamim Autos',
      title: category.name,
      text: category.description,
      picture: await pictureData(category.imageUrl, request),
      fill: true,
    };
  }
  if (kind === 'tip' && slug.length === 1) {
    const post = await getBlogPost(slug[0]!);
    if (!post) return null;
    return {
      eyebrow: `Car care tips / ${optionLabel(BLOG_CATEGORIES, post.category)}`,
      title: post.title,
      picture: await pictureData(post.coverUrl, request),
      fill: true,
    };
  }
  return null;
}

export async function GET(request: Request, { params }: Props) {
  const { kind, slug } = await params;
  if (!(await allowRequest('share-card')))
    return new Response('Too many requests', { status: 429, headers: { 'Retry-After': '60' } });
  const card = await findCard(kind, slug, request);
  if (!card) return new Response('Not found', { status: 404 });
  // The address changes with the content (see shareCard), so the network may keep a card for a day.
  return drawShareCard(card, {
    'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
  });
}
