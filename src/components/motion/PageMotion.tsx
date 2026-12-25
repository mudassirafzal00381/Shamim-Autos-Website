'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';
import { play } from '@/lib/motion';

/** Brings in the content of the next page. The first page stands still, and so do the header and footer. */
export function PageMotion() {
  const pathname = usePathname();
  const last = useRef(pathname);
  useLayoutEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    // Leaves nothing of the intro behind, so the hero doesn't wait for it when people come back to it.
    delete document.documentElement.dataset.intro;
    void play(document.querySelector('#content, #admin-content'), 'page');
  }, [pathname]);
  return null;
}
