import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { BlogList } from '@/components/content/BlogList';

// Saving a post refreshes this page; the ten minutes let scheduled posts appear on time.
export const revalidate = 600;

export const metadata: Metadata = pageMetadata({
  title: 'Car care tips',
  description: 'Car care tips, parts advice and styling ideas from the Shamim Autos workshop.',
  path: '/blog',
});

export default function BlogPage() {
  return <BlogList />;
}
