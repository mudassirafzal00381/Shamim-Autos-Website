import type { Metadata } from 'next';
import { site } from '@/config/site';

// One way to describe a page to search engines and social networks, so every page has a title, a description,
// one true address, and a share card.

/** Shown when a page has no picture of its own: src/app/opengraph-image.png. */
const DEFAULT_IMAGE = {
  url: '/opengraph-image.png',
  width: 1200,
  height: 630,
  alt: `${site.name}: car parts and decoration in Pakistan`,
};

type Page = {
  /** Without the shop's name: the layout adds " | Shamim Autos". */
  title: string;
  description: string;
  /** The page's one true address, starting with a slash. */
  path: string;
  image?: { url: string; width?: number; height?: number; alt: string };
  type?: 'website' | 'article';
  /** False keeps the page out of search engines. Its links are still followed. */
  index?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
};

export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
  type = 'website',
  index = true,
  publishedTime,
  modifiedTime,
}: Page): Metadata {
  // Text staff wrote for Google may already end with the shop's name.
  const branded = title.includes(site.shortName);
  return {
    title: branded ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    ...(!index && { robots: { index: false, follow: true } }),
    openGraph: {
      type,
      title,
      description,
      url: path,
      siteName: site.name,
      locale: 'en_PK',
      images: [image],
      ...(type === 'article' && { publishedTime, modifiedTime }),
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/** The share card drawn by /og. `version` changes the address when the card's content changes. */
export const shareCard = (
  kind: 'product' | 'category' | 'tip',
  slug: string,
  alt: string,
  version: string | number,
) => ({ url: `/og/${kind}/${slug}?v=${version}`, width: 1200, height: 630, alt });

/** Cuts at a word, for descriptions built from longer text. Search engines show about 160 characters. */
export function clip(text: string, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).replace(/[\s,;:.–-]+$/, '')}…`;
}

/**
 * What a product picture shows, always with the product's name and the cars it fits:
 * "Front brake pads for Toyota Corolla and Honda Civic, close-up".
 */
export function pictureAlt(alt: string | null | undefined, name: string, cars: string[] = []) {
  const text = alt?.trim() || name;
  const at = text.toLowerCase().indexOf(name.toLowerCase());
  const has = (car: string) => {
    const model = car.split(' ').slice(1).join(' ') || car;
    return `${name} ${text}`.toLowerCase().includes(model.toLowerCase());
  };
  const known = [...new Set(cars)];
  const fits =
    !known.length || known.some(has)
      ? ''
      : ` for ${known.length > 2 ? `${known.slice(0, 2).join(', ')} and other cars` : known.join(' and ')}`;
  if (at < 0) return `${name}${fits}: ${text}`;
  const end = at + name.length;
  return `${text.slice(0, end)}${fits}${text.slice(end)}`;
}
