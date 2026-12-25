'use client';

import { useEffect, useRef } from 'react';
import { calmMotion } from '@/lib/motion';

/** "15,000" → counts from 0 to it, once, when it comes into view. The page itself always holds the real number. */
export function CountUp({ value }: { value: string }) {
  const node = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = node.current;
    const target = Number(value.replace(/,/g, ''));
    if (!element || !Number.isFinite(target) || calmMotion()) return;
    const digits = value.split('.')[1]?.length ?? 0;
    const format = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: value.includes(','),
    });
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        observer.disconnect();
        const from = performance.now();
        const tick = (now: number) => {
          const part = Math.min(1, (now - from) / 1600);
          element.textContent = part < 1 ? format.format(target * (1 - (1 - part) ** 4)) : value;
          if (part < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <>
      <span ref={node} aria-hidden>
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
