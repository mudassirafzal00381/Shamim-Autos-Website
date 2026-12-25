import { MessageCircle, SearchX } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { ProductCard } from '@/components/product/ProductCard';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/states';
import { whatsappLink } from '@/config/site';
import {
  filterChips,
  filterHref,
  filtersToParams,
  MAX_PAGE,
  noResultsMessage,
  PAGE_SIZE,
  type ShopFilters,
} from '@/lib/shop-filters';
import { cn } from '@/lib/utils';
import { sameVehicle, type Vehicle } from '@/lib/vehicle';
import { type Facets, getCategoryTree, getFacets, listProducts } from '@/server/catalogue';
import { isPageLoad, isPhone } from '@/server/device';
import { VehicleBanner } from '../vehicle/VehicleBanner';
import { FilterPanel } from './FilterPanel';
import { KeepVehicleInUrl } from './KeepVehicleInUrl';
import { ListFrame } from './ListFrame';
import { LoadMore } from './LoadMore';
import { MobileFilters } from './MobileFilters';
import { Toolbar } from './Toolbar';

type ShopViewProps = {
  filters: ShopFilters;
  basePath: string;
  search?: boolean;
  categoryPath: string | null;
  categoryName: string | null;
  savedVehicle: Vehicle | null;
};

/** Filters, toolbar and results, shared by /shop, every category page and /search. */
export async function ShopView({
  filters: urlFilters,
  basePath,
  search = false,
  categoryPath,
  categoryName,
  savedVehicle,
}: ShopViewProps) {
  // The car from the link wins; otherwise the customer's saved car filters the list.
  const vehicle = urlFilters.vehicle ?? savedVehicle;
  const filters: ShopFilters = { ...urlFilters, vehicle };
  const ownCar = !urlFilters.vehicle || !savedVehicle || sameVehicle(urlFilters.vehicle, savedVehicle);
  // Phones only ever show the filters in a sheet, so they are spared the sidebar.
  const phone = await isPhone();
  const scope = { filters, categoryPath: search ? filters.category : categoryPath, vehicle };
  const facets = getFacets(scope);
  const tree = getCategoryTree();
  const nav = { filters, basePath, search };
  const activeCategory = search ? filters.category : categoryPath;

  // A new key shows the skeleton; "Load more" keeps the key so the list grows in place.
  const resultsKey = filtersToParams({ ...filters, page: 1 }, { search }).toString();
  const activeCount =
    filters.brands.length +
    Number(filters.condition !== null) +
    Number(filters.minPrice !== null || filters.maxPrice !== null) +
    Number(filters.inStock) +
    Number(filters.onSale);

  return (
    <div className="grid gap-4 sm:gap-6">
      {vehicle && !urlFilters.vehicle && <KeepVehicleInUrl vehicle={vehicle} />}
      <VehicleBanner
        vehicle={vehicle}
        ownCar={ownCar}
        allParts={filters.allParts}
        toggleHref={filterHref(basePath, filters, { allParts: !filters.allParts }, { search })}
      />
      <div className={cn('grid gap-8', !phone && 'lg:grid-cols-[17.5rem_minmax(0,1fr)]')}>
        {!phone && (
          <aside aria-labelledby="filters-title" className="max-lg:hidden">
            <h2 id="filters-title" className="sr-only">
              Filters
            </h2>
            <div className="sticky top-[calc(var(--header-height)+16px)] max-h-[calc(100dvh-var(--header-height)-32px)] overflow-y-auto pr-2 pb-8">
              <Suspense fallback={<FiltersSkeleton />}>
                <Filters facets={facets} tree={tree} activeCategory={activeCategory} nav={nav} />
              </Suspense>
            </div>
          </aside>
        )}
        <section aria-labelledby="products-title" className="grid content-start gap-4 sm:gap-6">
          <h2 id="products-title" className="sr-only">
            Products
          </h2>
          <Toolbar {...nav}>
            <Suspense fallback={<Skeleton className="h-11 w-28 rounded-pill lg:hidden" />}>
              <MobileFiltersLoader
                facets={facets}
                tree={tree}
                activeCategory={activeCategory}
                nav={nav}
                activeCount={activeCount}
                always={phone}
              />
            </Suspense>
          </Toolbar>
          <ListFrame
            key={resultsKey}
            whole={await isPageLoad()}
            fallback={<ResultsSkeleton view={filters.view} />}
          >
            <Results
              filters={filters}
              scope={scope}
              facets={facets}
              basePath={basePath}
              search={search}
              ownCar={ownCar}
              categoryName={categoryName}
            />
          </ListFrame>
        </section>
      </div>
    </div>
  );
}

type FiltersProps = {
  facets: Promise<Facets>;
  tree: ReturnType<typeof getCategoryTree>;
  activeCategory: string | null;
  nav: { filters: ShopFilters; basePath: string; search: boolean };
};

async function Filters({ facets, tree, activeCategory, nav }: FiltersProps) {
  return <FilterPanel {...nav} facets={await facets} tree={await tree} activeCategory={activeCategory} />;
}

async function MobileFiltersLoader({
  facets,
  tree,
  activeCategory,
  nav,
  activeCount,
  always,
}: FiltersProps & { activeCount: number; always: boolean }) {
  return (
    <MobileFilters
      {...nav}
      facets={await facets}
      tree={await tree}
      activeCategory={activeCategory}
      activeCount={activeCount}
      always={always}
    />
  );
}

type ResultsProps = {
  filters: ShopFilters;
  scope: Parameters<typeof listProducts>[0];
  facets: Promise<Facets>;
  basePath: string;
  search: boolean;
  ownCar: boolean;
  categoryName: string | null;
};

async function Results({ filters, scope, facets, basePath, search, ownCar, categoryName }: ResultsProps) {
  const [{ cards, total }, { brands }] = await Promise.all([listProducts(scope), facets]);
  const brandNames = Object.fromEntries(brands.map((brand) => [brand.slug, brand.name]));
  const chips = filterChips(filters, brandNames);

  const chipRow = chips.length > 0 && (
    <ul aria-label="Active filters" className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <Link
            prefetch={false}
            href={filterHref(basePath, filters, chip.patch, { search })}
            scroll={false}
            aria-label={`Remove filter: ${chip.label}`}
            className="inline-flex h-11 items-center gap-2 rounded-pill border border-line-strong bg-surface px-3 transition-colors type-small hover:border-fg"
          >
            {chip.label}
            <span aria-hidden className="text-muted">
              ✕
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

  if (total === 0) {
    const message = noResultsMessage(filters, categoryName, scope.vehicle, brandNames);
    return (
      <div className="grid gap-4">
        {chipRow}
        <div className="grid justify-items-center gap-4 rounded-card border border-line bg-surface texture-grid px-6 py-16 text-center">
          <span className="grid size-16 place-items-center rounded-pill border border-line-strong bg-raised text-accent-ink">
            <SearchX className="size-7" aria-hidden />
          </span>
          <h2 className="type-h3">Nothing matches these filters</h2>
          <p className="max-w-md text-muted type-body">
            Not listed does not mean not available. Ask on WhatsApp: your search is already in the message.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <WhatsAppButton href={whatsappLink(message)}>Ask on WhatsApp</WhatsAppButton>
            {chips.length > 0 && (
              <Button asChild variant="secondary">
                <Link
                  prefetch={false}
                  href={filterHref(
                    basePath,
                    filters,
                    {
                      brands: [],
                      condition: null,
                      minPrice: null,
                      maxPrice: null,
                      inStock: false,
                      onSale: false,
                      q: search ? filters.q : '',
                    },
                    { search },
                  )}
                  scroll={false}
                >
                  Clear filters
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const shown = cards.length;
  const canLoadMore = shown < total && filters.page < MAX_PAGE;

  return (
    <div className="grid gap-4 sm:gap-6">
      <p aria-live="polite" className="text-muted type-small">
        Showing <span className="text-fg tabular-nums">{shown}</span> of{' '}
        <span className="text-fg tabular-nums">{total}</span> {total === 1 ? 'product' : 'products'}
      </p>
      {chipRow}
      <ul
        className={cn(
          'grid gap-3 sm:gap-4',
          filters.view === 'list' ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3 2xl:grid-cols-4',
        )}
      >
        {cards.map((card, index) => (
          <li key={card.id} className="grid">
            <ProductCard card={card} layout={filters.view} ownCar={ownCar} priority={index < 4} />
          </li>
        ))}
      </ul>
      <div className="grid justify-items-center gap-3 pt-4">
        {canLoadMore ? (
          <LoadMore
            href={filterHref(basePath, filters, { page: filters.page + 1 }, { search })}
            remaining={total - shown}
          />
        ) : shown < total ? (
          <p className="max-w-md text-center text-muted type-small">
            That is the first {shown}. Use the filters to narrow it down, or{' '}
            <a
              href={whatsappLink()}
              className="text-accent-ink underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              ask us on WhatsApp
            </a>
            .
          </p>
        ) : total > PAGE_SIZE ? (
          <p className="flex items-center gap-2 text-muted type-small">
            <MessageCircle className="size-4" aria-hidden /> That is everything. Can’t find it? Ask us on
            WhatsApp.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function FiltersSkeleton() {
  return (
    <div className="grid gap-6">
      {[180, 260, 160, 100].map((height) => (
        <Skeleton key={height} style={{ height }} />
      ))}
    </div>
  );
}

export function ResultsSkeleton({ view = 'grid' }: { view?: 'grid' | 'list' }) {
  return (
    <div className="grid gap-4 sm:gap-6" role="status" aria-label="Loading products">
      <Skeleton className="h-5 w-48 rounded-pill" />
      <div
        className={cn(
          'grid gap-3 sm:gap-4',
          view === 'list' ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3 2xl:grid-cols-4',
        )}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className={cn(
              'grid gap-3 rounded-card border border-line p-3',
              view === 'list' && 'grid-cols-[8rem_1fr]',
            )}
          >
            <Skeleton className={view === 'list' ? 'h-32' : 'aspect-square'} />
            <div className="grid content-start gap-2">
              <Skeleton className="h-3 w-1/2 rounded-pill" />
              <Skeleton className="h-4 w-full rounded-pill" />
              <Skeleton className="h-5 w-1/3 rounded-pill" />
              <Skeleton className="mt-2 h-10 rounded-pill" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
