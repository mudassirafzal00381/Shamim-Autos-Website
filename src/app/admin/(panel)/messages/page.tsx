import { Mail, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { MessageActions } from '@/components/admin/content/MessageActions';
import { ListSearch } from '@/components/admin/ListSearch';
import { Empty, FilterLinks, PageHeader, Panel, Tag } from '@/components/admin/ui';
import { BrandIcon } from '@/components/brand/BrandIcon';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { formatDateTime } from '@/lib/admin-format';
import { formatMobile, internationalMobile } from '@/lib/phone';
import { contactTopicLabel } from '@/config/contact-topics';
import { hrefWith } from '@/server/admin/lists';
import { listMessages } from '@/server/admin/messages';
import { requireAdmin } from '@/server/admin/session';

export const metadata: Metadata = { title: 'Messages' };

export default async function MessagesPage({ searchParams }: PageProps<'/admin/messages'>) {
  await requireAdmin('messages', '/admin/messages');
  const params = await searchParams;
  const { rows, waiting, show, page, pages } = await listMessages(params);
  const base = '/admin/messages';
  const q = typeof params.q === 'string' ? params.q : undefined;
  return (
    <>
      <PageHeader title="Messages" text="Sent from the contact page. Answer, then mark them as answered." />
      <Panel>
        <ListSearch
          action={base}
          label="Search messages"
          placeholder="Name, mobile or words"
          value={q}
          keep={{ show: show === 'new' ? undefined : show }}
        />
        <FilterLinks
          label="Show"
          items={[
            {
              href: hrefWith(base, params, { show: undefined }),
              label: 'Waiting',
              active: show === 'new',
              count: waiting,
            },
            { href: hrefWith(base, params, { show: 'done' }), label: 'Answered', active: show === 'done' },
            { href: hrefWith(base, params, { show: 'all' }), label: 'All', active: show === 'all' },
          ]}
        />
        {rows.length ? (
          <ul className="grid gap-3">
            {rows.map((item) => (
              <li
                key={item.id}
                id={item.id}
                className="grid scroll-mt-24 gap-3 rounded-card border border-line p-4 target:border-neon"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex flex-wrap items-center gap-2 type-h4">
                    {item.name}
                    <Tag>{contactTopicLabel(item.topic)}</Tag>
                    {item.status === 'DONE' && <Tag tone="good">Answered</Tag>}
                  </h2>
                  <span className="type-mono-label text-muted">{formatDateTime(item.createdAt)}</span>
                </div>
                <p className="max-w-3xl break-words whitespace-pre-line type-body">{item.message}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild size="sm" variant="whatsapp">
                    <a
                      href={`https://wa.me/${internationalMobile(item.phone)}?text=${encodeURIComponent(
                        `Assalam o Alaikum ${item.name}, this is Shamim Autos. Thank you for your message.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <BrandIcon name="whatsapp" /> WhatsApp
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <a href={`tel:+${internationalMobile(item.phone)}`}>
                      <Phone aria-hidden /> {formatMobile(item.phone)}
                    </a>
                  </Button>
                  {item.email && (
                    <Button asChild size="sm" variant="secondary">
                      <a href={`mailto:${item.email}`}>
                        <Mail aria-hidden /> Email
                      </a>
                    </Button>
                  )}
                  <MessageActions id={item.id} name={item.name} done={item.status === 'DONE'} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty
            title={show === 'new' ? 'Nothing waiting' : 'No messages here'}
            text="New messages from the contact page show here and on the bell."
          />
        )}
        {pages > 1 && (
          <Pagination
            page={page}
            total={pages}
            hrefFor={(to) => hrefWith(base, params, { page: String(to) })}
          />
        )}
      </Panel>
    </>
  );
}
