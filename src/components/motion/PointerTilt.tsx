'use client';

import { useEffect } from 'react';
import { afterLoad, allowsRichMotion } from '@/lib/motion';

/** Degrees at most, however fast the mouse. */
const MOST = 5;
const REST = 90;
const clamp = (value: number) => Math.max(-MOST, Math.min(MOST, value));

/**
 * Leans a `.tilt` card the way the mouse moves over it: the faster, the further. When the mouse rests or leaves,
 * the card springs back flat, so its text stays sharp to read. One listener for the shop, only with a mouse.
 */
export function PointerTilt() {
  useEffect(() => {
    let stop = () => {};
    const cancel = afterLoad(() => {
      if (!allowsRichMotion()) return;
      let card: HTMLElement | null = null;
      let last = { x: 0, y: 0, time: 0 };
      let speed = { x: 0, y: 0 };
      let timer: ReturnType<typeof setTimeout>;

      const rest = () => {
        speed = { x: 0, y: 0 };
        card?.style.removeProperty('--tilt-x');
        card?.style.removeProperty('--tilt-y');
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        const next = (event.target as Element).closest<HTMLElement>('.tilt');
        const { clientX: x, clientY: y, timeStamp: time } = event;
        if (next !== card) {
          rest();
          card = next;
        } else if (card) {
          const gap = Math.max(time - last.time, 8);
          // Softened, so one jump of the mouse does not throw the card.
          speed = {
            x: speed.x * 0.75 + ((x - last.x) / gap) * 0.25,
            y: speed.y * 0.75 + ((y - last.y) / gap) * 0.25,
          };
          card.style.setProperty('--tilt-x', `${clamp(-speed.y * 4).toFixed(2)}deg`);
          card.style.setProperty('--tilt-y', `${clamp(speed.x * 4).toFixed(2)}deg`);
          clearTimeout(timer);
          timer = setTimeout(rest, REST);
        }
        last = { x, y, time };
      };

      document.addEventListener('pointermove', move, { passive: true });
      stop = () => {
        clearTimeout(timer);
        rest();
        document.removeEventListener('pointermove', move);
      };
    });
    return () => {
      cancel();
      stop();
    };
  }, []);
  return null;
}
