import { ArrowRight, CalendarCheck, Camera } from 'lucide-react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Image from '@/components/ui/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/content/JsonLd';
import { serviceLd } from '@/lib/structured-data';
import { ServiceFaqs } from '@/components/services/ServiceFaqs';
import { BookingForm } from '@/components/services/BookingForm';
import { PickButton } from '@/components/services/PickButton';
import { QuoteForm } from '@/components/services/QuoteForm';
import { Block, FormPanel, OfferingGrid, ServiceHero } from '@/components/services/ServiceParts';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { whatsappLink } from '@/config/site';
import { getLookbookTeaser, getService } from '@/server/services';

export const metadata: Metadata = pageMetadata({
  title: 'Decoration and installation',
  description:
    'LED and ambient lights, seat covers, wraps and vinyl, body kits, Android panels and cameras fitted at our workshop. Book a time or get a custom quote.',
  path: '/services/decoration',
});

// The same page for everyone; the forms fill in a known customer's details in the browser.
export const revalidate = 3600;

export default async function DecorationPage() {
  const [service, lookbook] = await Promise.all([getService('decoration'), getLookbookTeaser()]);
  if (!service) notFound();

  return (
    <>
      <JsonLd data={serviceLd(service)} />
      <ServiceHero
        title={service.name}
        description={service.summary}
        imageUrl={service.imageUrl}
        fromPricePaisa={service.fromPricePaisa}
        actions={
          <>
            <PickButton pick={{}} size="lg">
              <CalendarCheck aria-hidden />
              Book installation
            </PickButton>
            <Button asChild variant="secondary" size="lg">
              <Link href="#custom">
                <Camera aria-hidden />
                Get a quote
              </Link>
            </Button>
          </>
        }
      />

      <div className="container-page grid gap-section py-section">
        {service.offerings.length > 0 && (
          <Block id="services" title="What we fit">
            <OfferingGrid
              items={service.offerings}
              action={(item) => (
                <PickButton
                  pick={{ offeringId: item.id }}
                  variant="ghost"
                  size="sm"
                  className="-ml-4 justify-self-start"
                  aria-label={`Book ${item.name}`}
                >
                  Book this
                  <ArrowRight aria-hidden />
                </PickButton>
              )}
            />
          </Block>
        )}

        {lookbook.length > 0 && (
          <Block id="lookbook" title="Fresh from the workshop">
            <ul className="grid gap-4 sm:grid-cols-3">
              {lookbook.map((item, index) => (
                <li
                  key={item.slug}
                  className={
                    index === 0
                      ? 'relative aspect-[4/3] overflow-hidden rounded-card sm:col-span-2 sm:row-span-2 sm:aspect-auto'
                      : 'relative aspect-[4/3] overflow-hidden rounded-card'
                  }
                >
                  <Image
                    src={item.coverUrl}
                    alt={item.vehicle ? `${item.title}, ${item.vehicle}` : item.title}
                    fill
                    sizes={index === 0 ? '(min-width: 640px) 67vw, 100vw' : '(min-width: 640px) 33vw, 100vw'}
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-void/90 to-transparent p-4 pt-12 text-white">
                    <p className="font-display font-bold">{item.title}</p>
                    {item.vehicle && <p className="text-white/70 type-small">{item.vehicle}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <Button asChild variant="secondary" className="justify-self-start">
              <Link href="/lookbook">
                See the lookbook
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </Block>
        )}

        <Block id="book" title="Book an installation">
          <FormPanel
            aside={
              <div className="grid gap-3 rounded-card border border-line bg-surface p-6">
                <h3 className="type-h4">Bought the parts elsewhere?</h3>
                <p className="text-muted type-body">
                  We fit those too. Tell us what you have, and we check it before you come.
                </p>
                <WhatsAppButton href={whatsappLink('Hi Shamim Autos, I want to book a decoration fitting.')}>
                  Ask on WhatsApp
                </WhatsAppButton>
              </div>
            }
          >
            <BookingForm
              service="decoration"
              packages={[]}
              oilBrands={[]}
              addons={service.addons.map(({ id, name, pricePaisa }) => ({ id, name, pricePaisa }))}
              offerings={service.offerings.map(({ id, name }) => ({ id, name }))}
            />
          </FormPanel>
        </Block>

        <Block
          id="custom"
          title="Get a quote"
          description="Full wraps, custom lighting, a complete restyle. Send photos of your car and tell us the idea."
        >
          <FormPanel>
            <QuoteForm
              service="decoration"
              descriptionHint="What you want done, and any colours, brands or ideas you have."
            />
          </FormPanel>
        </Block>
        <ServiceFaqs slug="decoration" />
      </div>
    </>
  );
}
