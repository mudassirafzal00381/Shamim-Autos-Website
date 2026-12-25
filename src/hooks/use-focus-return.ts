'use client';

import { useRef } from 'react';

/**
 * Gives the keyboard back to what opened a dialog. Radix only knows the opener when it is its own Trigger;
 * most of ours are opened by a script. Spread the result on the dialog's Content.
 */
export function useFocusReturn() {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => {
      const active = document.activeElement;
      opener.current = active instanceof HTMLElement && active !== document.body ? active : null;
    },
    onCloseAutoFocus: (event: Event) => {
      if (!opener.current?.isConnected) return;
      event.preventDefault();
      opener.current.focus({ preventScroll: true });
    },
  };
}
