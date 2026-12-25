'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** One observer for every Reveal on the page. In the store layout; looks again after each navigation. */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute('data-shown', '');
          observer.unobserve(target);
        }
      },
      // Everything above the screen counts as seen, so jumping down the page never leaves gaps behind.
      { rootMargin: '100000px 0px -8% 0px' },
    );
    const watch = (root: ParentNode) => {
      for (const node of root.querySelectorAll('[data-reveal]:not([data-shown])')) observer.observe(node);
    };
    watch(document);
    // Parts that stream in later.
    const later = new MutationObserver((changes) => {
      for (const { addedNodes } of changes)
        for (const node of addedNodes)
          if (node instanceof Element) {
            if (node.matches('[data-reveal]:not([data-shown])')) observer.observe(node);
            watch(node);
          }
    });
    later.observe(document.getElementById('content') ?? document.body, { childList: true, subtree: true });
    document.documentElement.dataset.revealReady = '';
    return () => {
      observer.disconnect();
      later.disconnect();
    };
  }, [pathname]);
  return null;
}
