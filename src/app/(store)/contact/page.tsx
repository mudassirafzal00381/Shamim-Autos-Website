import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import type { ReactNode } from 'react';
import { BrandIcon } from '@/components/brand/BrandIcon';
import { ContactForm } from '@/components/content/ContactForm';
import { ShopJsonLd } from '@/components/content/ShopJsonLd';
import { MapEmbed } from '@/components/content/MapEmbed';
import { OpenBadge } from '@/components/content/OpenBadge';
import { Reveal } from '@/components/motion/Reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import { site, whatsappLink } from '@/config/site';
import { getPagesContent } from '@/server/content';
import { getClosedDays, getStoreInfo } from '@/server/store-info';
import { trail } from '@/components/ui/breadcrumbs';

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  description: `Call or WhatsApp ${site.name} on ${site.phone.display}, send a message, or find the shop.`,
  path: '/contact',
});

const ASK_LOCATION = 'Hi Shamim Autos, please send me your shop location and opening hours.';

function Channel({
  icon,
  label,
  value,
  href,
  external = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className="group flex items-center gap-4 py-4 transition-colors duration-fast hover:text-accent-ink"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-pill border border-line-strong text-accent-ink [&_svg]:size-5">
        {icon}
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className="type-mono-label text-muted">{label}</span>
        <span className="break-words type-h4">{value}</span>
      </span>
      <ArrowUpRight
        aria-hidden
        className="ml-auto size-5 shrink-0 text-muted transition-transform duration-base ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </a>
  );
}

export default async function ContactPage() {
  const [store, { contact }, closedDays] = await Promise.all([
    getStoreInfo(),
    getPagesContent(),
    getClosedDays(),
  ]);

  return (
    <div className="container-page grid gap-section page-top pb-section">
      <ShopJsonLd />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-20">
        <div className="grid content-start gap-8">
          <SectionHeading
            as="h1"
            crumbs={trail('Contact')}
            title={contact.title}
            description={contact.text}
          />
          <OpenBadge week={store.weekHours} closedDays={closedDays} />
          <address className="grid divide-y divide-line border-y border-line not-italic">
            <Channel
              icon={<BrandIcon name="whatsapp" />}
              label="WhatsApp"
              value={site.phone.display}
              href={whatsappLink()}
              external
            />
            <Channel
              icon={<Phone aria-hidden />}
              label="Call"
              value={site.phone.display}
              href={site.phone.href}
            />
            {store.phones.map((phone) => (
              <Channel
                key={phone.href}
                icon={<Phone aria-hidden />}
                label="Call"
                value={phone.display}
                href={phone.href}
              />
            ))}
            {store.email && (
              <Channel
                icon={<Mail aria-hidden />}
                label="Email"
                value={store.email}
                href={`mailto:${store.email}`}
              />
            )}
            {!store.address && (
              <Channel
                icon={<MapPin aria-hidden />}
                label="Visit"
                value="Ask for our location"
                href={whatsappLink(ASK_LOCATION)}
                external
              />
            )}
            {store.openingHours.length > 0 && (
              <div className="flex gap-4 py-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-pill border border-line-strong text-accent-ink">
                  <Clock aria-hidden className="size-5" />
                </span>
                <div className="grid gap-1">
                  <h2 className="type-mono-label text-muted">Opening hours</h2>
                  {store.openingHours.map((line) => (
                    <p key={line} className="type-body">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </address>
        </div>
        <section
          aria-label="Send a message"
          className="content-start self-start rounded-card border border-line bg-surface p-5 sm:p-8"
        >
          <ContactForm />
        </section>
      </div>
      {store.address && store.mapPlace && (
        <Reveal as="section" className="grid gap-6">
          <SectionHeading title="Find the shop" />
          <MapEmbed place={store.mapPlace} address={store.address} mapUrl={store.mapUrl} />
        </Reveal>
      )}
    </div>
  );
}
