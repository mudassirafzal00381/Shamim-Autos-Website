import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { MediaWall } from '@/components/content/MediaWall';
import { PlannedNotice } from '@/components/content/PlannedNotice';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import { GALLERY_AREAS } from '@/lib/content';
import { getGallery, getPagesContent } from '@/server/content';
import { trail } from '@/components/ui/breadcrumbs';

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: 'Gallery',
  description: 'Pictures and short videos from the Shamim Autos shop, its parts and its tools.',
  path: '/gallery',
});

export default async function GalleryPage() {
  const [items, { gallery }] = await Promise.all([getGallery(), getPagesContent()]);
  if (!items.length)
    return (
      <PlannedNotice
        title={gallery.title}
        description="Photos are on their way. Want to see something now? Ask on WhatsApp."
      />
    );
  return (
    <div className="container-page grid gap-10 page-top pb-section">
      <SectionHeading as="h1" crumbs={trail('Gallery')} title={gallery.title} description={gallery.text} />
      <MediaWall
        label="Gallery"
        priority
        filters={[...GALLERY_AREAS]}
        items={items.map((item) => ({
          id: item.id,
          url: item.imageUrl,
          alt: item.caption,
          category: item.area,
          videoUrl: item.videoUrl,
        }))}
      />
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/lookbook">See finished cars</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/contact">Visit us</Link>
        </Button>
      </div>
    </div>
  );
}
