'use client';

import { Search } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useSearchPanel } from '@/stores/search';

const SearchPalette = dynamic(() => import('./SearchPalette'), { ssr: false });

/** The header search button. Also opens on Ctrl+K, ⌘K or "/". */
export function SearchTrigger({ className }: { className?: string }) {
  const { open, setOpen } = useSearchPanel();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '');
      if (
        (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) ||
        (event.key === '/' && !typing)
      ) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search (Ctrl+K)"
        aria-haspopup="dialog"
        data-search-button
        className={className}
      >
        <Search className="size-5" aria-hidden />
      </button>
      {open && <SearchPalette onClose={() => setOpen(false)} />}
    </>
  );
}
