import { describe, expect, it } from 'vitest';
import { describeEvent, isPrivatePath } from '@/lib/analytics';
import type { WeekHours } from '@/lib/opening-hours';
import { clip, pageMetadata, pictureAlt } from '@/lib/seo';
import { parseFilters, plainPage } from '@/lib/shop-filters';
import {
  breadcrumbLd,
  coordinates,
  productLd,
  serviceLd,
  shopLd,
  type ShopFacts,
} from '@/lib/structured-data';
import { storeSchema } from '@/schemas/admin-settings';

const closed = { open: '', close: '' };
const shop: ShopFacts = {
  address: null,
  city: null,
  province: null,
  postalCode: null,
  mapPlace: null,
  mapUrl: null,
  email: null,
  weekHours: Array.from({ length: 7 }, () => closed) as WeekHours,
  social: [],
  establishedYear: null,
};
/** What a search engine receives: undefined fields are gone. */
const sent = (value: unknown) => JSON.parse(JSON.stringify(value));

describe('page descriptions', () => {
  it('gives every page one address, a share card and the shop name once', () => {
    const page = pageMetadata({ title: 'Contact', description: 'Call us.', path: '/contact' });
    expect(page.title).toBe('Contact');
    expect(page.alternates).toEqual({ canonical: '/contact' });
    expect(page.openGraph).toMatchObject({ url: '/contact', locale: 'en_PK' });
    expect(page.robots).toBeUndefined();
    const own = pageMetadata({ title: 'Oils | Shamim Autos', description: '', path: '/', index: false });
    expect(own.title).toEqual({ absolute: 'Oils | Shamim Autos' });
    expect(own.robots).toEqual({ index: false, follow: true });
  });

  it('cuts long text at a word', () => {
    expect(clip('short  text')).toBe('short text');
    const cut = clip('brake pads and discs '.repeat(20), 60);
    expect(cut.length).toBeLessThanOrEqual(60);
    expect(cut).toMatch(/(brake|pads|and|discs)…$/);
  });

  it('counts a page number only when nothing else is chosen', () => {
    expect(plainPage(parseFilters({ page: '3' }))).toBe(3);
    expect(plainPage(parseFilters({ page: '3', brand: 'bosch' }))).toBe(1);
    expect(plainPage(parseFilters({ sort: 'newest' }))).toBe(1);
  });
});

describe('picture text', () => {
  it('names the product and the cars', () => {
    expect(pictureAlt('Fog lamp – view 2', 'Fog lamp', ['Honda City'])).toBe(
      'Fog lamp for Honda City – view 2',
    );
    expect(pictureAlt('', 'Fog lamp', ['Honda City', 'Honda City'])).toBe('Fog lamp for Honda City');
    expect(pictureAlt('Seen from behind', 'Fog lamp')).toBe('Fog lamp: Seen from behind');
  });
  it('does not repeat a car or list too many', () => {
    expect(pictureAlt('', 'Corolla grille', ['Toyota Corolla'])).toBe('Corolla grille');
    expect(pictureAlt('', 'Wiper', ['Honda City', 'Kia Picanto', 'Suzuki Alto'])).toBe(
      'Wiper for Honda City, Kia Picanto and other cars',
    );
  });
});

describe('structured data', () => {
  it('leaves out what the shop has not supplied', () => {
    const data = sent(shopLd(shop, null));
    expect(data['@type']).toBe('AutoPartsStore');
    for (const key of [
      'geo',
      'openingHoursSpecification',
      'priceRange',
      'hasMap',
      'email',
      'aggregateRating',
    ])
      expect(data).not.toHaveProperty(key);
    expect(data.address).toEqual({ '@type': 'PostalAddress', addressCountry: 'PK' });
  });

  it('writes hours, place and prices', () => {
    const weekHours = shop.weekHours.map((day, i) => (i === 1 ? { open: '10:00', close: '00:00' } : day));
    const data = sent(
      shopLd(
        { ...shop, weekHours: weekHours as WeekHours, mapPlace: '31.52, 74.35' },
        { min: 45000, max: 12500000 },
      ),
    );
    expect(data.openingHoursSpecification).toEqual([
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Monday', opens: '10:00', closes: '23:59' },
    ]);
    expect(data.geo).toMatchObject({ latitude: 31.52, longitude: 74.35 });
    expect(data.priceRange).toBe('Rs 450 to Rs 125,000');
    expect(coordinates('Shamim Autos, Lahore')).toBeNull();
    expect(coordinates('95, 10')).toBeNull();
  });

  const product = {
    name: 'Oil filter',
    description: 'Fits.',
    path: '/product/oil-filter',
    images: ['/a.webp'],
    brand: 'Bosch',
    category: 'Filters',
    used: false,
    variants: [{ name: 'Standard', sku: 'F-1', partNumber: 'P1', price: 125050, stock: 0 }],
    rating: null,
    reviews: [],
    cars: [],
  };
  it('describes one price as an offer and several as a range', () => {
    const one = sent(productLd(product));
    expect(one.offers).toMatchObject({
      '@type': 'Offer',
      price: 1250.5,
      priceCurrency: 'PKR',
      availability: 'https://schema.org/OutOfStock',
    });
    expect(one).toMatchObject({ sku: 'F-1', mpn: 'P1', brand: { name: 'Bosch' } });
    expect(one).not.toHaveProperty('aggregateRating');
    const two = sent(
      productLd({
        ...product,
        variants: [
          ...product.variants,
          { name: 'Large', sku: 'F-2', partNumber: null, price: 200000, stock: 4 },
        ],
        rating: { average: 4.666, count: 41 },
      }),
    );
    expect(two.offers).toMatchObject({ lowPrice: 1250.5, highPrice: 2000, offerCount: 2 });
    expect(two.offers.availability).toBe('https://schema.org/InStock');
    expect(two.aggregateRating).toMatchObject({ ratingValue: 4.7, reviewCount: 41 });
  });

  it('numbers breadcrumbs and prices services', () => {
    const crumbs = sent(breadcrumbLd([{ label: 'Home', href: '/' }, { label: 'Contact' }]));
    expect(crumbs.itemListElement[1]).toEqual({ '@type': 'ListItem', position: 2, name: 'Contact' });
    const service = sent(
      serviceLd({
        slug: 'turning',
        name: 'Turning',
        summary: null,
        imageUrl: null,
        fromPricePaisa: 150000,
        packages: [],
        offerings: [],
      }),
    );
    expect(service.offers.priceSpecification.minPrice).toBe(1500);
  });
});

describe('statistics', () => {
  const item = { sku: 'F-1', name: 'Oil filter', price: 125000, quantity: 2 };
  it('sends rupees, not paisa, to both services', () => {
    const { ga, meta, metaName } = describeEvent('purchase', {
      items: [item],
      number: 'SA-1',
      total: 275000,
      shipping: 25000,
    });
    expect(ga).toMatchObject({ currency: 'PKR', value: 2500, transaction_id: 'SA-1', shipping: 250 });
    expect(metaName).toBe('Purchase');
    expect(meta).toMatchObject({ value: 2500, content_ids: ['F-1'], num_items: 2 });
  });
  it('stays silent where addresses hold private keys', () => {
    for (const path of ['/order/SA-1/thanks', '/bookings/BK-1', '/reset-password'])
      expect(isPrivatePath(path)).toBe(true);
    for (const path of ['/', '/orders-guide', '/product/order']) expect(isPrivatePath(path)).toBe(false);
  });
  it('accepts the Search Console code or the whole tag', () => {
    const { googleVerification } = storeSchema.shape;
    expect(googleVerification.parse('<meta name="google-site-verification" content="ab_C-1" />')).toBe(
      'ab_C-1',
    );
    expect(googleVerification.parse('')).toBe('');
    expect(googleVerification.safeParse('<script>').success).toBe(false);
  });
});
