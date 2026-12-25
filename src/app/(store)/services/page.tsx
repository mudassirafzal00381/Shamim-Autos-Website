import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { ServiceCard } from '@/components/services/ServiceParts';
import { SectionHeading } from '@/components/ui/section-heading';
import { getServices } from '@/server/services';
import { trail } from '@/components/ui/breadcrumbs';

// Built once and refreshed every ten minutes, so new prices show without a deploy.
export const revalidate = 600;

export const metadata: Metadata = pageMetadata({
  title: 'Workshop services',
  description:
    'Oil change while you wait, lathe and turning work, and decoration fitting: lights, seat covers, wraps, body kits and Android panels.',
  path: '/services',
});

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <div className="container-page grid gap-10 page-top pb-section sm:gap-12">
      <SectionHeading
        as="h1"
        crumbs={trail('Services')}
        title="Services"
        description="Book an oil change or a fitting online. For lathe work, send a photo and get a price."
      />
      <div className="grid gap-4 lg:gap-6">
        {services.map((service, index) => (
          <ServiceCard key={service.slug} service={service} priority={index === 0} />
        ))}
      </div>
    </div>
  );
}
