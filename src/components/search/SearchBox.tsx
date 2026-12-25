'use client';

import { Search } from 'lucide-react';
import { useNavRouter } from '@/hooks/use-nav-router';
import { useRecentSearches } from '@/stores/lists';

/** The search field on the results page. A plain form, so it works before scripts load too. */
export function SearchBox({ defaultValue }: { defaultValue: string }) {
  const router = useNavRouter();
  const addRecent = useRecentSearches((state) => state.add);
  return (
    <form
      role="search"
      action="/search"
      onSubmit={(event) => {
        event.preventDefault();
        const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
        if (!q) return;
        addRecent(q);
        router.push(`/search?q=${encodeURIComponent(q)}`);
      }}
      className="relative max-w-2xl"
    >
      <label htmlFor="search-page-q" className="sr-only">
        Search for parts and decoration
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted sm:left-5"
        aria-hidden
      />
      <input
        key={defaultValue}
        id="search-page-q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        maxLength={100}
        placeholder="Part, brand or car"
        className="h-14 w-full rounded-pill border border-control bg-surface pr-28 pl-12 type-body-lg focus-visible:border-accent-ink focus-visible:shadow-glow-md focus-visible:outline-none sm:pr-32 sm:pl-14"
      />
      <button
        type="submit"
        className="absolute top-1.5 right-1.5 h-11 rounded-pill bg-neon px-5 font-display font-bold text-void hover:bg-neon-light"
      >
        Search
      </button>
    </form>
  );
}
