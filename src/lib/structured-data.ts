import { site } from '@/config/site';
import { WEEKDAYS, type WeekHours } from './opening-hours';

// Facts about the shop and its pages in the schema.org vocabulary, which search engines read. Pure functions:
// nothing is included unless the shop has really supplied it.

export const absolute = (path: string) => new URL(path, site.url).toString();
export const ORGANIZATION_ID = absolute('/#organization');
export const SHOP_ID = absolute('/#shop');
const PHONE = site.phone.href.replace('tel:', '');
const LOGO = absolute('/brand/logo-full.png');

/** Whole rupees with paisa only when there are any: 1250000 → 12500 */
const rupees = (paisa: number) => paisa / 100;

export type ShopFacts = {
  address: string | null;
  city: string | null;
  province: string | null;
  postalCode: string | null;
  mapPlace: string | null;
  mapUrl: string | null;
  email: string | null;
  weekHours: WeekHours;
  social: { href: string }[];
  establishedYear: string | null;
};

/** "31.5204, 74.3587" → coordinates. Null for a place name. */
export function coordinates(place: string | null) {
  const match = place?.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (!match) return null;
  const [latitude, longitude] = [Number(match[1]), Number(match[2])];
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}

export const organizationLd = (shop: ShopFacts) => ({
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: site.name,
  alternateName: site.shortName,
  url: absolute('/'),
  logo: LOGO,
  description: site.description,
  foundingDate: shop.establishedYear ?? undefined,
  email: shop.email ?? undefined,
  sameAs: shop.social.length ? shop.social.map((item) => item.href) : undefined,
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: PHONE,
    contactType: 'customer service',
    areaServed: 'PK',
    availableLanguage: ['en', 'ur'],
  },
});

export const websiteLd = () => ({
  '@type': 'WebSite',
  '@id': absolute('/#website'),
  name: site.shortName,
  alternateName: site.name,
  url: absolute('/'),
  inLanguage: 'en-PK',
  publisher: { '@id': ORGANIZATION_ID },
});

/** The shop as a place to visit. AutoPartsStore is a kind of LocalBusiness. */
export function shopLd(shop: ShopFacts, prices: { min: number; max: number } | null) {
  const geo = coordinates(shop.mapPlace);
  const hours = shop.weekHours.flatMap((day, index) =>
    day.open
      ? [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: WEEKDAYS[index],
            opens: day.open,
            closes: day.close === '00:00' ? '23:59' : day.close,
          },
        ]
      : [],
  );
  return {
    '@type': 'AutoPartsStore',
    '@id': SHOP_ID,
    name: site.name,
    url: absolute('/'),
    image: absolute('/opengraph-image.png'),
    logo: LOGO,
    telephone: PHONE,
    email: shop.email ?? undefined,
    parentOrganization: { '@id': ORGANIZATION_ID },
    address: {
      '@type': 'PostalAddress',
      streetAddress: shop.address ?? undefined,
      addressLocality: shop.city ?? undefined,
      addressRegion: shop.province ?? undefined,
      postalCode: shop.postalCode ?? undefined,
      addressCountry: 'PK',
    },
    geo: geo ? { '@type': 'GeoCoordinates', ...geo } : undefined,
    hasMap: shop.mapUrl ?? undefined,
    openingHoursSpecification: hours.length ? hours : undefined,
    priceRange: prices
      ? `Rs ${rupees(prices.min).toLocaleString('en-US')} to Rs ${rupees(prices.max).toLocaleString('en-US')}`
      : undefined,
    currenciesAccepted: 'PKR',
    paymentAccepted: 'Cash, JazzCash, EasyPaisa, Bank transfer',
    areaServed: { '@type': 'Country', name: 'Pakistan' },
  };
}

type Crumb = { label: string; href?: string };

export const breadcrumbLd = (crumbs: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.label,
    item: crumb.href ? absolute(crumb.href) : undefined,
  })),
});

type ProductFacts = {
  name: string;
  description: string;
  path: string;
  images: string[];
  brand: string | null;
  category: string;
  used: boolean;
  variants: {
    name: string;
    sku: string;
    partNumber: string | null;
    price: number;
    stock: number;
  }[];
  rating: { average: number; count: number } | null;
  reviews: { rating: number; title: string | null; body: string | null; author: string; createdAt: Date }[];
  /** Cars the part is made for. */
  cars: string[];
};

export function productLd(product: ProductFacts) {
  const url = absolute(product.path);
  const itemCondition = `https://schema.org/${product.used ? 'UsedCondition' : 'NewCondition'}`;
  const offers = product.variants.map((variant) => ({
    '@type': 'Offer',
    name: product.variants.length > 1 ? variant.name : undefined,
    sku: variant.sku,
    mpn: variant.partNumber ?? undefined,
    url,
    price: rupees(variant.price),
    priceCurrency: 'PKR',
    availability: `https://schema.org/${variant.stock > 0 ? 'InStock' : 'OutOfStock'}`,
    itemCondition,
    seller: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: site.name },
  }));
  const prices = product.variants.map((variant) => rupees(variant.price));
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.description,
    url,
    image: product.images.map(absolute),
    sku: product.variants[0]?.sku,
    mpn: product.variants[0]?.partNumber ?? undefined,
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    category: product.category,
    itemCondition,
    isAccessoryOrSparePartFor: product.cars.length
      ? product.cars.slice(0, 20).map((name) => ({ '@type': 'Car', name }))
      : undefined,
    offers:
      offers.length === 1
        ? offers[0]
        : {
            '@type': 'AggregateOffer',
            priceCurrency: 'PKR',
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: offers.length,
            availability: `https://schema.org/${
              product.variants.some((variant) => variant.stock > 0) ? 'InStock' : 'OutOfStock'
            }`,
            offers,
          },
    aggregateRating: product.rating?.count
      ? {
          '@type': 'AggregateRating',
          ratingValue: Number(product.rating.average.toFixed(1)),
          reviewCount: product.rating.count,
          bestRating: 5,
          worstRating: 1,
        }
      : undefined,
    review: product.reviews.length
      ? product.reviews.slice(0, 5).map((review) => ({
          '@type': 'Review',
          reviewRating: { '@type': 'Rating', ratingValue: review.rating, bestRating: 5, worstRating: 1 },
          name: review.title ?? undefined,
          reviewBody: review.body ?? undefined,
          author: { '@type': 'Person', name: review.author },
          datePublished: review.createdAt.toISOString().slice(0, 10),
        }))
      : undefined,
  };
}

export const articleLd = (post: {
  title: string;
  description?: string;
  path: string;
  image: string;
  published: Date;
  modified: Date;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: post.title,
  description: post.description,
  image: absolute(post.image),
  datePublished: post.published.toISOString(),
  dateModified: post.modified.toISOString(),
  inLanguage: 'en-PK',
  author: { '@type': 'Organization', name: site.name, url: absolute('/about') },
  publisher: {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: site.name,
    logo: { '@type': 'ImageObject', url: LOGO },
  },
  mainEntityOfPage: absolute(post.path),
});

export function serviceLd(service: {
  slug: string;
  name: string;
  summary: string | null;
  imageUrl: string | null;
  fromPricePaisa: number | null;
  packages: { name: string; description: string | null; pricePaisa: number | null }[];
  offerings: { name: string; description: string | null }[];
}) {
  const url = absolute(`/services/${service.slug}`);
  const packages = service.packages.flatMap((item) =>
    item.pricePaisa === null
      ? []
      : [
          {
            '@type': 'Offer',
            name: item.name,
            description: item.description ?? undefined,
            price: rupees(item.pricePaisa),
            priceCurrency: 'PKR',
            url,
          },
        ],
  );
  const from = service.fromPricePaisa
    ? {
        '@type': 'Offer',
        url,
        priceCurrency: 'PKR',
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: rupees(service.fromPricePaisa),
          priceCurrency: 'PKR',
        },
      }
    : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: service.name,
    serviceType: service.name,
    description: service.summary ?? undefined,
    url,
    image: service.imageUrl ? absolute(service.imageUrl) : undefined,
    areaServed: { '@type': 'Country', name: 'Pakistan' },
    provider: {
      '@type': 'AutoPartsStore',
      '@id': SHOP_ID,
      name: site.name,
      url: absolute('/'),
      telephone: PHONE,
      address: { '@type': 'PostalAddress', addressCountry: 'PK' },
    },
    offers: packages.length ? packages : from,
    hasOfferCatalog: service.offerings.length
      ? {
          '@type': 'OfferCatalog',
          name: service.name,
          itemListElement: service.offerings.map((item) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: item.name,
              description: item.description ?? undefined,
            },
          })),
        }
      : undefined,
  };
}
