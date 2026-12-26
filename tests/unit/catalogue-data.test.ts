import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEPARTMENTS } from '@/config/categories';
import { FOOTER_COLUMNS, MAIN_LINKS } from '@/config/navigation';
import { whatsappLink } from '@/config/site';
import { VEHICLES } from '@/config/vehicles';
import { slugify } from '@/lib/utils';
import { DEMO_PRODUCTS } from '../../prisma/demo-products';
import { demoPictures, studioPictures } from '../../prisma/demo-pictures';
import { DEMO_RANGE } from '../../prisma/demo-range';

// Every category path in the config, as served by /shop/[...slug].
const CATEGORY_PAGES = new Set(
  DEPARTMENTS.flatMap((department) => [
    `/shop/${department.slug}`,
    ...department.children.flatMap((child) => [
      `/shop/${department.slug}/${child.slug}`,
      ...child.children.map((leaf) => `/shop/${department.slug}/${child.slug}/${leaf.slug}`),
    ]),
  ]),
);
// Pages with their own route in src/app.
const BUILT_PAGES = new Set([
  '/',
  '/shop',
  '/search',
  '/wishlist',
  '/compare',
  '/cart',
  '/checkout',
  '/track',
  '/services',
  '/services/oil-change',
  '/services/turning',
  '/services/decoration',
  '/lookbook',
  '/about',
  '/gallery',
  '/contact',
  '/faq',
  '/blog',
  '/policies/delivery',
  '/policies/returns',
  '/policies/warranty',
  '/policies/privacy',
  '/policies/terms',
  '/account',
]);
const hasPage = (href: string) => BUILT_PAGES.has(href) || CATEGORY_PAGES.has(href);

describe('catalogue data', () => {
  it('has 40 demo parts and 20 demo decoration items with unique addresses', () => {
    expect(DEMO_PRODUCTS.filter((item) => item.category.startsWith('spare-parts/'))).toHaveLength(40);
    expect(DEMO_PRODUCTS.filter((item) => item.category.startsWith('decoration/'))).toHaveLength(20);
    expect(new Set(DEMO_PRODUCTS.map((item) => slugify(item.name))).size).toBe(60);
  });

  it('only discounts from a higher price', () => {
    for (const item of DEMO_PRODUCTS) if (item.was) expect(item.was, item.name).toBeGreaterThan(item.price);
  });

  it('puts every demo product in a real category', () => {
    for (const { category } of DEMO_PRODUCTS)
      expect(CATEGORY_PAGES.has(`/shop/${category}`), category).toBe(true);
  });

  it('matches every fit to a known model and its years', () => {
    const models = VEHICLES.flatMap((make) =>
      make.models.map((model) => ({ ...model, car: `${make.name} ${model.name}` })),
    );
    for (const fit of DEMO_PRODUCTS.flatMap((item) => item.fits)) {
      const [, car, from, to] = /^(.+) (\d{4})-(\d{4})?$/.exec(fit)!;
      const model = models.find((entry) => entry.car === car);
      expect(model, fit).toBeDefined();
      expect(Number(from), fit).toBeGreaterThanOrEqual(model!.from);
      if (model!.to) expect(Number(to), fit).toBeLessThanOrEqual(model!.to);
    }
  });

  it('covers the 12 makes and both departments', () => {
    expect(VEHICLES).toHaveLength(12);
    expect(DEPARTMENTS.map((item) => item.children.length)).toEqual([11, 6]);
  });
});

describe('the showroom range', () => {
  const all = [...DEMO_PRODUCTS, ...DEMO_RANGE];
  const leaves = DEPARTMENTS.flatMap((department) =>
    department.children.flatMap((child) =>
      child.children.length
        ? child.children.map((leaf) => `${department.slug}/${child.slug}/${leaf.slug}`)
        : [`${department.slug}/${child.slug}`],
    ),
  );

  it('gives every product its own address', () => {
    expect(new Set(all.map((item) => slugify(item.name))).size).toBe(all.length);
  });

  it('uses real categories, sensible prices and pictures that exist', () => {
    for (const item of DEMO_RANGE) {
      expect(leaves, item.name).toContain(item.category);
      if (item.was) expect(item.was, item.name).toBeGreaterThan(item.price);
    }
    const pictures = [
      ...DEMO_PRODUCTS.flatMap((item) => demoPictures(item.name)),
      ...DEMO_RANGE.flatMap((item) => studioPictures(item.picture)),
    ];
    for (const url of new Set(pictures)) expect(existsSync(`public${url}`), url).toBe(true);
  });

  it('has at least five products in every category for every car and year', () => {
    const short: string[] = [];
    const now = new Date().getFullYear();
    const cars = VEHICLES.flatMap(({ name, models }) =>
      models.map((model) => ({ car: `${name} ${model.name}`, from: model.from, to: model.to ?? now })),
    );
    for (const category of leaves) {
      const shelf = all
        .filter((item) => item.category === category)
        .map(({ fits }) =>
          fits.map((fit) => {
            const [, car, from, to] = /^(.+) (\d{4})-(\d{4})?$/.exec(fit)!;
            return { car, from: Number(from), to: to ? Number(to) : now };
          }),
        );
      for (const { car, from, to } of cars)
        for (let year = from; year <= to; year += 1) {
          const count = shelf.filter(
            (fits) =>
              !fits.length || fits.some((fit) => fit.car === car && year >= fit.from && year <= fit.to),
          ).length;
          if (count < 5) short.push(`${category}: ${car} ${year} has ${count}`);
        }
    }
    expect(short).toEqual([]);
  });
});

describe('links', () => {
  it('has a page behind every menu and footer link', () => {
    const links = [...MAIN_LINKS, ...FOOTER_COLUMNS.flatMap((column) => column.links)];
    for (const { href } of links) expect(hasPage(href), href).toBe(true);
  });

  it('builds a valid WhatsApp link', () => {
    const link = new URL(whatsappLink());
    expect(link.origin + link.pathname).toBe('https://wa.me/923336021857');
    expect(link.searchParams.get('text')).toBe('Hi Shamim Autos, I need help with...');
  });
});
