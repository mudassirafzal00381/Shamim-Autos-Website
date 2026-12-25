import { z } from 'zod';

// What staff can edit on the site's pages, as plain data. The admin forms, the server and the pages share
// these shapes, and every value has a default, so a page never shows an empty gap.

const line = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters.`);

/** A list position typed in a form: "3" → 3. */
export const sortOrder = z
  .string()
  .trim()
  .regex(/^\d{1,3}$/, 'A whole number from 0 to 999.')
  .transform(Number);
/** A link inside this site, like "/shop", or a full https address. */
export const href = z
  .string()
  .trim()
  .max(300)
  .refine((value) => value === '' || /^\/(?!\/)/.test(value) || /^https:\/\//.test(value), {
    message: 'Start with / for a page on this site, or https:// for another site.',
  });
const mediaUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === '' || /^https:\/\//.test(value) || value.startsWith('/'), {
    message: 'Use a full https address.',
  });

/** Pictures staff can choose for the trust strip. The drawings are in src/components/home/TrustIcon.tsx. */
export const TRUST_ICONS = {
  genuine: 'Shield',
  delivery: 'Truck',
  cod: 'Banknote',
  fitting: 'Spanner',
  returns: 'Return arrow',
  support: 'Speech bubble',
} as const;
export type TrustIconName = keyof typeof TRUST_ICONS;

/** Sections of the home page whose heading staff can rewrite, or switch off, in page order. */
export const HOME_SECTIONS = {
  categories: {
    label: 'Categories',
    title: 'Find it fast',
    text: 'Every part and accessory, sorted like a workshop.',
  },
  machine: {
    label: 'Inside the machine',
    title: 'Inside the machine',
    text: 'Engine to interior. The parts that matter, up close.',
  },
  bestSellers: { label: 'Best sellers', title: 'Most wanted', text: '' },
  lookbook: {
    label: 'Lookbook',
    title: 'Before. After.',
    text: 'Fitted in our workshop. Drag to compare.',
  },
  services: {
    label: 'Services',
    title: 'The workshop',
    text: 'Oil changes, lathe work and installation. All in-house.',
  },
  testimonials: { label: 'Testimonials', title: 'What drivers say', text: '' },
  blog: { label: 'Car care tips', title: 'Car care tips', text: '' },
} as const;
export type HomeSectionKey = keyof typeof HOME_SECTIONS;

const homeSection = ({ title, text }: { title: string; text: string }) =>
  z
    .object({
      show: z.boolean(),
      title: line(60).min(2, 'Write a heading, or switch the section off.'),
      text: line(200),
    })
    .default({ show: true, title, text });

const world = z.object({ title: line(24).min(2, 'Add a title.'), text: line(120), imageUrl: mediaUrl });

export const homeSchema = z.object({
  hero: z.object({
    line1: line(40).min(2, 'Write the first line of the headline.'),
    line2: line(40),
    text: line(240),
    primaryLabel: line(30).min(2, 'Name the main button.'),
    primaryHref: href.refine((value) => value !== '', 'Where the main button goes.'),
    whatsappLabel: line(30),
    /** A short muted loop for large screens. Phones and Save-Data visitors see the poster only. */
    videoUrl: mediaUrl,
    /** The same loop as WebM, which is smaller. Optional. */
    webmUrl: mediaUrl.default(''),
    posterUrl: mediaUrl,
  }),
  trust: z
    .array(
      z.object({
        icon: z.enum(Object.keys(TRUST_ICONS) as [TrustIconName, ...TrustIconName[]]).default('genuine'),
        title: line(40).min(2, 'Add a title.'),
        text: line(120),
      }),
    )
    .max(6),
  worlds: z.object({ parts: world, decoration: world }).default({
    parts: { title: 'Spare parts', text: 'Keep it running.', imageUrl: '' },
    decoration: { title: 'Decoration', text: 'Make it yours.', imageUrl: '' },
  }),
  sections: z
    .object({
      categories: homeSection(HOME_SECTIONS.categories),
      machine: homeSection(HOME_SECTIONS.machine),
      bestSellers: homeSection(HOME_SECTIONS.bestSellers),
      lookbook: homeSection(HOME_SECTIONS.lookbook),
      services: homeSection(HOME_SECTIONS.services),
      testimonials: homeSection(HOME_SECTIONS.testimonials),
      blog: homeSection(HOME_SECTIONS.blog),
    })
    .prefault({}),
  story: z.object({ title: line(80), lines: z.array(line(160)).max(3) }).default({
    title: 'The\u00a0part. The\u00a0fit. The\u00a0finish.',
    lines: [
      'We sell the part, and we fit it.',
      'Nothing on the shelf? We make it on our own lathe.',
      'Call or WhatsApp us, before you buy and after.',
    ],
  }),
  featuredCategoryIds: z.array(z.string().max(40)).max(12),
  counters: z
    .array(
      z.object({
        /** As shown, like "15,000". The home page counts up to the number in it. */
        value: line(12).regex(/^[\d,.]+$/, 'Digits only, like 15,000.'),
        suffix: line(4),
        label: line(40).min(2, 'Add a label.'),
      }),
    )
    .max(4),
  brands: z.array(z.object({ name: line(40).min(1, 'Add the brand name.'), logoUrl: mediaUrl })).max(24),
  finalCta: z.object({
    headline: line(80),
    text: line(200),
    buttonLabel: line(30),
    buttonHref: href,
  }),
});

export type HomeContent = z.output<typeof homeSchema>;
export type HomeInput = z.input<typeof homeSchema>;

export const HOME_DEFAULTS: HomeContent = homeSchema.parse({
  hero: {
    line1: 'Parts that fit.',
    line2: 'Style that stands out.',
    text: 'Spare parts, oils and car styling, delivered across Pakistan. Or fitted at our own workshop.',
    primaryLabel: 'Shop decoration',
    primaryHref: '/shop/decoration',
    whatsappLabel: 'Ask on WhatsApp',
    videoUrl: '',
    posterUrl: '',
  },
  trust: [
    { icon: 'genuine', title: 'Genuine parts', text: 'Brand and part number on every listing.' },
    { icon: 'delivery', title: 'Nationwide delivery', text: 'To your door, or ready to collect.' },
    { icon: 'cod', title: 'Cash on Delivery', text: 'JazzCash, EasyPaisa and bank transfer too.' },
    { icon: 'fitting', title: 'Expert fitting', text: 'At our own workshop.' },
  ],
  featuredCategoryIds: [],
  counters: [],
  brands: [],
  finalCta: {
    headline: 'Tell us the car. We find the part.',
    text: 'Send a photo on WhatsApp. We reply with what fits and what it costs.',
    buttonLabel: 'Ask on WhatsApp',
    buttonHref: '',
  },
});

export type PromoData = { text: string; linkLabel: string; linkHref: string };

/** Set by the seed on sample entries. Saving a changed entry clears it, and "Remove demo data" deletes the rest. */
const sample = z.boolean().default(false);

export const aboutSchema = z.object({
  /** The big headline over the shop photo. */
  headline: line(80).default('Parts. Style. Workshop. One name.'),
  intro: line(400),
  /** Empty shows the first published shop picture from the gallery. */
  heroUrl: mediaUrl.default(''),
  sections: z.array(z.object({ title: line(80).min(2, 'Add a heading.'), body: line(2000) })).max(8),
  timelineTitle: line(60).default('How we got here'),
  timeline: z
    .array(
      z.object({
        year: line(10).min(2, 'Add the year.'),
        title: line(80).min(2, 'Add a title.'),
        text: line(300),
        sample,
      }),
    )
    .max(20),
  valuesTitle: line(60).default('Our standards'),
  values: z
    .array(
      z.object({
        icon: z.enum(Object.keys(TRUST_ICONS) as [TrustIconName, ...TrustIconName[]]).default('genuine'),
        title: line(40).min(2, 'Add a title.'),
        text: line(200),
      }),
    )
    .max(4)
    .default([]),
  teamTitle: line(60).default('The team'),
  team: z
    .array(
      z.object({
        name: line(60).min(2, 'Add the name.'),
        role: line(60),
        photoUrl: mediaUrl,
        sample,
      }),
    )
    .max(12)
    .default([]),
  photosTitle: line(60).default('Inside the workshop'),
  ctaTitle: line(80).default('Visit the shop'),
  ctaText: line(200).default('Bring the car, the old part, or a photo.'),
});

export type AboutContent = z.output<typeof aboutSchema>;

export const ABOUT_DEFAULTS: AboutContent = aboutSchema.parse({
  intro:
    'Shamim Autos & Decoration supplies the parts, the oils and the styling, and has the workshop to fit them.',
  sections: [],
  timeline: [],
  values: [
    {
      icon: 'genuine',
      title: 'Fit first',
      text: 'Tell us the car. We check the part before you pay.',
    },
    {
      icon: 'cod',
      title: 'Straight prices',
      text: 'Prices are on the page. Delivery is shown before you order.',
    },
    {
      icon: 'fitting',
      title: 'Fitted in-house',
      text: 'Oil, lathe work and installation stay under our roof.',
    },
    {
      icon: 'support',
      title: 'A person answers',
      text: 'Call or message. You reach someone who knows the parts.',
    },
  ],
});

/** Pages whose heading and introduction staff can rewrite under Content, Page headings. */
export const PAGE_HEADINGS = {
  lookbook: {
    label: 'Lookbook',
    path: '/lookbook',
    title: 'Built to be looked at',
    text: 'Lighting, interiors, wheels and wraps. Open a car, then shop the look.',
  },
  gallery: {
    label: 'Gallery',
    path: '/gallery',
    title: 'Inside Shamim Autos',
    text: 'The counter, the lathe and the parts on the shelf.',
  },
  contact: {
    label: 'Contact',
    path: '/contact',
    title: 'Talk to someone who knows',
    text: 'WhatsApp is fastest. Send a photo of the old part, or its number.',
  },
  faq: {
    label: 'Questions & answers',
    path: '/faq',
    title: 'Straight answers',
    text: 'Orders, delivery, payment, returns and fitment.',
  },
  blog: {
    label: 'Car care tips',
    path: '/blog',
    title: 'Car care tips',
    text: 'Short, practical advice, straight from the workshop.',
  },
  notFound: {
    label: 'Page not found',
    path: '',
    title: 'Wrong turn.',
    text: 'This page is gone. Your part is not. Search for it, or head back to the shop.',
  },
} as const;
export type PageHeadingKey = keyof typeof PAGE_HEADINGS;

const pageHeading = ({ title, text }: { title: string; text: string }) =>
  z.object({ title: line(60).min(2, 'Write a heading.'), text: line(240) }).default({ title, text });

export const pagesSchema = z.object({
  lookbook: pageHeading(PAGE_HEADINGS.lookbook),
  gallery: pageHeading(PAGE_HEADINGS.gallery),
  contact: pageHeading(PAGE_HEADINGS.contact),
  faq: pageHeading(PAGE_HEADINGS.faq),
  blog: pageHeading(PAGE_HEADINGS.blog),
  notFound: pageHeading(PAGE_HEADINGS.notFound),
});
export type PagesContent = z.output<typeof pagesSchema>;
export type PagesInput = z.input<typeof pagesSchema>;
export const PAGES_DEFAULTS: PagesContent = pagesSchema.parse({});

type Option = { key: string; label: string };
const keyEnum = (options: readonly Option[], message: string) =>
  z.string().refine((value) => options.some((option) => option.key === value), message);

/** The lookbook's filter tabs, after "All". */
export const LOOK_CATEGORIES = [
  { key: 'lighting', label: 'Lighting' },
  { key: 'interior', label: 'Interior' },
  { key: 'exterior', label: 'Exterior' },
  { key: 'wheels', label: 'Wheels' },
  { key: 'wraps', label: 'Wraps' },
] as const;
export const lookCategory = keyEnum(LOOK_CATEGORIES, 'Choose a category.');

export const BLOG_CATEGORIES = [
  { key: 'oil-and-engine', label: 'Oil & engine' },
  { key: 'brakes-and-suspension', label: 'Brakes & suspension' },
  { key: 'styling', label: 'Styling' },
  { key: 'car-care', label: 'Car care' },
  { key: 'buying-guides', label: 'Buying guides' },
] as const;
export const blogCategory = keyEnum(BLOG_CATEGORIES, 'Choose a category.');

export const GALLERY_AREAS = [
  { key: 'workshop', label: 'Workshop' },
  { key: 'shop', label: 'Shop' },
] as const;
export const galleryArea = keyEnum(GALLERY_AREAS, 'Choose shop or workshop.');

export const optionLabel = (options: readonly Option[], key: string) =>
  options.find((option) => option.key === key)?.label ?? '';

/** The policy pages, in footer order. The slug is the address under /policies. */
export const POLICIES = [
  { slug: 'delivery', title: 'Shipping & delivery' },
  { slug: 'returns', title: 'Returns & refunds' },
  { slug: 'warranty', title: 'Warranty' },
  { slug: 'privacy', title: 'Privacy' },
  { slug: 'terms', title: 'Terms' },
] as const;

export type PolicySlug = (typeof POLICIES)[number]['slug'];
export const isPolicySlug = (slug: string): slug is PolicySlug => POLICIES.some((item) => item.slug === slug);

/** General FAQ groups. Each service's questions use the topic "service:<slug>". */
export const FAQ_TOPICS = [
  { key: 'orders', label: 'Orders' },
  { key: 'delivery', label: 'Delivery' },
  { key: 'payments', label: 'Payments' },
  { key: 'returns', label: 'Returns' },
  { key: 'fitment', label: 'Fitment' },
  { key: 'services', label: 'Services' },
  { key: 'general', label: 'Other questions' },
] as const;

export const serviceTopic = (slug: string) => `service:${slug}`;

export const faqSchema = z.object({
  topic: z.string().trim().min(1).max(60),
  question: line(200).min(5, 'Write the question.'),
  answer: line(2000).min(2, 'Write the answer.'),
  sortOrder: sortOrder,
  isPublished: z.boolean(),
});

export type FaqInput = z.input<typeof faqSchema>;

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

/** Whether the last part of an address could be a page at all. Bots send signs the database refuses to compare. */
export const couldBeSlug = (text: string) => /^[\w-]{1,200}$/.test(text);

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
