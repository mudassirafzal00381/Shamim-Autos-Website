'use client';

import { useState } from 'react';
import { BrandIcon } from '@/components/brand/BrandIcon';
import { CopyIcon } from '@/components/motion/CheckDraw';
import { toast } from '@/lib/toast';

const button =
  'inline-flex h-11 items-center gap-2 rounded-pill border border-line-strong px-4 type-small transition-colors duration-fast hover:border-fg [&_svg]:size-4';

/** WhatsApp, Facebook and a copied link: how links travel in Pakistan. No tracking scripts. */
export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('Could not copy the link.');
    }
  };
  return (
    <div role="group" aria-label="Share this article" className="flex flex-wrap items-center gap-2">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={button}
      >
        <BrandIcon name="whatsapp" /> WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={button}
      >
        <BrandIcon name="facebook" /> Facebook
      </a>
      <button type="button" onClick={copy} className={button}>
        <CopyIcon done={copied} /> <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
      </button>
    </div>
  );
}
