'use client';

import { useEffect } from 'react';
import { Toaster as Sonner } from 'sonner';
import { CheckDraw } from '@/components/motion/CheckDraw';
import { toasterMounted } from '@/lib/toast';

/** Loaded by ToastArea. Sonner subscribes in its own effect, which runs before this one. */
export default function Toaster() {
  useEffect(() => toasterMounted(), []);
  return (
    <Sonner
      position="top-center"
      style={{ zIndex: 'var(--z-toast)' }}
      icons={{ success: <CheckDraw /> }}
      toastOptions={{
        classNames: {
          // An open drawer switches off clicks on the rest of the page; toasts must still work.
          toast:
            'surface-dark !pointer-events-auto !rounded-card !border-line-strong !border-l-[3px] !border-l-neon !bg-carbon texture-carbon !text-fg !shadow-overlay !font-body',
          description: '!text-muted',
          success: '[&_[data-icon]]:text-accent-ink',
          error: '!border-l-signal [&_[data-icon]]:text-danger-ink',
          actionButton: '!rounded-pill !bg-neon !text-void',
        },
      }}
    />
  );
}
