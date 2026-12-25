import type { MetadataRoute } from 'next';
import { absolute } from '@/lib/structured-data';
import { sitemapEntries } from '@/server/seo';

// Made again at most once an hour, so new products and tips appear without a deploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await sitemapEntries()).map(({ path, updatedAt, images }) => ({
    url: absolute(path),
    lastModified: updatedAt,
    // A sitemap is XML, and the framework does not escape "&" in picture addresses.
    images: images?.map((url) => absolute(url).replace(/&/g, '&amp;')),
  }));
}
