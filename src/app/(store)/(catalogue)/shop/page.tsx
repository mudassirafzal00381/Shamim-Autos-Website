import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { CategoryHero } from '@/components/shop/CategoryHero';
import { DepartmentTabs } from '@/components/shop/DepartmentTabs';
import { ShopView } from '@/components/shop/ShopView';
import { parseFilters, plainPage, type SearchParams } from '@/lib/shop-filters';
import { vehicleLabel, vehicleParams } from '@/lib/vehicle';
import { getSavedVehicle } from '@/server/vehicle';

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = plainPage(parseFilters(await searchParams));
  return pageMetadata({
    title: `Shop car parts and decoration${page > 1 ? `, page ${page}` : ''}`,
    description:
      'Spare parts, oils, lighting, interior and exterior styling for cars in Pakistan. Choose your car to see what fits. Delivery across Pakistan.',
    path: page > 1 ? `/shop?page=${page}` : '/shop',
  });
}

export default async function ShopPage({ searchParams }: Props) {
  const [params, savedVehicle] = await Promise.all([searchParams, getSavedVehicle()]);
  const filters = parseFilters(params);
  const carQuery = filters.vehicle ? new URLSearchParams(vehicleParams(filters.vehicle)).toString() : '';
  const vehicle = filters.vehicle ?? savedVehicle;

  return (
    <div className="container-page grid gap-4 py-4 sm:gap-8 sm:py-12">
      <CategoryHero
        title={vehicle ? `For your ${vehicleLabel(vehicle)}` : 'Shop everything'}
        description={`Parts to keep it running. Styling to make it yours.${vehicle ? '' : ' Choose your car and see only what fits.'}`}
        compact={Boolean(vehicle)}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Shop' }]}
        iconSlug="exterior-styling"
      />
      <DepartmentTabs active="all" query={carQuery} />
      <ShopView
        filters={filters}
        basePath="/shop"
        categoryPath={null}
        categoryName={null}
        savedVehicle={savedVehicle}
      />
    </div>
  );
}
