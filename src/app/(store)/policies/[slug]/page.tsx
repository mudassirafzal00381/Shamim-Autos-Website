import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Contents } from '@/components/content/Contents';
import { PlannedNotice } from '@/components/content/PlannedNotice';
import { RichText } from '@/components/product/detail/RichText';
import { SectionHeading } from '@/components/ui/section-heading';
import { formatDate } from '@/lib/admin-format';
import { prepareArticle } from '@/lib/article';
import { pageMetadata } from '@/lib/seo';
import { isPolicySlug, POLICIES, type PolicySlug } from '@/lib/content';
import { cn } from '@/lib/utils';
import { getPolicy } from '@/server/content';
import { trail } from '@/components/ui/breadcrumbs';

// Saved policies refresh this page straight away; the hour is a safety net.
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => POLICIES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isPolicySlug(slug)) return {};
  const policy = await getPolicy(slug);
  const title = policy?.title ?? POLICIES.find((item) => item.slug === slug)!.title;
  return pageMetadata({
    title,
    description: ABOUT_POLICY[slug],
    path: `/policies/${slug}`,
    index: Boolean(policy),
  });
}

const ABOUT_POLICY: Record<PolicySlug, string> = {
  delivery: 'How Shamim Autos sends orders across Pakistan by courier, how long it takes, and store pickup.',
  returns: 'When you can return or exchange a part bought from Shamim Autos, and how refunds are paid.',
  warranty: 'What the warranty on parts, decoration and workshop jobs from Shamim Autos covers.',
  privacy: 'What Shamim Autos keeps about you, why, and how to have it changed or removed.',
  terms: 'The terms for buying parts and booking services from Shamim Autos & Decoration.',
};

const PolicyLinks = ({ current, className }: { current: string; className?: string }) => (
  <nav aria-label="All policies" className={cn('grid gap-3', className)}>
    <p className="type-mono-label text-muted">All policies</p>
    <ul className="grid">
      {POLICIES.map((item) => (
        <li key={item.slug}>
          <Link
            href={`/policies/${item.slug}`}
            aria-current={item.slug === current ? 'page' : undefined}
            className="flex min-h-11 items-center text-muted transition-colors duration-fast type-small hover:text-fg aria-[current]:text-accent-ink"
          >
            {item.title}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  if (!isPolicySlug(slug)) notFound();
  const policy = await getPolicy(slug);
  const fallback = POLICIES.find((item) => item.slug === slug)!.title;
  if (!policy) return <PlannedNotice title={fallback} />;
  const { content, headings } = prepareArticle(policy.body);

  return (
    <article className="container-page grid gap-10 page-top pb-section">
      <SectionHeading
        as="h1"
        crumbs={trail(policy.title)}
        title={policy.title}
        description={`Last updated ${formatDate(policy.updatedAt)}`}
      />
      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
        <div className="grid content-start gap-10 self-start lg:sticky lg:top-28">
          <Contents headings={headings} />
          <PolicyLinks current={slug} className="max-lg:hidden" />
        </div>
        <RichText
          doc={{ type: 'doc', content }}
          className="grid max-w-3xl min-w-0 content-start gap-4 text-muted type-body [&_a]:text-accent-ink [&_a]:underline [&_strong]:text-fg"
        />
        <PolicyLinks current={slug} className="border-t border-line pt-6 lg:hidden" />
      </div>
    </article>
  );
}
