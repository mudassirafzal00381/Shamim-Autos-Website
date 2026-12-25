import type { Metadata } from 'next';
import Image from '@/components/ui/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Contents } from '@/components/content/Contents';
import { JsonLd } from '@/components/content/JsonLd';
import { PostCard } from '@/components/content/PostCard';
import { ShareButtons } from '@/components/content/ShareButtons';
import { ProductCard } from '@/components/product/ProductCard';
import { RichText } from '@/components/product/detail/RichText';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';
import { WhatsAppButton } from '@/components/ui/button';
import { site, whatsappLink } from '@/config/site';
import { formatDate } from '@/lib/admin-format';
import { prepareArticle, splitArticle } from '@/lib/article';
import { BLUR } from '@/lib/blur';
import { BLOG_CATEGORIES, optionLabel } from '@/lib/content';
import { clip, pageMetadata, shareCard } from '@/lib/seo';
import { articleLd } from '@/lib/structured-data';
import type { RichNode } from '@/lib/rich-text';
import { getCards } from '@/server/catalogue';
import { getBlogPost, getBlogPosts } from '@/server/content';

export const revalidate = 600;
// Made on the first visit and stored.
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

const PROSE =
  'grid gap-5 text-muted type-body-lg [&_a]:text-accent-ink [&_a]:underline [&_li]:pl-1 [&_ol]:gap-2 [&_strong]:text-fg [&_ul]:gap-2';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost((await params).slug);
  if (!post) return { title: 'Post not found', robots: { index: false } };
  return pageMetadata({
    title: post.seoTitle ?? post.title,
    description:
      post.seoDescription ??
      clip(post.excerpt ?? `${post.title}: advice from the ${site.shortName} workshop.`),
    path: `/blog/${post.slug}`,
    type: 'article',
    publishedTime: post.publishedAt?.toISOString(),
    modifiedTime: post.updatedAt.toISOString(),
    image: shareCard('tip', post.slug, post.title, post.updatedAt.getTime()),
  });
}

export default async function PostPage({ params }: Props) {
  const post = await getBlogPost((await params).slug);
  if (!post) notFound();
  const { content, headings, minutes } = prepareArticle(post.body as RichNode | null);
  const [start, rest] = splitArticle(content);
  const [products, latest] = await Promise.all([
    getCards(
      post.products.map(({ productId }) => productId),
      null,
    ),
    getBlogPosts(4),
  ]);
  const more = latest.filter((item) => item.slug !== post.slug).slice(0, 3);
  const url = new URL(`/blog/${post.slug}`, site.url).toString();

  return (
    <div className="container-page grid gap-section page-top pb-section">
      <JsonLd
        data={articleLd({
          title: post.title,
          description: post.excerpt ?? undefined,
          path: `/blog/${post.slug}`,
          image: post.coverUrl ?? shareCard('tip', post.slug, '', post.updatedAt.getTime()).url,
          published: post.publishedAt!,
          modified: post.updatedAt,
        })}
      />
      <article className="grid gap-10">
        <header className="grid max-w-4xl gap-5">
          <Breadcrumbs
            items={trail(
              post.title,
              ['Car care tips', '/blog'],
              [optionLabel(BLOG_CATEGORIES, post.category), `/blog/category/${post.category}`],
            )}
          />
          <h1 className="text-chrome type-h1">{post.title}</h1>
          {post.excerpt && <p className="max-w-3xl text-muted type-body-lg">{post.excerpt}</p>}
          {/* The category has its own line on phones, so a late font never re-wraps the row. */}
          <p className="flex flex-wrap gap-x-4 gap-y-1 type-mono-label text-muted">
            <Link
              href={`/blog/category/${post.category}`}
              prefetch={false}
              className="text-accent-ink hover:underline max-sm:basis-full"
            >
              {optionLabel(BLOG_CATEGORIES, post.category)}
            </Link>
            <span>{formatDate(post.publishedAt!)}</span>
            <span>{minutes} min read</span>
          </p>
        </header>
        {post.coverUrl && (
          <div className="relative aspect-[16/9] overflow-hidden rounded-card bg-raised lg:aspect-[21/9]">
            <Image
              src={post.coverUrl}
              alt=""
              fill
              {...BLUR}
              priority
              fetchPriority="high"
              sizes="(min-width: 1280px) 76rem, 92vw"
              className="object-cover"
            />
          </div>
        )}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <div className="lg:order-last">
            <div className="lg:sticky lg:top-28">
              <Contents headings={headings} />
            </div>
          </div>
          <div className="grid max-w-3xl min-w-0 content-start gap-10">
            <RichText doc={{ type: 'doc', content: start }} className={PROSE} />
            {products.length > 0 && (
              <aside
                aria-label="Products for this job"
                className="grid gap-4 rounded-card border border-line bg-surface p-4 sm:p-6"
              >
                <p className="type-h4">For this job</p>
                <ul className="-mx-4 flex snap-x [scrollbar-width:thin] gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0">
                  {products.map((card) => (
                    <li
                      key={card.id}
                      className="grid w-[70vw] max-w-72 shrink-0 snap-start sm:w-auto sm:max-w-none"
                    >
                      <ProductCard card={card} />
                    </li>
                  ))}
                </ul>
              </aside>
            )}
            {rest.length > 0 && <RichText doc={{ type: 'doc', content: rest }} className={PROSE} />}
            <footer className="grid gap-6 border-t border-line pt-8">
              <div className="grid gap-3">
                <p className="type-mono-label text-muted">Share this</p>
                <ShareButtons title={post.title} url={url} />
              </div>
              <div className="grid gap-4 rounded-card border border-line bg-surface p-6">
                <p className="type-h4">Need the part, or the job done?</p>
                <div>
                  <WhatsAppButton
                    href={whatsappLink(`Hi Shamim Autos, I read "${post.title}" and have a question.`)}
                  >
                    Ask on WhatsApp
                  </WhatsAppButton>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section aria-labelledby="more-tips" className="grid gap-6">
          <h2 id="more-tips" className="type-h2">
            More tips
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((item) => (
              <li key={item.slug}>
                <PostCard post={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
