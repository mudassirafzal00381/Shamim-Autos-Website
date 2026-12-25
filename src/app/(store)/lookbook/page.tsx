import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { MediaWall } from '@/components/content/MediaWall';
import { PlannedNotice } from '@/components/content/PlannedNotice';
import { WhatsAppButton } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import { whatsappLink } from '@/config/site';
import { LOOK_CATEGORIES } from '@/lib/content';
import { getLookbook, getPagesContent } from '@/server/content';
import { trail } from '@/components/ui/breadcrumbs';

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: 'Lookbook',
  description:
    'Cars styled at Shamim Autos: lighting, interiors, wheels and wraps, with the parts used on each one.',
  path: '/lookbook',
});

export default async function LookbookPage() {
  const [looks, { lookbook }] = await Promise.all([getLookbook(), getPagesContent()]);
  if (!looks.length)
    return (
      <PlannedNotice
        title={lookbook.title}
        description="The first cars are being photographed. Ask on WhatsApp for pictures of recent work."
      />
    );
  return (
    <div className="container-page grid gap-10 page-top pb-section">
      <SectionHeading as="h1" crumbs={trail('Lookbook')} title={lookbook.title} description={lookbook.text} />
      <MediaWall
        label="Lookbook"
        priority
        filters={[...LOOK_CATEGORIES]}
        items={looks.map((look) => ({
          id: look.slug,
          url: look.coverUrl,
          alt: look.vehicle ? `${look.title}, ${look.vehicle}` : look.title,
          title: look.title,
          meta: look.vehicle,
          category: look.category,
          href: `/lookbook/${look.slug}`,
          products: look._count.products,
        }))}
      />
      <div>
        <WhatsAppButton
          size="lg"
          href={whatsappLink('Hi Shamim Autos, I saw your lookbook and want to style my car.')}
        >
          Style my car
        </WhatsAppButton>
      </div>
    </div>
  );
}
