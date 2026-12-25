'use client';

import { useEffect } from 'react';
import { afterLoad, allowsRichMotion } from '@/lib/motion';

/** Lenis smooth scrolling for this page, on computers only. Touch screens and reduced motion never load it. */
export function SmoothScroll() {
  useEffect(() => {
    if (!allowsRichMotion()) return;
    let stop = () => {};
    let gone = false;
    const cancel = afterLoad(async () => {
      const { default: Lenis } = await import('lenis');
      if (gone) return;
      const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.12,
        // Open dialogs and drawers scroll by themselves.
        prevent: (node) =>
          document.body.hasAttribute('data-scroll-locked') || Boolean(node.closest('[role="dialog"]')),
      });
      stop = () => lenis.destroy();
    });
    return () => {
      gone = true;
      cancel();
      stop();
    };
  }, []);
  return null;
}
