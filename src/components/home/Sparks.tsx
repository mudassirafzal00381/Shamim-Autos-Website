'use client';

import { useEffect, useRef, useState } from 'react';
import { allowsRichMotion } from '@/lib/motion';

type Spark = { x: number; y: number; vx: number; vy: number; life: number };
const MOST = 46;

/** Lathe sparks while the mouse is over the card. Nothing runs, and no canvas is sized, until then. */
export function Sparks() {
  const [allowed, setAllowed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Decided in the browser, so people who save data or avoid motion never get the canvas.
    const timer = setTimeout(() => setAllowed(allowsRichMotion()));
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const node = canvas.current;
    const card = node?.closest('[data-hover-card]');
    const pen = node?.getContext('2d');
    if (!node || !card || !pen) return;
    let sparks: Spark[] = [];
    let frame = 0;
    let on = false;

    const draw = () => {
      const { width, height } = node;
      pen.clearRect(0, 0, width, height);
      if (on && sparks.length < MOST)
        for (let i = 0; i < 2; i += 1)
          sparks.push({
            x: width * 0.62,
            y: height * 0.42,
            vx: -2 - Math.random() * 5,
            vy: -3 + Math.random() * 4,
            life: 1,
          });
      sparks = sparks.filter((spark) => spark.life > 0 && spark.y < height);
      pen.lineWidth = 1.5;
      for (const spark of sparks) {
        pen.strokeStyle = `rgb(196 255 36 / ${spark.life})`;
        pen.beginPath();
        pen.moveTo(spark.x, spark.y);
        pen.lineTo(spark.x - spark.vx * 2.4, spark.y - spark.vy * 2.4);
        pen.stroke();
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vy += 0.16;
        spark.life -= 0.018;
      }
      frame = on || sparks.length ? requestAnimationFrame(draw) : 0;
    };
    const start = () => {
      on = true;
      if (frame) return;
      node.width = node.clientWidth;
      node.height = node.clientHeight;
      frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      on = false;
    };
    card.addEventListener('pointerenter', start);
    card.addEventListener('pointerleave', stop);
    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener('pointerenter', start);
      card.removeEventListener('pointerleave', stop);
    };
  }, [allowed]);

  if (!allowed) return null;
  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
