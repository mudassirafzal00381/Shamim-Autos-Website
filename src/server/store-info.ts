import 'server-only';
import { cache } from 'react';
import type { BrandIconName } from '@/components/brand/BrandIcon';
import { site } from '@/config/site';
import { hourLines } from '@/lib/opening-hours';
import { pakistanDay } from '@/lib/slots';
import { db } from './db';
import { getSetting } from './settings';

const SOCIAL: { key: 'facebook' | 'instagram' | 'tiktok' | 'youtube'; label: string }[] = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'youtube', label: 'YouTube' },
];

/** The shop's details as staff set them in Settings, falling back to src/config/site.ts. */
export const getStoreInfo = cache(async () => {
  const store = await getSetting('store');
  const lines = (text: string) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  return {
    address: store.address || site.address,
    city: store.city || null,
    province: store.province || null,
    postalCode: store.postalCode || null,
    mapUrl: store.mapUrl || null,
    /** What the map searches for. Null until the owner gives an address or a place. */
    mapPlace: store.mapPlace || store.address || site.address,
    weekHours: store.weekHours,
    openingHours: [...hourLines(store.weekHours), ...lines(store.openingHours || site.openingHours || '')],
    email: store.email || site.email,
    phones: lines(store.phones).map((display) => ({
      display,
      href: `tel:${display.replace(/[^\d+]/g, '')}`,
    })),
    social: [
      ...site.social,
      ...SOCIAL.filter(({ key }) => store[key]).map(({ key, label }) => ({
        name: key as BrandIconName,
        label,
        href: store[key],
      })),
    ],
    establishedYear: store.establishedYear || null,
    /** Null until staff enter the rating, so the badge never shows a made-up number. */
    google: store.googleRating
      ? {
          rating: store.googleRating,
          reviews: Number(store.googleReviews) || null,
          url: store.googleUrl || null,
        }
      : null,
    seoTitle: store.seoTitle || `${site.name} | Car parts and styling in Pakistan`,
    seoDescription: store.seoDescription || site.description,
    googleVerification: store.googleVerification || null,
    ga4Id: store.ga4Id || null,
    metaPixelId: store.metaPixelId || null,
    maintenance: store.maintenance,
    maintenanceMessage:
      store.maintenanceMessage ||
      'The website is in the workshop. Back shortly. You can still order on WhatsApp.',
  };
});

/** Days the shop is closed in the next two weeks, as Pakistan dates. Staff set them under Bookings. */
export async function getClosedDays(now = new Date()) {
  const rows = await db().blockedDate.findMany({
    where: { date: { gte: new Date(`${pakistanDay(now)}T00:00:00Z`) } },
    orderBy: { date: 'asc' },
    take: 30,
    select: { date: true },
  });
  return rows.map((row) => row.date.toISOString().slice(0, 10));
}

/** Online orders and bookings stop while the site is in maintenance mode. */
export const MAINTENANCE_REFUSAL = {
  ok: false,
  message: 'The website is being updated, so we cannot take this online right now. Message us on WhatsApp.',
} as const;
