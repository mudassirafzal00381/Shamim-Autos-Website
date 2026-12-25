'use client';

import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { controlClasses } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { FaqItems } from './FaqItems';

type Item = { id: string; question: string; answer: string };

/** Every question grouped by topic. Typing narrows the list and opens what is left when it is short. */
export function FaqBrowser({ groups }: { groups: { key: string; label: string; items: Item[] }[] }) {
  const [query, setQuery] = useState('');
  const words = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);
  const found = useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => {
            const text = `${group.label} ${item.question} ${item.answer}`.toLowerCase();
            return words.every((word) => text.includes(word));
          }),
        }))
        .filter((group) => group.items.length),
    [groups, words],
  );
  const count = found.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div className="grid gap-10">
      <div className="grid gap-4">
        <div className="relative max-w-2xl">
          <label htmlFor="faq-search" className="sr-only">
            Search the questions
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted"
          />
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={80}
            placeholder="Search: delivery, refund, fit…"
            className={cn(controlClasses, 'h-14 rounded-pill pr-5 pl-14 type-body-lg')}
          />
        </div>
        <p role="status" className="sr-only">
          {words.length ? `${count} question${count === 1 ? '' : 's'} found` : ''}
        </p>
        {!words.length && groups.length > 1 && (
          <nav aria-label="Topics" className="flex flex-wrap gap-2">
            {groups.map((group) => (
              <a
                key={group.key}
                href={`#${group.key}`}
                className="inline-flex h-11 items-center rounded-pill border border-line-strong px-4 type-small hover:border-fg"
              >
                {group.label}
              </a>
            ))}
          </nav>
        )}
      </div>
      {found.map((group) => (
        <section
          key={group.key}
          id={group.key}
          className="grid scroll-mt-24 gap-4 border-t border-line-strong pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12 lg:pt-10"
        >
          <h2 className="type-h3">{group.label}</h2>
          <FaqItems items={group.items} open={words.length > 0 && count <= 3} />
        </section>
      ))}
      {!count && (
        <p className="max-w-2xl text-muted type-body-lg">
          Nothing matches “{query.trim()}”. Try another word, or ask us below.
        </p>
      )}
    </div>
  );
}
