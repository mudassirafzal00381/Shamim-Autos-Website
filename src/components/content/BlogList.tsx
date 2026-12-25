import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { trail } from '@/components/ui/breadcrumbs';
import { SectionHeading } from '@/components/ui/section-heading';
import { cn } from '@/lib/utils';
import { getBlogCategories, getBlogPosts, getPagesContent } from '@/server/content';
import { PlannedNotice } from './PlannedNotice';
import { PostCard } from './PostCard';

/** The tips list, whole or for one category. Categories are pages of their own, so they work without scripts. */
export async function BlogList({ category }: { category?: { key: string; label: string } }) {
  const [posts, categories, { blog }] = await Promise.all([
    getBlogPosts(60, category?.key),
    getBlogCategories(),
    getPagesContent(),
  ]);
  if (!posts.length) return <PlannedNotice title={category?.label ?? blog.title} />;
  const tabs = [
    { href: '/blog', label: 'All', active: !category },
    ...categories.map((item) => ({
      href: `/blog/category/${item.key}`,
      label: item.label,
      active: item.key === category?.key,
    })),
  ];
  return (
    <div className="container-page grid gap-10 page-top pb-section">
      <SectionHeading
        as="h1"
        crumbs={category ? trail(category.label, [blog.title, '/blog']) : trail(blog.title)}
        title={category?.label ?? blog.title}
        description={category ? undefined : blog.text}
      />
      {categories.length > 1 && (
        <nav
          aria-label="Categories"
          className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={false}
              aria-current={tab.active ? 'page' : undefined}
              className={cn(
                'inline-flex h-11 shrink-0 items-center rounded-pill border px-5 font-medium transition-colors duration-fast type-small',
                tab.active
                  ? 'border-fg bg-fg text-bg'
                  : 'border-line-strong text-muted hover:border-fg hover:text-fg',
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      )}
      <ul className="grid gap-6 sm:grid-cols-2">
        {posts.map((post, index) => (
          <Reveal
            as="li"
            key={post.slug}
            index={index % 2}
            data-shown={index < 3 ? '' : undefined}
            // The newest leads. When that leaves an odd one at the end, it takes a full row as well.
            className={cn(
              (index === 0 || (index === posts.length - 1 && index % 2 === 1)) && 'sm:col-span-2',
            )}
          >
            <PostCard
              post={post}
              priority={index === 0}
              wide={index === 0 || (index === posts.length - 1 && index % 2 === 1)}
            />
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
