import {
  BookOpen,
  FileText,
  Heading,
  HelpCircle,
  House,
  Images,
  Info,
  SwatchBook,
  Wrench,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/server/admin/session';

export const metadata: Metadata = { title: 'Content' };

const AREAS = [
  {
    href: '/admin/content/home',
    icon: House,
    title: 'Home page',
    text: 'Hero, trust strip, categories, counters, testimonials, brands and banners.',
  },
  {
    href: '/admin/content/services',
    icon: Wrench,
    title: 'Services',
    text: 'Packages, prices, job types and questions for each service.',
  },
  {
    href: '/admin/content/lookbook',
    icon: SwatchBook,
    title: 'Lookbook',
    text: 'Finished cars with before and after pictures.',
  },
  {
    href: '/admin/content/about',
    icon: Info,
    title: 'About page',
    text: 'Your story, timeline, values and team.',
  },
  {
    href: '/admin/content/gallery',
    icon: Images,
    title: 'Gallery',
    text: 'Pictures and short videos of the shop and workshop.',
  },
  {
    href: '/admin/content/pages',
    icon: Heading,
    title: 'Page headings',
    text: 'First words on the lookbook, gallery, contact, tips and “page not found” pages.',
  },
  {
    href: '/admin/content/faqs',
    icon: HelpCircle,
    title: 'Questions & answers',
    text: 'Ordering, delivery, payments and more.',
  },
  {
    href: '/admin/content/policies',
    icon: FileText,
    title: 'Policies',
    text: 'Delivery, returns, warranty, privacy and terms.',
  },
  {
    href: '/admin/content/blog',
    icon: BookOpen,
    title: 'Car care tips',
    text: 'Posts with categories, products and scheduling.',
  },
];

export default async function ContentPage() {
  await requireAdmin('content', '/admin/content');
  return (
    <>
      <PageHeader
        title="Content"
        text="Words and pictures on the site. Saved changes appear straight away, without a new deploy."
      />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {AREAS.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <Link
              href={href}
              className="grid h-full content-start gap-2 rounded-card border border-line bg-surface p-5 transition-[border-color,box-shadow] duration-base hover:border-neon/60 hover:shadow-glow-sm"
            >
              <Icon aria-hidden className="size-6 text-accent-ink" />
              <span className="type-h4">{title}</span>
              <span className="text-muted type-small">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
