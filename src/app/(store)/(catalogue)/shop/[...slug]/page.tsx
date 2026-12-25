import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CategoryHero } from '@/components/shop/CategoryHero';
import { CategorySeo } from '@/components/shop/CategorySeo';
import { RelatedLinks } from '@/components/shop/RelatedLinks';
import { DepartmentTabs } from '@/components/shop/DepartmentTabs';
import { ShopView } from '@/components/shop/ShopView';
import { fallbackDescription } from '@/config/category-content';
import { clip, pageMetadata, shareCard } from '@/lib/seo';
import { parseFilters, plainPage, type SearchParams } from '@/lib/shop-filters';
import { vehicleParams } from '@/lib/vehicle';
import { getCategory } from '@/server/catalogue';
import { getSavedVehicle } from '@/server/vehicle';

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<SearchParams> };

const pathOf = async (params: Props['params']) =>
  (await params).slug.map((part) => decodeURIComponent(part).toLowerCase()).join('/');

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const path = await pathOf(params);
  const category = await getCategory(path);
  if (!category) return { title: 'Page not found', robots: { index: false } };
  const page = plainPage(parseFilters(await searchParams));
  const title =
    category.seoTitle ?? (category.parent ? `${category.name} | ${category.parent.name}` : category.name);
  return pageMetadata({
    title: page > 1 ? `${title}, page ${page}` : title,
    description: category.seoDescription ?? clip(category.description ?? fallbackDescription(category.name)),
    path: `/shop/${category.path}${page > 1 ? `?page=${page}` : ''}`,
    image: shareCard('category', category.path, category.name, category.updatedAt.getTime()),
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const path = await pathOf(params);
  const [category, query, savedVehicle] = await Promise.all([
    getCategory(path),
    searchParams,
    getSavedVehicle(),
  ]);
  if (!category) notFound();

  const filters = parseFilters(query);
  const department = category.ancestors[0]?.path ?? category.path;
  const carQuery = filters.vehicle ? new URLSearchParams(vehicleParams(filters.vehicle)).toString() : '';
  // The top category below the department picks the artwork: spare-parts/brake-system/... uses brake-system.
  const iconSlug = category.path.split('/')[1] ?? category.path;

  return (
    <div className="container-page grid gap-4 py-4 sm:gap-8 sm:py-12">
      <CategoryHero
        title={category.name}
        description={category.description ?? fallbackDescription(category.name)}
        compact={Boolean(filters.vehicle ?? savedVehicle)}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          ...category.ancestors.map((ancestor) => ({ label: ancestor.name, href: `/shop/${ancestor.path}` })),
          { label: category.name },
        ]}
        iconSlug={iconSlug}
        // Rims show the live 3D wheel until the shop uploads its own photo.
        imageUrl={
          category.bannerUrl ??
          (iconSlug === 'wheels-and-rims' && category.imageUrl?.startsWith('/placeholders/')
            ? null
            : category.imageUrl)
        }
        chips={category.children.map((child) => ({
          name: child.name,
          href: `/shop/${child.path}${carQuery ? `?${carQuery}` : ''}`,
        }))}
      />
      <DepartmentTabs active={department === 'decoration' ? 'decoration' : 'spare-parts'} query={carQuery} />
      <ShopView
        filters={filters}
        basePath={`/shop/${category.path}`}
        categoryPath={category.path}
        categoryName={category.name}
        savedVehicle={savedVehicle}
      />
      <Suspense>
        <RelatedLinks category={category} />
      </Suspense>
      <CategorySeo title={`About ${category.name.toLowerCase()}`} text={category.seoText} />
    </div>
  );
}
