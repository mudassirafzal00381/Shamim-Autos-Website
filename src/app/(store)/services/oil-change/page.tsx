import { CalendarCheck, Check, Clock, Droplets } from 'lucide-react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/content/JsonLd';
import { serviceLd } from '@/lib/structured-data';
import { ServiceFaqs } from '@/components/services/ServiceFaqs';
import { BookingForm } from '@/components/services/BookingForm';
import { OilFinder } from '@/components/services/OilFinder';
import { PickButton } from '@/components/services/PickButton';
import { Block, FormPanel, ServiceHero } from '@/components/services/ServiceParts';
import { WhatsAppButton } from '@/components/ui/button';
import { whatsappLink } from '@/config/site';
import { formatPaisa } from '@/lib/money';
import { cn } from '@/lib/utils';
import { getService } from '@/server/services';

export const metadata: Metadata = pageMetadata({
  title: 'Oil change',
  description:
    'Engine oil and filter changed while you wait, with the right grade for your car. Find your oil, compare packages and book a time online.',
  path: '/services/oil-change',
});

// The same page for everyone; the forms fill in a known customer's details in the browser.
export const revalidate = 3600;

export default async function OilChangePage() {
  const service = await getService('oil-change');
  if (!service) notFound();
  const brands = [...new Set(service.packages.flatMap((item) => item.oilBrands))];

  return (
    <>
      <JsonLd data={serviceLd(service)} />
      <ServiceHero
        eyebrow={`About ${service.durationMinutes} minutes · while you wait`}
        title={service.name}
        description={service.summary}
        imageUrl={service.imageUrl}
        fromPricePaisa={service.fromPricePaisa}
        actions={
          <>
            <PickButton pick={{}} size="lg">
              <CalendarCheck aria-hidden />
              Book a time
            </PickButton>
            <WhatsAppButton size="lg" href={whatsappLink('Hi Shamim Autos, I want to book an oil change.')}>
              Ask on WhatsApp
            </WhatsAppButton>
          </>
        }
      />

      <div className="container-page grid gap-section py-section">
        {service.packages.length > 0 && (
          <Block id="packages" title="Packages" description="Oil, labour and a check-up. One price.">
            <ul className="grid gap-4 md:grid-cols-3 md:items-stretch">
              {service.packages.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    'relative flex flex-col gap-6 rounded-card border bg-surface p-6 sm:p-8',
                    item.isPopular ? 'border-neon shadow-glow-md md:-my-3 md:py-11' : 'border-line',
                  )}
                >
                  {item.isPopular && (
                    <span className="absolute -top-3.5 left-6 rounded-pill bg-neon px-3 py-1 type-mono-label text-void">
                      Most popular
                    </span>
                  )}
                  <div className="grid gap-2">
                    <h3 className="type-h3">{item.name}</h3>
                    {item.description && <p className="text-muted type-body">{item.description}</p>}
                  </div>
                  <p className="font-display text-4xl font-extrabold tabular-nums">
                    {item.pricePaisa === null ? 'Ask us' : formatPaisa(item.pricePaisa)}
                  </p>
                  {item.oilBrands.length > 0 && (
                    <p className="grid gap-1">
                      <span className="type-mono-label text-muted">Oil brands</span>
                      <span className="type-body">{item.oilBrands.join(' · ')}</span>
                    </p>
                  )}
                  <ul className="grid gap-2.5" aria-label={`${item.name} includes`}>
                    {item.includes.map((line) => (
                      <li key={line} className="flex items-start gap-3 type-body">
                        <Check className="mt-1 size-4 shrink-0 text-accent-ink" strokeWidth={3} aria-hidden />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <PickButton
                    pick={{ packageId: item.id }}
                    variant={item.isPopular ? 'primary' : 'secondary'}
                    className="mt-auto w-full"
                    aria-label={`Book ${item.name} package`}
                  >
                    Book {item.name}
                  </PickButton>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block
          id="oil-finder"
          title="Which oil does my car take?"
          description="The grade, the litres and the filter. Buy them, or let us fit them."
        >
          <OilFinder />
        </Block>

        <Block id="book" title="Book your oil change">
          <FormPanel
            aside={
              <>
                <div className="grid gap-4 rounded-card border border-line bg-surface p-6">
                  {[
                    {
                      icon: Clock,
                      text: `Takes about ${service.durationMinutes} minutes. Wait, or leave the car.`,
                    },
                    { icon: Droplets, text: 'We drain the old oil fully and dispose of it safely.' },
                    {
                      icon: Check,
                      text: 'Pay when the work is done: cash, JazzCash, EasyPaisa or bank transfer.',
                    },
                  ].map(({ icon: Icon, text }) => (
                    <p key={text} className="flex items-start gap-3 type-body">
                      <Icon className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden />
                      {text}
                    </p>
                  ))}
                </div>
                <WhatsAppButton
                  href={whatsappLink('Hi Shamim Autos, I have a question about an oil change.')}
                >
                  Ask on WhatsApp
                </WhatsAppButton>
              </>
            }
          >
            <BookingForm
              service="oil-change"
              packages={service.packages.map(({ id, name, description, includes, pricePaisa }) => ({
                id,
                name,
                description,
                includes,
                pricePaisa,
              }))}
              oilBrands={brands}
              addons={service.addons.map(({ id, name, pricePaisa }) => ({ id, name, pricePaisa }))}
              offerings={[]}
            />
          </FormPanel>
        </Block>
        <ServiceFaqs slug="oil-change" />
      </div>
    </>
  );
}
