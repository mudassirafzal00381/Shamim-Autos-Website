import type { Metadata } from 'next';
import { BlogForm } from '@/components/admin/content/PageEditors';
import { PageHeader, Panel } from '@/components/admin/ui';
import { productOptions } from '@/server/admin/money';
import { requireAdmin } from '@/server/admin/session';

export const metadata: Metadata = { title: 'New post' };

export default async function NewPostPage() {
  await requireAdmin('content', '/admin/content/blog/new');
  return (
    <>
      <PageHeader back={{ href: '/admin/content/blog', label: 'Blog' }} title="New post" />
      <Panel>
        <BlogForm
          postId={null}
          products={await productOptions()}
          initial={{
            title: '',
            slug: '',
            excerpt: '',
            category: 'car-care',
            productIds: [],
            body: null,
            coverUrl: '',
            seoTitle: '',
            seoDescription: '',
            status: 'DRAFT',
            publishedAt: '',
          }}
        />
      </Panel>
    </>
  );
}
