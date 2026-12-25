import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { FaqBrowser } from '@/components/content/FaqBrowser';
import { faqJsonLd } from '@/components/content/FaqItems';
import { JsonLd } from '@/components/content/JsonLd';
import { PlannedNotice } from '@/components/content/PlannedNotice';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import { whatsappLink } from '@/config/site';
import { FAQ_TOPICS } from '@/lib/content';
import { getFaqs, getPagesContent } from '@/server/content';
import { trail } from '@/components/ui/breadcrumbs';

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: 'Questions & answers',
  description:
    'Orders, delivery, payment, returns, fitment and workshop services: answers to what customers ask Shamim Autos most.',
  path: '/faq',
});

export default async function FaqPage() {
  const [faqs, { faq }] = await Promise.all([getFaqs(), getPagesContent()]);
  if (!faqs.length) return <PlannedNotice title={faq.title} />;
  const groups = FAQ_TOPICS.map((topic) => ({
    ...topic,
    items: faqs.filter((item) => item.topic === topic.key),
  })).filter((group) => group.items.length);

  return (
    <div className="container-page grid gap-10 page-top pb-section">
      <JsonLd data={faqJsonLd(faqs)} />
      <SectionHeading
        as="h1"
        crumbs={trail('Questions & answers')}
        title={faq.title}
        description={faq.text}
      />
      <FaqBrowser groups={groups} />
      <section className="grid max-w-3xl gap-4 rounded-card border border-line bg-surface p-6 sm:p-8">
        <h2 className="type-h3">Still not sure?</h2>
        <p className="text-muted type-body">
          Send a photo of the part, or tell us the car. We take it from there.
        </p>
        <div className="flex flex-wrap gap-3">
          <WhatsAppButton href={whatsappLink('Hi Shamim Autos, I have a question.')}>
            Ask on WhatsApp
          </WhatsAppButton>
          <Button asChild variant="secondary">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
