'use client';

import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ArticleHeading } from '@/lib/article';
import { cn } from '@/lib/utils';

/** Table of contents: a side list that follows the reading on large screens, a fold-out list on phones. */
export function Contents({ headings }: { headings: ArticleHeading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const nodes = headings.flatMap(({ id }) => document.getElementById(id) ?? []);
    let frame = 0;
    // The current section is the last heading above the upper third of the screen.
    const mark = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      const passed = nodes.filter((node) => node.getBoundingClientRect().top <= line);
      setActive((passed.at(-1) ?? nodes[0])?.id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(mark);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [headings]);

  if (headings.length < 2) return null;
  const list = (marked: boolean) => (
    <ol className="grid border-l border-line">
      {headings.map((heading) => {
        const current = marked && heading.id === active;
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              aria-current={current ? 'location' : undefined}
              className={cn(
                '-ml-px flex min-h-11 items-center border-l-2 py-1.5 transition-colors duration-fast type-small',
                heading.level === 3 ? 'pl-8' : 'pl-4',
                current ? 'border-neon text-fg' : 'border-transparent text-muted hover:text-fg',
              )}
            >
              {heading.text}
            </a>
          </li>
        );
      })}
    </ol>
  );
  return (
    <>
      <details className="group rounded-card border border-line bg-surface lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 font-medium [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown
            aria-hidden
            className="size-5 text-muted transition-transform duration-base group-open:rotate-180"
          />
        </summary>
        <nav aria-label="On this page" className="px-4 pb-4">
          {list(false)}
        </nav>
      </details>
      <nav aria-label="On this page" className="grid gap-3 max-lg:hidden">
        <p className="type-mono-label text-muted">On this page</p>
        {list(true)}
      </nav>
    </>
  );
}
