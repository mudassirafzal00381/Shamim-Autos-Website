import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { CompareView } from '@/components/lists/CompareView';
import { Breadcrumbs, trail } from '@/components/ui/breadcrumbs';

export const metadata: Metadata = pageMetadata({
  title: 'Compare products',
  description: 'Up to four Shamim Autos products side by side.',
  path: '/compare',
  index: false,
});

export default function ComparePage() {
  return (
    <div className="container-page grid gap-8 py-8 sm:py-12">
      <header className="grid gap-2">
        <Breadcrumbs items={trail('Compare', ['Shop', '/shop'])} />
        <h1 className="type-h1">Compare products</h1>
        <p className="text-muted type-body">Up to four products, side by side.</p>
      </header>
      <CompareView />
    </div>
  );
}
