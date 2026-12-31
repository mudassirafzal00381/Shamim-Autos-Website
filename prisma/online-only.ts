import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { type Prisma, PrismaClient } from '../src/generated/prisma/client';
import type { RichNode } from '../src/lib/rich-text';
import { inline } from './content-seed';
import { onlineArticle, onlineData, onlineText } from './online-only-text';

// Brings a database filled before December 2026 in line with a shop that sells online only: the first copy
// loses its workshop and booking words, the three services are switched off, and the address for staff emails
// moves to the alert settings. It deletes nothing, leaves alone every text staff have rewritten, and is safe to
// run again. Without --apply it only lists what it would change:
//   pnpm db:online-only            pnpm db:online-only --apply

const apply = process.argv.includes('--apply');
const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL }),
  // All or nothing, also when the database is far away.
  transactionOptions: { maxWait: 20_000, timeout: 120_000 },
});

const json = (value: unknown) => value as Prisma.InputJsonValue;
const differs = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

const steps: { what: string; run: Prisma.PrismaPromise<unknown> }[] = [];
const plan = (what: string, run: Prisma.PrismaPromise<unknown>) => steps.push({ what, run });

for (const block of await db.contentBlock.findMany()) {
  const before = block.data as Record<string, unknown>;
  let after: Record<string, unknown>;
  if (block.type === 'policy')
    after = before.body ? { ...before, body: onlineArticle(before.body as RichNode, inline) } : before;
  else after = onlineData(before);
  if (block.key === 'home' && after.sections) {
    const sections = { ...(after.sections as Record<string, unknown>) };
    delete sections.services;
    after = { ...after, sections };
  }
  if (differs(before, after))
    plan(
      `page text: ${block.key}`,
      db.contentBlock.update({ where: { id: block.id }, data: { data: json(after) } }),
    );
}

for (const post of await db.blogPost.findMany({ select: { id: true, slug: true, body: true } })) {
  const body = onlineArticle(post.body as RichNode, inline);
  if (differs(post.body, body))
    plan(`article: ${post.slug}`, db.blogPost.update({ where: { id: post.id }, data: { body: json(body) } }));
}

for (const { id, path, description, seoText } of await db.category.findMany({
  select: { id: true, path: true, description: true, seoText: true },
})) {
  const data = {
    description: description && onlineText(description),
    seoText: seoText && onlineText(seoText),
  };
  if (differs({ description, seoText }, data))
    plan(`category text: ${path}`, db.category.update({ where: { id }, data }));
}

for (const { id, caption } of await db.galleryItem.findMany({ where: { isDemo: true } }))
  if (onlineText(caption) !== caption)
    plan(
      `gallery caption: ${caption}`,
      db.galleryItem.update({ where: { id }, data: { caption: onlineText(caption) } }),
    );

const looks = { isDemo: true, description: { contains: 'come from the workshop.' } };
for (const { id, title, description } of await db.lookbookItem.findMany({ where: looks }))
  plan(
    `lookbook sample: ${title}`,
    db.lookbookItem.update({
      where: { id },
      data: { description: description!.replace('come from the workshop.', 'come from the shop.') },
    }),
  );

// The text of a sample product names its brand and how it was made.
for (const { id, name, description } of await db.product.findMany({
  where: { isDemo: true, brand: { slug: 'shamim-workshop' } },
})) {
  const text = JSON.stringify(description);
  const next = text
    .replaceAll('Shamim Workshop', 'Shamim Autos')
    .replaceAll('Made: Turned to order', 'Sold as: Pair');
  if (next !== text)
    plan(
      `sample product: ${name}`,
      db.product.update({ where: { id }, data: { description: JSON.parse(next) } }),
    );
}

for (const { id, question, answer } of await db.faq.findMany())
  if (onlineText(answer) !== answer)
    plan(`answer: ${question}`, db.faq.update({ where: { id }, data: { answer: onlineText(answer) } }));

const serviceFaqs = {
  isPublished: true,
  OR: [{ topic: 'services' }, { topic: { startsWith: 'service:' } }],
};
const hidden = await db.faq.count({ where: serviceFaqs });
if (hidden)
  plan(
    `hide ${hidden} questions about services`,
    db.faq.updateMany({ where: serviceFaqs, data: { isPublished: false } }),
  );

const active = await db.service.count({ where: { isActive: true } });
if (active)
  plan(
    `switch off ${active} services`,
    db.service.updateMany({ where: { isActive: true }, data: { isActive: false } }),
  );

const brand = await db.brand.findUnique({ where: { slug: 'shamim-workshop' } });
if (brand?.isDemo && brand.name === 'Shamim Workshop')
  plan(
    'sample brand: Shamim Workshop → Shamim Autos',
    db.brand.update({ where: { id: brand.id }, data: { name: 'Shamim Autos' } }),
  );

const read = async (key: string) =>
  ((await db.setting.findUnique({ where: { key } }))?.value ?? {}) as Record<string, unknown>;
const staffEmail = (await read('bookings')).staffEmail;
const alerts = await read('alerts');
if (staffEmail && !alerts.staffEmail) {
  const value = json({ ...alerts, staffEmail });
  plan(
    'staff email moves to Settings, Alerts',
    db.setting.upsert({ where: { key: 'alerts' }, create: { key: 'alerts', value }, update: { value } }),
  );
}

for (const { what } of steps) console.log(`${apply ? 'Changing' : 'Would change'} ${what}`);
if (!steps.length) console.log('Nothing to change.');
else if (apply) {
  await db.$transaction(steps.map(({ run }) => run));
  console.log(
    `Done: ${steps.length} changes. Pages show them within the hour, or after the next deployment.`,
  );
} else console.log(`${steps.length} changes. Run again with --apply to make them.`);
await db.$disconnect();
