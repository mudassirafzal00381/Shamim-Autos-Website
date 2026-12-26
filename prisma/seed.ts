import { existsSync } from 'node:fs';
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { z } from 'zod';
import { type CategoryNode, DEPARTMENTS } from '../src/config/categories';
import { VEHICLES } from '../src/config/vehicles';
import { PrismaClient } from '../src/generated/prisma/client';
import { rupees } from '../src/lib/money';
import { slugify } from '../src/lib/utils';
import { demoPictures, studioPictures } from './demo-pictures';
import { CATEGORY_CONTENT } from '../src/config/category-content';
import { seedContent, seedSampleGallery } from './content-seed';
import { DEMO_PRODUCTS, type DemoProduct } from './demo-products';
import { DEMO_RANGE, type RangeProduct } from './demo-range';
import { DEMO, DEMO_OIL, OFFERINGS, SERVICES } from './demo-services';

// Safe to run again: existing rows are updated or left alone, never duplicated.

const adminSchema = z.object({
  ADMIN_NAME: z.string().trim().min(1, 'is empty'),
  ADMIN_EMAIL: z.email().toLowerCase(),
  // bcrypt ignores everything after 72 bytes.
  ADMIN_PASSWORD: z.string().min(12, 'use at least 12 characters').max(72),
});

const env = adminSchema.safeParse(process.env);

if (!env.success) {
  const problems = env.error.issues.map((issue) => `  ${issue.path.join('.')}: ${issue.message}`).join('\n');
  console.error(`The seed needs the first admin account in .env:\n${problems}`);
  process.exit(1);
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL }),
});

async function seedOwner({
  ADMIN_NAME: name,
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD,
}: z.infer<typeof adminSchema>) {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return console.log('Owner account already exists, left unchanged.');
  await db.user.create({
    data: { name, email, role: 'OWNER', passwordHash: await hash(ADMIN_PASSWORD, 12) },
  });
}

async function seedCategories() {
  const idByPath = new Map<string, string>();

  for (const department of DEPARTMENTS) {
    const save = async (node: CategoryNode, sortOrder: number, parent?: { id: string; path: string }) => {
      const path = parent ? `${parent.path}/${node.slug}` : node.slug;
      const data = {
        name: node.name,
        slug: node.slug,
        type: department.type,
        sortOrder,
        parentId: parent?.id,
      };
      const { id } = await db.category.upsert({ where: { path }, create: { path, ...data }, update: data });
      idByPath.set(path, id);
      for (const [index, child] of node.children.entries()) await save(child, index, { id, path });
    };
    await save(department, DEPARTMENTS.indexOf(department));
  }
  return idByPath;
}

async function seedVehicles() {
  const idByName = new Map<string, string>();

  for (const [sortOrder, { name, models }] of VEHICLES.entries()) {
    const slug = slugify(name);
    const make = await db.vehicleMake.upsert({
      where: { slug },
      create: { name, slug, sortOrder },
      update: {},
    });

    for (const { name: modelName, from: yearFrom, to: yearTo, variants = [] } of models) {
      const modelSlug = slugify(modelName);
      const model = await db.vehicleModel.upsert({
        where: { makeId_slug: { makeId: make.id, slug: modelSlug } },
        create: { makeId: make.id, name: modelName, slug: modelSlug, yearFrom, yearTo },
        update: {},
      });
      idByName.set(`${name} ${modelName}`, model.id);
      await db.vehicleVariant.createMany({
        data: variants.map((variant) => ({ modelId: model.id, name: variant })),
        skipDuplicates: true,
      });
    }
  }
  return idByName;
}

function parseFit(text: string, models: Map<string, string>) {
  const match = /^(.+) (\d{4})-(\d{4})?$/.exec(text);
  const modelId = match?.[1] && models.get(match[1]);
  if (!match || !modelId) throw new Error(`Unknown vehicle in demo data: "${text}"`);
  return { modelId, yearFrom: Number(match[2]), yearTo: match[3] ? Number(match[3]) : null };
}

/** Fills in category text once. Text the owner has edited is never overwritten. */
async function seedCategoryContent() {
  for (const [path, content] of Object.entries(CATEGORY_CONTENT)) {
    await db.category.updateMany({ where: { path, description: null }, data: content });
  }
  // A picture for each shelf below Spare parts and Decoration. A photo staff have added is left alone.
  const shelves = await db.category.findMany({
    where: { imageUrl: null, parent: { parentId: null } },
    select: { id: true, slug: true },
  });
  for (const { id, slug } of shelves)
    if (existsSync(`public/placeholders/categories/${slug}.webp`))
      await db.category.update({
        where: { id },
        data: { imageUrl: `/placeholders/categories/${slug}.webp` },
      });
}

/** The workshop's real services and the kinds of work they cover. Prices are left for the owner. */
async function seedServices() {
  for (const [sortOrder, service] of SERVICES.entries()) {
    const saved = await db.service.upsert({
      where: { slug: service.slug },
      create: { ...service, sortOrder },
      update: {},
    });
    const offerings = OFFERINGS[service.slug] ?? [];
    if (offerings.length && !(await db.serviceOffering.count({ where: { serviceId: saved.id } })))
      await db.serviceOffering.createMany({
        data: offerings.map((item, index) => ({ ...item, serviceId: saved.id, sortOrder: index })),
      });
  }
}

const minutes = (time: string) => {
  const [hours, mins] = time.split(':').map(Number);
  return hours! * 60 + mins!;
};

/**
 * Sample packages, add-ons and pictures for the service pages. `booking` adds what only a test shop may have:
 * invented starting prices and opening hours, which would let a visitor book a time nobody agreed to.
 */
async function seedDemoServices({ booking }: { booking: boolean }) {
  const services = await db.service.findMany({ select: { id: true, slug: true, imageUrl: true } });
  for (const service of services) {
    if (!service.imageUrl && DEMO.pictures[service.slug])
      await db.service.update({
        where: { id: service.id },
        data: {
          imageUrl: DEMO.pictures[service.slug],
          ...(booking ? { fromPricePaisa: DEMO.fromPrice[service.slug] } : {}),
        },
      });
    const addons = DEMO.addons[service.slug] ?? [];
    if (addons.length && !(await db.serviceAddon.count({ where: { serviceId: service.id } })))
      await db.serviceAddon.createMany({
        data: addons.map((addon, index) => ({
          ...addon,
          serviceId: service.id,
          sortOrder: index,
          isDemo: true,
        })),
      });
    const slots = DEMO.slots[service.slug];
    if (booking && slots && !(await db.slotRule.count({ where: { serviceId: service.id } })))
      await db.slotRule.createMany({
        data: DEMO.hours.map(({ weekday, start, end }) => ({
          serviceId: service.id,
          weekday,
          startMinute: minutes(start),
          endMinute: minutes(end),
          slotMinutes: slots.minutes,
          capacity: slots.capacity,
        })),
      });
  }

  const oil = services.find((service) => service.slug === 'oil-change')!;
  if (!(await db.servicePackage.count({ where: { serviceId: oil.id } })))
    await db.servicePackage.createMany({
      data: DEMO.packages.map((item, index) => ({
        ...item,
        serviceId: oil.id,
        sortOrder: index,
        isDemo: true,
      })),
    });

  const turning = services.find((service) => service.slug === 'turning')!;
  if (!(await db.serviceGalleryItem.count({ where: { serviceId: turning.id } })))
    await db.serviceGalleryItem.createMany({
      data: DEMO.gallery.map(({ title, slug }, index) => ({
        serviceId: turning.id,
        title,
        beforeUrl: `/placeholders/services/${slug}-before.webp`,
        afterUrl: `/placeholders/services/${slug}-after.webp`,
        sortOrder: index,
        isDemo: true,
      })),
    });

  for (const [sortOrder, item] of DEMO.lookbook.entries()) {
    const products = await db.product.findMany({
      where: { slug: { in: item.products.map(slugify) } },
      select: { id: true },
    });
    await db.lookbookItem.upsert({
      where: { slug: item.slug },
      create: {
        title: item.title,
        slug: item.slug,
        vehicle: item.vehicle,
        category: item.category,
        description: 'Sample entry for testing. Real photos of finished cars come from the workshop.',
        coverUrl: `/placeholders/${item.cover}.webp`,
        beforeUrl: item.before ? `/placeholders/${item.before}.webp` : null,
        status: 'PUBLISHED',
        sortOrder,
        isDemo: true,
        products: { create: products.map(({ id }) => ({ productId: id })) },
      },
      update: {},
    });
  }
}

/** Sample oil grades for the Oil Finder, linked to the demo oils and filters. */
async function seedDemoOil(models: Map<string, string>) {
  if (await db.oilRecommendation.count()) return;
  const variantOf = async (name?: string) =>
    name
      ? (
          await db.productVariant.findFirst({
            where: { product: { slug: slugify(name) } },
            select: { id: true },
          })
        )?.id
      : undefined;
  for (const item of DEMO_OIL) {
    const modelId = models.get(item.model);
    if (!modelId) throw new Error(`Unknown car in oil data: "${item.model}"`);
    await db.oilRecommendation.create({
      data: {
        isDemo: true,
        modelId,
        yearFrom: item.from,
        yearTo: item.to ?? null,
        viscosity: item.viscosity,
        capacityMl: Math.round(item.litres * 1000),
        changeIntervalKm: item.everyKm ?? null,
        productVariantId: await variantOf(item.oil),
        filterVariantId: await variantOf(item.filter),
        note: "Sample data. Check your owner's manual or ask us before buying.",
      },
    });
  }
}

/** Sample delivery zones so delivery estimates work in testing. The owner must check the days and prices. */
async function seedSampleShipping() {
  const zones = [
    {
      name: 'Major cities (sample)',
      cities: ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan'],
      isDefault: false,
      rate: {
        name: 'Courier',
        maxWeightGrams: 2000,
        pricePaisa: rupees(250),
        extraKgPaisa: rupees(80),
        freeAbovePaisa: rupees(10000),
        minDays: 2,
        maxDays: 4,
      },
    },
    {
      name: 'Rest of Pakistan (sample)',
      cities: [],
      isDefault: true,
      rate: {
        name: 'Courier',
        maxWeightGrams: 2000,
        pricePaisa: rupees(350),
        extraKgPaisa: rupees(100),
        freeAbovePaisa: rupees(15000),
        minDays: 3,
        maxDays: 6,
      },
    },
  ];
  for (const { rate, ...zone } of zones) {
    if (await db.shippingZone.findUnique({ where: { name: zone.name } })) continue;
    if (zone.isDefault && (await db.shippingZone.findFirst({ where: { isDefault: true } }))) continue;
    await db.shippingZone.create({ data: { ...zone, rates: { create: rate } } });
  }
}

/** Placeholder accounts, so the payment steps can be tested. The numbers are deliberately impossible. */
async function seedSamplePayments() {
  if (await db.paymentAccount.count()) return;
  await db.paymentAccount.createMany({
    data: [
      { method: 'JAZZCASH', title: 'SAMPLE ACCOUNT, DO NOT PAY', number: '0300-0000000' },
      { method: 'EASYPAISA', title: 'SAMPLE ACCOUNT, DO NOT PAY', number: '0300-0000000', sortOrder: 1 },
      {
        method: 'BANK_TRANSFER',
        title: 'SAMPLE ACCOUNT, DO NOT PAY',
        number: 'PK00 SMPL 0000 0000 0000 0000',
        bankName: 'Sample Bank',
        sortOrder: 2,
      },
    ],
  });
}

/** A sample cash-on-delivery fee, so the checkout line can be seen. */
async function seedSampleSettings() {
  await db.setting.upsert({
    where: { key: 'commerce' },
    create: { key: 'commerce', value: { maxCodPaisa: rupees(50000), codFeePaisa: rupees(50) } },
    update: {},
  });
}

async function seedSampleCoupons() {
  await db.coupon.createMany({
    skipDuplicates: true,
    data: [
      {
        isDemo: true,
        code: 'SAMPLE10',
        type: 'PERCENT',
        value: 10,
        minOrderPaisa: rupees(2000),
        maxDiscountPaisa: rupees(1000),
      },
      { isDemo: true, code: 'SAMPLE500', type: 'FIXED', value: rupees(500), minOrderPaisa: rupees(5000) },
      { isDemo: true, code: 'SAMPLESHIP', type: 'FREE_SHIPPING', minOrderPaisa: rupees(3000) },
    ],
  });
}

// Oils, fluids, coolant and batteries go in every car, but only in the right grade or size.
// They show "Check fitment" instead of "Universal fit".
const CHECK_FIRST = new Set([
  'Fully Synthetic Engine Oil 5W-30, 4 L',
  'Fully Synthetic Engine Oil 0W-20, 3 L',
  'Mineral Engine Oil 20W-50, 3 L',
  'CVT Transmission Fluid, 4 L',
  'DOT 4 Brake Fluid, 500 ml',
  'Maintenance-Free Battery 45 Ah',
  'Long-Life Coolant, 4 L',
  'Sport Steering Cover, 38 cm',
  'Stainless Steel Exhaust Tip',
]);

/** Reconditioned items, to show the condition filter. */
const USED = new Set(['Side Mirror with Indicator, Right', 'Aluminium Radiator', 'In-Tank Fuel Pump']);

/** Products sold in several options. Stock is split between them. */
const OPTIONS: Record<string, string[]> = {
  'Sport Steering Cover, 38 cm': ['Black', 'Red stitching', 'Beige'],
  'Leatherette Seat Cover Set': ['Black', 'Black and red'],
};

// Decoration that is fitted at the workshop links to the installation service.
const NO_INSTALL = ['decoration/car-care', 'decoration/interior-styling/perfumes'];

const demoDescription = (item: DemoProduct) => ({
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Demo product. ' },
        {
          type: 'text',
          text: `The price, stock and part number of this ${item.brand} item are invented for testing the shop.`,
        },
      ],
    },
    { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'At a glance' }] },
    {
      type: 'bulletList',
      content: Object.entries(item.specs).map(([name, value]) => ({
        type: 'listItem',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: `${name}: ${value}` }] }],
      })),
    },
  ],
});

type Sample = DemoProduct & Partial<Pick<RangeProduct, 'picture' | 'checkFirst'>>;

/** Everything one sample product needs, ready to save. `number` makes its SKU and part number. */
function sampleRecord(
  item: Sample,
  number: number,
  categories: Map<string, string>,
  models: Map<string, string>,
) {
  const categoryId = categories.get(item.category);
  if (!categoryId) throw new Error(`Unknown category in demo data: "${item.category}"`);
  const code = String(number).padStart(4, '0');
  const options = OPTIONS[item.name] ?? ['Standard'];
  const checkFirst = item.checkFirst ?? CHECK_FIRST.has(item.name);
  return {
    item,
    slug: slugify(item.name),
    installable:
      item.category.startsWith('decoration/') && !NO_INSTALL.some((path) => item.category.startsWith(path)),
    product: {
      name: item.name,
      slug: slugify(item.name),
      categoryId,
      summary: Object.entries(item.specs)
        .slice(0, 2)
        .map(([name, value]) => `${name}: ${value}`)
        .join(', '),
      description: demoDescription(item),
      status: 'ACTIVE' as const,
      condition: USED.has(item.name) ? ('USED' as const) : ('NEW' as const),
      isDemo: true,
      isFeatured: item.featured ?? false,
      isUniversal: item.fits.length === 0 && !checkFirst,
      soldCount: (number * 37) % 50,
    },
    specs: Object.entries(item.specs).map(([name, value], sortOrder) => ({ name, value, sortOrder })),
    images: (item.picture ? studioPictures(item.picture) : demoPictures(item.name)).map((url, sortOrder) => ({
      url,
      alt: `${item.name}, ${sortOrder === 0 ? 'front' : 'close-up'} (demo picture)`,
      width: 1200,
      height: 1200,
      sortOrder,
    })),
    compatibility: item.fits.map((fit) => parseFit(fit, models)),
    variants: options.map((name, index) => {
      const share = Math.floor(item.stock / options.length);
      const suffix = options.length > 1 ? `-${index + 1}` : '';
      return {
        name,
        sortOrder: index,
        sku: `DEMO-${code}${suffix}`,
        partNumber: `DEMO-PN-${code}${suffix}`,
        regularPaisa: rupees(item.was ?? item.price),
        salePaisa: item.was ? rupees(item.price) : null,
        pricePaisa: rupees(item.price),
        compareAtPaisa: item.was ? rupees(item.was) : null,
        stock: index === 0 ? item.stock - share * (options.length - 1) : share,
      };
    }),
  };
}

/** Saves the samples that are not there yet, many at a time: the live database is far away. */
async function seedProducts(
  items: Sample[],
  categories: Map<string, string>,
  models: Map<string, string>,
  installServiceId: string | undefined,
) {
  const present = new Set((await db.product.findMany({ select: { slug: true } })).map(({ slug }) => slug));
  const records = items
    .map((item, index) => sampleRecord(item, index + 1, categories, models))
    .filter(({ slug }) => !present.has(slug));

  await db.brand.createMany({
    data: [...new Set(records.map(({ item }) => item.brand))].map((name) => ({
      name,
      slug: slugify(name),
      isDemo: true,
    })),
    skipDuplicates: true,
  });
  const brands = new Map((await db.brand.findMany()).map(({ slug, id }) => [slug, id]));

  const BATCH = 60;
  for (let start = 0; start < records.length; start += BATCH) {
    const batch = records.slice(start, start + BATCH);
    // All or nothing, so a lost connection never leaves a product without its price or picture.
    await db.$transaction(
      async (tx) => {
        const saved = await tx.product.createManyAndReturn({
          data: batch.map(({ item, product, installable }) => ({
            ...product,
            brandId: brands.get(slugify(item.brand)),
            installServiceId: installable ? installServiceId : undefined,
          })),
          select: { id: true, slug: true },
        });
        const ids = new Map(saved.map(({ slug, id }) => [slug, id]));
        const rows = <T extends object>(pick: (record: (typeof batch)[number]) => T[]) =>
          batch.flatMap((record) =>
            pick(record).map((row) => ({ ...row, productId: ids.get(record.slug)! })),
          );
        await tx.productSpec.createMany({ data: rows(({ specs }) => specs) });
        await tx.productImage.createMany({ data: rows(({ images }) => images) });
        await tx.productCompatibility.createMany({ data: rows(({ compatibility }) => compatibility) });
        const variants = await tx.productVariant.createManyAndReturn({
          data: rows((record) => record.variants),
          select: { id: true, stock: true },
        });
        await tx.stockMovement.createMany({
          data: variants
            .filter(({ stock }) => stock)
            .map(({ id, stock }) => ({
              variantId: id,
              change: stock,
              reason: 'OPENING' as const,
              note: 'Demo stock',
            })),
        });
      },
      { timeout: 120_000, maxWait: 20_000 },
    );
    console.log(`Sample products saved: ${Math.min(start + BATCH, records.length)} of ${records.length}`);
  }
}

// Sample reviews so the review layout can be tested. Each is plainly marked as a sample.
const DEMO_REVIEWS: {
  product: string;
  rating: number;
  title: string;
  photos?: boolean;
  verified?: boolean;
}[] = [
  {
    product: 'Iridium Spark Plug Set (4 pcs)',
    rating: 5,
    title: 'Sample review',
    verified: true,
    photos: true,
  },
  { product: 'Iridium Spark Plug Set (4 pcs)', rating: 4, title: 'Sample review' },
  { product: 'Iridium Spark Plug Set (4 pcs)', rating: 5, title: 'Sample review' },
  { product: 'Front Ceramic Brake Pads', rating: 5, title: 'Sample review', photos: true },
  { product: 'Front Ceramic Brake Pads', rating: 3, title: 'Sample review' },
  { product: 'H4 LED Headlight Bulb Pair, 6000K', rating: 4, title: 'Sample review', verified: true },
  { product: 'Leatherette Seat Cover Set', rating: 5, title: 'Sample review' },
  { product: 'Fully Synthetic Engine Oil 5W-30, 4 L', rating: 4, title: 'Sample review' },
  { product: '9-inch Android Panel, 4 GB / 64 GB', rating: 4, title: 'Sample review' },
];

async function seedDemoReviews() {
  if (await db.review.count({ where: { customer: { phone: { startsWith: 'DEMO-' } } } })) return;

  for (const [index, review] of DEMO_REVIEWS.entries()) {
    const product = await db.product.findUnique({
      where: { slug: slugify(review.product) },
      select: {
        id: true,
        name: true,
        variants: { take: 1, select: { id: true, sku: true, pricePaisa: true } },
      },
    });
    if (!product) continue;
    const phone = `DEMO-${String(index + 1).padStart(4, '0')}`;
    const customer = await db.customer.create({
      data: { name: `Demo customer ${index + 1}`, phone, isDemo: true },
    });

    // A verified buyer needs an order. Demo orders are created already deleted, so no list or report counts them.
    let orderItemId: string | undefined;
    const variant = product.variants[0];
    if (review.verified && variant) {
      const order = await db.order.create({
        data: {
          number: `DEMO-${phone}`,
          customerId: customer.id,
          contactName: customer.name,
          contactPhone: phone,
          status: 'DELIVERED',
          paymentMethod: 'COD',
          paymentStatus: 'PAID',
          deliveryMethod: 'PICKUP',
          subtotalPaisa: variant.pricePaisa,
          totalPaisa: variant.pricePaisa,
          idempotencyKey: `demo-${phone}`,
          deletedAt: new Date(),
          items: {
            create: {
              variantId: variant.id,
              name: product.name,
              sku: variant.sku,
              unitPricePaisa: variant.pricePaisa,
              quantity: 1,
            },
          },
        },
        select: { items: { select: { id: true } } },
      });
      orderItemId = order.items[0]?.id;
    }

    await db.review.create({
      data: {
        productId: product.id,
        customerId: customer.id,
        orderItemId,
        rating: review.rating,
        title: review.title,
        body: 'This is a sample review added with the demo products to test the layout. It is not from a real customer.',
        status: 'APPROVED',
        images: review.photos
          ? {
              create: [
                {
                  url: '/placeholders/products/brake-disc-2.webp',
                  alt: 'Sample review photo',
                  width: 1200,
                  height: 1200,
                },
              ],
            }
          : undefined,
      },
    });
  }
}

async function main(admin: z.infer<typeof adminSchema>) {
  await seedOwner(admin);
  const categories = await seedCategories();
  await seedCategoryContent();
  const models = await seedVehicles();
  await seedServices();

  // SEED_DEMO: "true" fills a test shop with everything, "showroom" fills the live shop's shelves before the
  // real stock is in, "false" adds no samples. The showroom leaves out whatever could mislead a customer:
  // reviews, payment accounts, delivery prices, coupons, opening hours, the team and the oil grades.
  const mode = process.env.SEED_DEMO ?? 'true';
  const demo = mode !== 'false' && mode !== 'showroom';
  if (mode !== 'false') {
    const install = await db.service.findUnique({ where: { slug: 'decoration' } });
    const samples: Sample[] = demo ? DEMO_PRODUCTS : [...DEMO_PRODUCTS, ...DEMO_RANGE];
    await seedProducts(samples, categories, models, install?.id);
    await seedDemoServices({ booking: demo });
  }
  if (mode === 'showroom') await seedSampleGallery(db);
  if (demo) {
    await seedDemoReviews();
    await seedSampleShipping();
    await seedSamplePayments();
    await seedSampleCoupons();
    await seedSampleSettings();
    await seedDemoOil(models);
  }
  // After the products, because the first articles link to them.
  await seedContent(db, { demo });

  const [owners, categoryCount, makes, modelCount, products, reviews] = await Promise.all([
    db.user.count({ where: { role: 'OWNER' } }),
    db.category.count(),
    db.vehicleMake.count(),
    db.vehicleModel.count(),
    db.product.count({ where: { isDemo: true } }),
    db.review.count(),
  ]);
  console.log({
    owners,
    categories: categoryCount,
    makes,
    models: modelCount,
    demoProducts: products,
    reviews,
  });
}

try {
  await main(env.data);
} finally {
  await db.$disconnect();
}
