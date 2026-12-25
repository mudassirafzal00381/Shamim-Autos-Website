import { CalendarDays, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BOOKING_STATUS, formatBookingTime } from '@/lib/booking-text';
import { Pagination } from '@/components/ui/pagination';
import { ACCOUNT_PAGE, pageNumber } from '@/lib/paging';
import { db } from '@/server/db';
import { requireAccount } from '@/server/session';

export const metadata: Metadata = pageMetadata({
  title: 'Your bookings',
  description: 'Workshop bookings made with your account.',
  path: '/account/bookings',
  index: false,
});

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { customerId } = await requireAccount('/account/bookings');
  const page = pageNumber((await searchParams).page);
  const [bookings, total] = await Promise.all([
    db().booking.findMany({
      where: { customerId },
      orderBy: { startsAt: 'desc' },
      take: ACCOUNT_PAGE,
      skip: (page - 1) * ACCOUNT_PAGE,
      select: {
        id: true,
        reference: true,
        startsAt: true,
        status: true,
        vehicle: true,
        service: { select: { name: true } },
      },
    }),
    db().booking.count({ where: { customerId } }),
  ]);
  const pages = Math.ceil(total / ACCOUNT_PAGE);
  return (
    <div className="grid gap-6">
      <h1 className="type-h1">Your bookings</h1>
      {bookings.length ? (
        <ul className="grid gap-3">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <Link
                href={`/bookings/${booking.reference}`}
                className="group flex items-center gap-4 rounded-card border border-line bg-surface p-5 transition-colors hover:border-fg"
              >
                <span className="grid min-w-0 grow gap-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="type-h4">{booking.service.name}</span>
                    <span className="font-mono text-muted type-small">{booking.reference}</span>
                  </span>
                  <span
                    className={
                      booking.status === 'CANCELLED' ? 'text-muted line-through type-body' : 'type-body'
                    }
                  >
                    {formatBookingTime(booking.startsAt)}
                  </span>
                  <span className="text-muted type-small">
                    {BOOKING_STATUS[booking.status]}
                    {booking.vehicle && ` · ${booking.vehicle}`}
                  </span>
                </span>
                <ChevronRight
                  className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-4 rounded-card border border-line bg-surface px-6 py-16 text-center">
          <CalendarDays className="size-8 text-accent-ink" aria-hidden />
          <h2 className="type-h3">No bookings yet</h2>
          <p className="max-w-md text-muted type-body">
            Book an oil change or an installation at our workshop.
          </p>
          <Button asChild>
            <Link href="/services">See our services</Link>
          </Button>
        </div>
      )}
      <Pagination
        page={page}
        total={pages}
        hrefFor={(to) => (to === 1 ? '/account/bookings' : `/account/bookings?page=${to}`)}
      />
    </div>
  );
}
