import type { Metadata } from 'next';
import { PagesEditor } from '@/components/admin/content/PagesAndGallery';
import { PageHeader, Panel } from '@/components/admin/ui';
import { requireAdmin } from '@/server/admin/session';
import { getPagesContent } from '@/server/content';

export const metadata: Metadata = { title: 'Page headings' };

export default async function PageHeadingsPage() {
  await requireAdmin('content', '/admin/content/pages');
  return (
    <>
      <PageHeader
        back={{ href: '/admin/content', label: 'Content' }}
        title="Page headings"
        text="The first words on the lookbook, gallery, contact, questions and tips pages, and on “page not found”."
      />
      <Panel className="max-w-3xl">
        <PagesEditor initial={await getPagesContent()} />
      </Panel>
    </>
  );
}
