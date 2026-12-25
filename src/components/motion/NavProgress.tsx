'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV_START } from '@/lib/nav-progress';

/** Set on links that sometimes open something here instead of leaving the page. */
const stays = (link: HTMLAnchorElement, event: MouseEvent) =>
  event.button !== 0 ||
  event.ctrlKey ||
  event.metaKey ||
  event.shiftKey ||
  event.altKey ||
  link.target === '_blank' ||
  link.hasAttribute('download') ||
  link.dataset.stays !== undefined ||
  link.origin !== location.origin ||
  link.pathname + link.search === location.pathname + location.search;

/** The thin lime bar at the top while the next page is on its way. Needs a Suspense boundary around it. */
export function NavProgress() {
  const address = `${usePathname()}?${useSearchParams()}`;
  const [state, setState] = useState<'off' | 'on' | 'done'>('off');
  const [seen, setSeen] = useState(address);
  if (seen !== address) {
    setSeen(address);
    if (state === 'on') setState('done');
  }

  useEffect(() => {
    const start = () => setState('on');
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href]');
      if (link && !stays(link, event)) start();
    };
    document.addEventListener('click', click);
    window.addEventListener(NAV_START, start);
    return () => {
      document.removeEventListener('click', click);
      window.removeEventListener(NAV_START, start);
    };
  }, []);

  useEffect(() => {
    if (state === 'off') return;
    // A page that never comes must not leave the bar hanging.
    const timer = setTimeout(() => setState('off'), state === 'done' ? 400 : 15_000);
    return () => clearTimeout(timer);
  }, [state, address]);

  if (state === 'off') return null;
  return <div aria-hidden data-state={state} className="nav-progress" />;
}
