import Image from '@/components/ui/image';
import { CarLine } from '@/components/brand/CarLine';
import { BLUR } from '@/lib/blur';
import Link from 'next/link';
import { formatDate } from '@/lib/admin-format';
import { BLOG_CATEGORIES, optionLabel } from '@/lib/content';
import { cn } from '@/lib/utils';

type Post = {
  slug: string;
  title: string;
  excerpt: string | null;
  coverUrl: string | null;
  publishedAt: Date | null;
  category: string;
  minutes: number;
};

export function PostCard({ post, priority, wide }: { post: Post; priority?: boolean; wide?: boolean }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      prefetch={false}
      className={cn(
        'group card-motion grid h-full content-start overflow-hidden rounded-card border border-line bg-surface',
        wide && 'md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center',
      )}
    >
      <span className="relative aspect-[16/9] overflow-hidden bg-raised texture-carbon">
        {post.coverUrl ? (
          <Image
            src={post.coverUrl}
            alt=""
            fill
            {...BLUR}
            priority={priority}
            sizes={wide ? '(min-width: 768px) 55vw, 92vw' : '(min-width: 640px) 46vw, 92vw'}
            className="object-cover transition-transform duration-slower ease-out-expo group-hover:scale-105"
          />
        ) : (
          <CarLine
            stroke="currentColor"
            className="absolute inset-x-[12%] inset-y-0 m-auto w-[76%] text-fg opacity-35 transition-transform duration-slower ease-out-expo group-hover:translate-x-2"
          />
        )}
      </span>
      <span className={cn('grid gap-2 p-5', wide && 'md:gap-4 md:p-10')}>
        <span className="flex flex-wrap gap-x-3 type-mono-label text-muted">
          {/* On its own line, so a late font never re-wraps the row and moves the page. */}
          <span className="basis-full text-accent-ink">{optionLabel(BLOG_CATEGORIES, post.category)}</span>
          <span>{formatDate(post.publishedAt!)}</span>
          <span>{post.minutes} min read</span>
        </span>
        <span className={wide ? 'type-h3 md:type-h2' : 'type-h4'}>{post.title}</span>
        {post.excerpt && <span className="line-clamp-3 text-muted type-small">{post.excerpt}</span>}
      </span>
    </Link>
  );
}
