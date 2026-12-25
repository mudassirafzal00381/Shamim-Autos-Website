import { Reveal } from '@/components/motion/Reveal';
import { MessageCircleQuestion, Wrench } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/content/JsonLd';
import { TipLinks } from '@/components/shop/RelatedLinks';
import { CardRail } from '@/components/product/CardRail';
import { CompatibilityTable } from '@/components/product/detail/CompatibilityTable';
import { DeliveryEstimate } from '@/components/product/detail/DeliveryEstimate';
import { FitChecker } from '@/components/product/detail/FitChecker';
import { Gallery } from '@/components/product/detail/Gallery';
import { PurchasePanel } from '@/components/product/detail/PurchasePanel';
import { RecentlyViewed } from '@/components/product/detail/RecentlyViewed';
import { Reviews } from '@/components/product/detail/Reviews';
import { RichText } from '@/components/product/detail/RichText';
import { Badge } from '@/components/ui/badge';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { Rating } from '@/components/ui/rating';
import { site, whatsappLink } from '@/config/site';
import { formatPaisa } from '@/lib/money';
import { lowestPrice, productHref } from '@/lib/product';
import { clip, pageMetadata, shareCard } from '@/lib/seo';
import { productLd } from '@/lib/structured-data';
import { relatedTips } from '@/server/content';
import {
  alsoBought,
  completeTheLook,
  getDeliveryEstimates,
  getProduct,
  getReviews,
  type ProductDetail,
  relatedProducts,
} from '@/server/product';

type Props = { params: Promise<{ slug: string }> };

// Stored after the first visit. Saving a product, a new order and the price job all refresh it at once.
export const revalidate = 3600;
export const generateStaticParams = () => [];

const load = async (params: Props['params']) => getProduct(decodeURIComponent((await params).slug));

/** For search results and structured data: what staff wrote, or the facts we have. */
const describe = (product: ProductDetail) => {
  if (product.seoDescription) return product.seoDescription;
  const cars = [...new Set(product.compatibility.map((row) => `${row.make} ${row.model}`))];
  const fits = cars.length
    ? ` Fits ${cars.slice(0, 3).join(', ')}${cars.length > 3 ? ' and more' : ''}.`
    : '';
  // A summary is often only a few facts, like "Rear · 4 pieces", which means little without the name.
  const lead = !product.summary
    ? `${product.name} from Shamim Autos`
    : product.summary.length > 50
      ? product.summary
      : `${product.name}: ${product.summary}`;
  return clip(`${lead.replace(/[.\s]+$/, '')}.${fits} Delivery across Pakistan, Cash on Delivery.`);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await load(params);
  if (!product) return { title: 'Product not found', robots: { index: false } };
  const description = describe(product);
  return pageMetadata({
    title: product.seoTitle ?? product.name,
    description,
    path: productHref(product.slug),
    // Demo products have invented prices, so search engines are kept away from them.
    index: !product.isDemo,
    image: shareCard(
      'product',
      product.slug,
      product.images[0]?.alt ?? product.name,
      `${product.updatedAt.getTime()}-${lowestPrice(product).price}`,
    ),
  });
}

export default async function ProductPage({ params }: Props) {
  const product = await load(params);
  if (!product) notFound();

  const [reviews, estimates] = await Promise.all([getReviews(product.id), getDeliveryEstimates()]);
  const url = new URL(productHref(product.slug), site.url).toString();
  const department =
    product.department === 'PARTS'
      ? { name: 'Spare Parts', path: 'spare-parts' }
      : { name: 'Decoration', path: 'decoration' };
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: department.name, href: `/shop/${department.path}` },
    ...(product.category.parent && product.category.parent.path !== department.path
      ? [{ label: product.category.parent.name, href: `/shop/${product.category.parent.path}` }]
      : []),
    { label: product.category.name, href: `/shop/${product.category.path}` },
    { label: product.name },
  ];
  const sections = [
    { id: 'description', label: 'Description', show: Boolean(product.description) },
    { id: 'specifications', label: 'Specifications', show: product.specs.length > 0 },
    { id: 'compatibility', label: 'Compatible cars', show: !product.isUniversal },
    { id: 'installation', label: 'Installation', show: Boolean(product.installService) },
    { id: 'reviews', label: `Reviews (${reviews.count})`, show: true },
  ].filter((section) => section.show);

  return (
    <div className="container-page grid gap-12 py-3 sm:gap-16 sm:py-10">
      <JsonLd
        data={productLd({
          name: product.name,
          description: describe(product),
          path: productHref(product.slug),
          images: product.images.map((image) => image.url),
          brand: product.brand,
          category: product.category.name,
          used: product.condition === 'USED',
          variants: product.variants,
          rating: product.rating,
          reviews: reviews.reviews,
          cars: [...new Set(product.compatibility.map((row) => `${row.make} ${row.model}`))],
        })}
      />
      <div className="grid gap-3 sm:gap-6">
        <Breadcrumbs items={crumbs} short />
        <div
          data-fly-root
          className="grid gap-5 sm:gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12"
        >
          <div className="lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:self-start">
            <Gallery images={product.images} videoUrl={product.videoUrl} name={product.name} />
          </div>
          <div className="grid content-start gap-5">
            <div className="grid gap-3">
              <p className="flex flex-wrap items-center gap-2 type-mono-label text-muted">
                {product.brand && <span className="text-accent-ink">{product.brand}</span>}
                <span>{product.category.name}</span>
                {product.condition === 'USED' && <Badge status="used" />}
                {product.isDemo && <Badge status="check">Demo product</Badge>}
              </p>
              <h1 className="type-h1 text-balance">{product.name}</h1>
              {reviews.count > 0 ? (
                <a
                  href="#reviews"
                  className="-my-2.5 inline-flex min-h-11 w-fit items-center hover:underline"
                >
                  <Rating value={reviews.average} count={reviews.count} />
                </a>
              ) : (
                <p className="text-muted type-small">No reviews yet</p>
              )}
              {product.summary && <p className="text-muted type-body-lg">{product.summary}</p>}
            </div>
            <PurchasePanel
              id={product.id}
              name={product.name}
              brand={product.brand}
              category={product.category.name}
              url={url}
              variants={product.variants}
            >
              <FitChecker isUniversal={product.isUniversal} fitRows={product.fitRows} />
              <DeliveryEstimate estimates={estimates} />
            </PurchasePanel>
          </div>
        </div>
      </div>

      {sections.length > 1 && (
        <nav
          aria-label="On this page"
          className="sticky top-[var(--mobile-header-height)] z-10 -mx-4 [scrollbar-width:none] overflow-x-auto border-y border-line bg-bg/90 px-4 backdrop-blur sm:mx-0 sm:rounded-pill sm:border lg:top-[var(--header-height)]"
        >
          <ul className="flex gap-1 py-1">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex h-11 items-center rounded-pill px-4 font-medium whitespace-nowrap text-muted transition-colors type-small hover:text-fg"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {product.description != null && (
        <Section id="description" title="Description">
          <RichText doc={product.description} />
        </Section>
      )}

      {product.specs.length > 0 && (
        <Section id="specifications" title="Specifications">
          <dl className="grid max-w-3xl overflow-hidden rounded-card border border-line">
            {product.specs.map((spec) => (
              <div
                key={spec.name}
                className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] border-b border-line last:border-0 odd:bg-surface"
              >
                <dt className="px-4 py-3 text-muted type-small">{spec.name}</dt>
                <dd className="px-4 py-3 font-medium type-small">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {!product.isUniversal && (
        <Section id="compatibility" title="Compatible cars">
          {product.compatibility.length ? (
            <CompatibilityTable rows={product.compatibility} />
          ) : (
            <NoCompatList name={product.name} />
          )}
        </Section>
      )}

      {product.installService && (
        <Section id="installation" title="Installation available">
          <div className="flex flex-wrap items-center gap-6 rounded-card border border-line bg-surface texture-grid p-6">
            <Wrench className="size-10 shrink-0 text-accent-ink" aria-hidden />
            <div className="grid grow gap-1">
              <p className="font-display text-lg font-bold">{product.installService.name} at our workshop</p>
              <p className="text-muted type-body">
                Buy it here. Have it fitted here.
                {product.installService.fromPricePaisa
                  ? ` Fitting from ${formatPaisa(product.installService.fromPricePaisa)}.`
                  : ' Ask for the fitting price for your car.'}
              </p>
            </div>
            <Button asChild variant="secondary">
              <Link
                href={`/services/${product.installService.slug}?${new URLSearchParams({ product: product.name })}#book`}
              >
                Book installation
              </Link>
            </Button>
          </div>
        </Section>
      )}

      <Section id="reviews" title="Reviews">
        <Reviews summary={reviews} />
      </Section>

      <div className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-surface p-6">
        <MessageCircleQuestion className="size-8 shrink-0 text-accent-ink" aria-hidden />
        <p className="grow type-body">
          <span className="font-display font-bold">
            Have a question about this {product.department === 'PARTS' ? 'part' : 'product'}?
          </span>
          <span className="block text-muted">Ask on WhatsApp. We usually reply within working hours.</span>
        </p>
        <WhatsAppButton
          href={whatsappLink(
            `Hi Shamim Autos, I have a question about ${product.name} (${product.variants[0]?.sku}).`,
          )}
        >
          Ask a question
        </WhatsAppButton>
      </div>

      <MoreProducts product={product} />
      <RecentlyViewed productId={product.id} />
    </div>
  );
}

async function MoreProducts({ product }: { product: ProductDetail }) {
  const [bought, related, look, tips] = await Promise.all([
    alsoBought(product.id),
    relatedProducts(product),
    completeTheLook(product),
    relatedTips({ productId: product.id, categoryPath: product.category.path }),
  ]);
  const seen = new Set(bought.map((card) => card.id));
  return (
    <>
      <CardRail id="also-bought" title="People also bought" cards={bought} />
      <CardRail id="complete-the-look" title="Complete the look" cards={look} />
      <CardRail
        id="related"
        title={product.department === 'PARTS' ? 'Related parts' : 'More like this'}
        cards={related.filter((card) => !seen.has(card.id))}
      />
      <TipLinks tips={tips} />
    </>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal
      as="section"
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid scroll-mt-[calc(var(--header-height)+72px)] gap-6"
    >
      <h2 id={`${id}-title`} className="type-h2">
        {title}
      </h2>
      {children}
    </Reveal>
  );
}

function NoCompatList({ name }: { name: string }) {
  return (
    <div className="grid justify-items-start gap-4 rounded-card border border-warn-ink/40 bg-surface p-6">
      <p className="type-body">
        No car list for this part yet. Send us your make, model and year, and we confirm the fit before you
        order.
      </p>
      <WhatsAppButton href={whatsappLink(`Hi Shamim Autos, will ${name} fit my car? My car is: `)} size="sm">
        Check on WhatsApp
      </WhatsAppButton>
    </div>
  );
}
