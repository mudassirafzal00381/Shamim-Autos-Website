'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { startAnalytics, track } from '@/lib/analytics';

// GA4 and the Meta Pixel, only when their IDs are set in Settings. Their scripts load after the first tap,
// key or scroll, or once the page has been quiet for a while, so they never slow the page. The IDs are checked
// against their formats before they reach an address.
const GA4 = /^G-[A-Z0-9]{4,15}$/;
const PIXEL = /^\d{6,20}$/;
const QUIET_MS = 4000;

export function Analytics({ ga4Id, metaPixelId }: { ga4Id: string | null; metaPixelId: string | null }) {
  const ga = ga4Id && GA4.test(ga4Id) ? ga4Id : null;
  const pixel = metaPixelId && PIXEL.test(metaPixelId) ? metaPixelId : null;
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (!startAnalytics({ ga, pixel })) return;
    const stop = new AbortController();
    const options = { once: true, passive: true, capture: true, signal: stop.signal };
    let timer = 0;
    const go = () => {
      window.clearTimeout(timer);
      setLoad(true);
    };
    for (const event of ['pointerdown', 'keydown', 'scroll', 'touchstart'])
      window.addEventListener(event, go, options);
    timer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 3000 });
      else go();
    }, QUIET_MS);

    // Every WhatsApp link to the shop, wherever it is. "Share" links have no number and are not counted.
    document.addEventListener(
      'click',
      (event) => {
        const link = (event.target as Element | null)?.closest?.('a[href*="wa.me/"]');
        if (!link || !/wa\.me\/\d/.test(link.getAttribute('href') ?? '')) return;
        const label = link.getAttribute('aria-label') ?? link.textContent ?? '';
        track('whatsapp_click', {
          page: window.location.pathname,
          label: label.replace(/\s+/g, ' ').trim().slice(0, 60),
        });
      },
      { capture: true, signal: stop.signal },
    );
    return () => {
      stop.abort();
      window.clearTimeout(timer);
    };
  }, [ga, pixel]);

  if (!load) return null;
  return (
    <>
      {ga && <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />}
      {pixel && <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />}
    </>
  );
}
