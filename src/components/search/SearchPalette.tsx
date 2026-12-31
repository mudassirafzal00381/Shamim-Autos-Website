'use client';

import { useFocusReturn } from '@/hooks/use-focus-return';
import { Command } from 'cmdk';
import { ArrowRight, CarFront, Clock, FolderTree, LoaderCircle, Search, TrendingUp, X } from 'lucide-react';
import Image from '@/components/ui/image';
import { useNavRouter } from '@/hooks/use-nav-router';
import { Dialog as Primitive } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';
import { POPULAR_SEARCHES } from '@/config/search';
import { DURATION } from '@/lib/motion';
import { formatPaisa } from '@/lib/money';
import { productHref } from '@/lib/product';
import { cn } from '@/lib/utils';
import type { QuickResults } from '@/server/search';
import { useRecentSearches } from '@/stores/lists';

const STOCK_TEXT = {
  'in-stock': 'In stock',
  'low-stock': 'Low stock',
  'out-of-stock': 'Out of stock',
} as const;

const EMPTY: QuickResults = { products: [], categories: [], vehicles: [] };

const itemClass =
  'flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-3 py-2 type-small outline-none data-[selected=true]:bg-hover data-[selected=true]:text-fg';
const groupClass =
  '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:type-mono-label [&_[cmdk-group-heading]]:text-muted';

/** Ctrl/⌘+K search. Loaded only when first opened. */
export default function SearchPalette({ onClose }: { onClose: () => void }) {
  const router = useNavRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ q: string; data: QuickResults } | null>(null);
  const [failed, setFailed] = useState(false);
  const recent = useRecentSearches((state) => state.terms);
  const addRecent = useRecentSearches((state) => state.add);
  const clearRecent = useRecentSearches((state) => state.clear);
  const trimmed = query.trim();
  const [open, setOpen] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const close = () => {
    setOpen(false);
    setTimeout(onClose, DURATION.fast);
  };

  // The bar grows out of the search button in the header, wherever that is on this screen.
  const place = (sheet: HTMLSpanElement | null) => {
    const button = document.querySelector('[data-search-button]')?.getBoundingClientRect();
    const frame = sheet?.parentElement?.getBoundingClientRect();
    if (!sheet || !button?.width || !frame) return;
    const x = button.x + button.width / 2 - frame.x;
    const y = button.y + button.height / 2 - frame.y;
    sheet.style.setProperty('--menu-origin', `${x}px ${y}px`);
  };

  // Waits 200 ms after the last key, and drops answers to older queries.
  useEffect(() => {
    if (trimmed.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
        .then((response) =>
          response.ok ? response.json() : Promise.reject(new Error(String(response.status))),
        )
        .then((data: QuickResults) => {
          setResults({ q: trimmed, data });
          setFailed(false);
        })
        .catch((error: unknown) => {
          if ((error as Error).name !== 'AbortError') setFailed(true);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  const go = (href: string, term?: string) => {
    if (term) addRecent(term);
    onClose();
    router.push(href);
  };
  const searchAll = (term: string) => go(`/search?q=${encodeURIComponent(term)}`, term);

  const loading = trimmed.length >= 2 && results?.q !== trimmed && !failed;
  const data = trimmed.length >= 2 ? (results?.data ?? EMPTY) : EMPTY;
  const nothing =
    trimmed.length >= 2 &&
    !loading &&
    !data.products.length &&
    !data.categories.length &&
    !data.vehicles.length;

  const focusReturn = useFocusReturn();
  return (
    <Primitive.Root open={open} onOpenChange={(next) => !next && close()}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-overlay bg-black/70 backdrop-blur-sm data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <Primitive.Content
          {...focusReturn}
          aria-describedby={undefined}
          className="fixed inset-x-0 top-0 isolate z-overlay mx-auto flex max-h-dvh w-full max-w-2xl flex-col text-fg data-[state=closed]:animate-fade-out sm:top-[10vh] sm:max-h-[75vh]"
        >
          {/* Its own layer, so the text on it is never stretched. */}
          <span
            ref={place}
            aria-hidden
            className="search-sheet absolute inset-0 -z-10 border-line-strong bg-raised shadow-overlay sm:rounded-card sm:border"
          />
          <Primitive.Title className="sr-only">Search the shop</Primitive.Title>
          <Command
            shouldFilter={false}
            label="Search the shop"
            className="search-words flex min-h-0 flex-col"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              {loading ? (
                <LoaderCircle className="size-5 shrink-0 animate-spin text-accent-ink" aria-hidden />
              ) : (
                <Search className="size-5 shrink-0 text-muted" aria-hidden />
              )}
              <Command.Input
                ref={input}
                value={query}
                onValueChange={setQuery}
                placeholder="Part name, part number, brand or car"
                className="h-16 min-w-0 grow bg-transparent outline-none type-body-lg placeholder:text-muted"
                maxLength={100}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    input.current?.focus();
                  }}
                  className="grid size-11 shrink-0 animate-pop-in place-items-center rounded-pill text-muted hover:text-fg"
                >
                  <X className="size-5" aria-hidden />
                </button>
              )}
              <Primitive.Close
                className="h-11 shrink-0 text-muted type-small hover:text-fg"
                aria-label="Close search"
              >
                <span className="sm:hidden">Cancel</span>
                <kbd className="rounded-control border border-line-strong px-2 py-1 font-mono text-xs max-sm:hidden">
                  Esc
                </kbd>
              </Primitive.Close>
            </div>
            <Command.List className="min-h-0 overflow-y-auto overscroll-contain p-2 pb-[calc(8px+env(safe-area-inset-bottom))]">
              {trimmed.length < 2 ? (
                <>
                  {recent.length > 0 && (
                    <Command.Group heading="Recent searches" className={groupClass}>
                      {recent.map((term) => (
                        <Command.Item
                          key={term}
                          value={`recent-${term}`}
                          onSelect={() => searchAll(term)}
                          className={itemClass}
                        >
                          <Clock className="size-4 text-muted" aria-hidden />
                          <span className="grow">{term}</span>
                        </Command.Item>
                      ))}
                      <Command.Item
                        value="clear-recent"
                        onSelect={clearRecent}
                        className={cn(itemClass, 'text-muted')}
                      >
                        <X className="size-4" aria-hidden /> Clear recent searches
                      </Command.Item>
                    </Command.Group>
                  )}
                  <Command.Group heading="Popular searches" className={groupClass}>
                    {POPULAR_SEARCHES.map((term) => (
                      <Command.Item
                        key={term}
                        value={`popular-${term}`}
                        onSelect={() => searchAll(term)}
                        className={itemClass}
                      >
                        <TrendingUp className="size-4 text-accent-ink" aria-hidden />
                        {term}
                      </Command.Item>
                    ))}
                  </Command.Group>
                </>
              ) : (
                <>
                  <Command.Item value="search-all" onSelect={() => searchAll(trimmed)} className={itemClass}>
                    <Search className="size-4 text-accent-ink" aria-hidden />
                    <span className="grow">
                      See all results for <strong className="text-fg">“{trimmed}”</strong>
                    </span>
                    <ArrowRight className="size-4 text-muted" aria-hidden />
                  </Command.Item>
                  {data.products.length > 0 && (
                    <Command.Group heading="Products" className={groupClass}>
                      {data.products.map((product) => (
                        <Command.Item
                          key={product.id}
                          value={`product-${product.id}`}
                          onSelect={() => go(productHref(product.slug), trimmed)}
                          className={itemClass}
                        >
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-control bg-carbon">
                            {product.image && (
                              <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
                            )}
                          </span>
                          <span className="grid min-w-0 grow">
                            <span className="truncate font-medium text-fg">{product.name}</span>
                            <span className="truncate font-mono text-xs text-muted">
                              {[product.brand, product.partNumber].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                          <span className="grid shrink-0 justify-items-end">
                            <span className="font-display font-bold tabular-nums">
                              {formatPaisa(product.price)}
                            </span>
                            <span
                              className={cn(
                                'text-xs',
                                product.stock === 'out-of-stock'
                                  ? 'text-danger-ink'
                                  : product.stock === 'low-stock'
                                    ? 'text-warn-ink'
                                    : 'text-accent-ink',
                              )}
                            >
                              {STOCK_TEXT[product.stock]}
                            </span>
                          </span>
                        </Command.Item>
                      ))}
                    </Command.Group>
                  )}
                  {data.categories.length > 0 && (
                    <Command.Group heading="Categories" className={groupClass}>
                      {data.categories.map((category) => (
                        <Command.Item
                          key={category.path}
                          value={`category-${category.path}`}
                          onSelect={() => go(`/shop/${category.path}`, trimmed)}
                          className={itemClass}
                        >
                          <FolderTree className="size-4 text-accent-ink" aria-hidden />
                          <span className="grow">{category.name}</span>
                          {category.parent && <span className="text-muted">in {category.parent}</span>}
                        </Command.Item>
                      ))}
                    </Command.Group>
                  )}
                  {data.vehicles.length > 0 && (
                    <Command.Group heading="Cars" className={groupClass}>
                      {data.vehicles.map((car) => (
                        <Command.Item
                          key={car.href}
                          value={`car-${car.href}`}
                          onSelect={() => go(car.href, trimmed)}
                          className={itemClass}
                        >
                          <CarFront className="size-4 text-accent-ink" aria-hidden />
                          <span className="grow">Parts for {car.label}</span>
                        </Command.Item>
                      ))}
                    </Command.Group>
                  )}
                  {nothing && (
                    <p className="px-3 py-8 text-center text-muted type-small">
                      Nothing matches “{trimmed}” yet. Press Enter to search everything, or ask us on
                      WhatsApp.
                    </p>
                  )}
                  {failed && (
                    <p role="alert" className="px-3 py-4 text-center text-danger-ink type-small">
                      Search is not responding. Check your connection and try again.
                    </p>
                  )}
                </>
              )}
            </Command.List>
          </Command>
          <p
            className="search-words flex gap-4 border-t border-line px-4 py-2 font-mono text-xs text-muted max-sm:hidden"
            aria-hidden
          >
            <span>↑↓ move</span>
            <span>↵ open</span>
            <span>Esc close</span>
          </p>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
