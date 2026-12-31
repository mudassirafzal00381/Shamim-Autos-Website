import type { Metadata } from 'next';
import { GalleryList } from '@/components/admin/content/PagesAndGallery';
import { PageHeader, Panel } from '@/components/admin/ui';
import { Pagination } from '@/components/ui/pagination';
import { listGalleryAdmin } from '@/server/admin/content';
import { hrefWith } from '@/server/admin/lists';
import { requireAdmin } from '@/server/admin/session';

export const metadata: Metadata = { title: 'Gallery' };

export default async function GalleryAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin('content', '/admin/content/gallery');
  const params = await searchParams;
  const { rows: items, page, pages } = await listGalleryAdmin(params);
  return (
    <>
      <PageHeader
        back={{ href: '/admin/content', label: 'Content' }}
        title="Gallery"
        text="Pictures and short videos of the shop, its parts and its tools. Parts and tools also show on the About page."
      />
      <Panel className="max-w-4xl">
        <GalleryList items={items} />
        <Pagination
          page={page}
          total={pages}
          hrefFor={(to) => hrefWith('/admin/content/gallery', params, { page: String(to) })}
        />
      </Panel>
    </>
  );
}
