'use client';

import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { Children, type PointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { calmMotion, scrollBehavior } from '@/lib/motion';
import { cn } from '@/lib/utils';

type RailProps = {
  /** What the list is, for screen readers. */
  label: string;
  children: ReactNode;
  itemClassName: string;
  /** Moves on by one card this often, in milliseconds. Never with reduced motion. */
  autoAdvance?: number;
};

/**
 * A row that scrolls sideways. Touch uses the browser's own scrolling; a mouse can drag it and it keeps rolling
 * when let go. Arrow buttons and a progress bar on top.
 */
export function Rail({ label, children, itemClassName, autoAdvance }: RailProps) {
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, speed: 0, frame: 0 });
  const [edge, setEdge] = useState({ start: true, end: false });
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(false);

  const measure = useCallback(() => {
    const node = list.current;
    if (!node) return;
    const room = node.scrollWidth - node.clientWidth;
    const share = Math.min(1, node.clientWidth / node.scrollWidth);
    const done = room > 0 ? Math.min(1, Math.max(0, node.scrollLeft / room)) : 0;
    // The bar is full width and scaled, so moving it never causes layout.
    if (bar.current)
      bar.current.style.transform = `translateX(${done * (1 - share) * 100}%) scaleX(${share})`;
    const start = node.scrollLeft <= 4;
    const end = node.scrollLeft >= room - 4;
    setEdge((old) => (old.start === start && old.end === end ? old : { start, end }));
  }, []);

  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [measure]);

  const move = useCallback((by: 1 | -1, wrap = false) => {
    const node = list.current;
    const card = node?.firstElementChild;
    if (!node || !card) return;
    const width = card.getBoundingClientRect().width + parseFloat(getComputedStyle(node).columnGap || '0');
    const room = node.scrollWidth - node.clientWidth;
    const cards = wrap ? 1 : Math.max(1, Math.floor(node.clientWidth / width) - 1);
    const left = wrap && node.scrollLeft >= room - 4 ? 0 : node.scrollLeft + by * width * cards;
    node.scrollTo({ left, behavior: scrollBehavior() });
  }, []);

  // Moves by itself only while it is on screen and nobody is pointing at it, touching it or tabbing through it.
  useEffect(() => {
    const node = list.current;
    if (!autoAdvance || paused || !node || calmMotion()) return;
    setAutoplay(true);
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => (visible = entry!.isIntersecting), {
      threshold: 0.5,
    });
    observer.observe(node);
    const timer = setInterval(() => {
      if (visible && !document.hidden && !node.matches(':hover, :focus-within') && !drag.current.active)
        move(1, true);
    }, autoAdvance);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [autoAdvance, paused, move]);

  const settle = () => {
    const node = list.current;
    if (node) node.style.scrollSnapType = '';
  };
  const down = (event: PointerEvent) => {
    cancelAnimationFrame(drag.current.frame);
    if (event.pointerType !== 'mouse' || event.button !== 0) return settle();
    drag.current = { active: true, moved: false, x: event.clientX, speed: 0, frame: 0 };
  };
  const onMove = (event: PointerEvent<HTMLUListElement>) => {
    const state = drag.current;
    const node = list.current;
    if (!state.active || !node) return;
    const by = event.clientX - state.x;
    if (!state.moved) {
      if (Math.abs(by) < 6) return;
      state.moved = true;
      node.setPointerCapture(event.pointerId);
      node.style.scrollSnapType = 'none';
    }
    node.scrollLeft -= by;
    state.speed = state.speed * 0.6 + by * 0.4;
    state.x = event.clientX;
  };
  const up = () => {
    const state = drag.current;
    state.active = false;
    const roll = () => {
      const node = list.current;
      if (!node || Math.abs(state.speed) < 0.5) return settle();
      node.scrollLeft -= state.speed;
      state.speed *= 0.94;
      state.frame = requestAnimationFrame(roll);
    };
    if (!state.moved) return;
    if (calmMotion()) settle();
    else state.frame = requestAnimationFrame(roll);
  };
  useEffect(() => {
    const state = drag;
    return () => cancelAnimationFrame(state.current.frame);
  }, []);

  return (
    <div className="grid gap-6">
      <ul
        ref={list}
        aria-label={label}
        // Lets the arrow keys scroll it, which matters when the cards hold no links.
        tabIndex={0}
        onScroll={measure}
        onPointerDown={down}
        onPointerMove={onMove}
        onPointerUp={up}
        onPointerCancel={up}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // Letting go after a drag must not open the card under the mouse.
          if (!drag.current.moved) return;
          event.preventDefault();
          event.stopPropagation();
          drag.current.moved = false;
        }}
        className="-mx-(--space-gutter) flex snap-x scroll-px-(--space-gutter) [scrollbar-width:none] gap-3 overflow-x-auto px-(--space-gutter) py-1 sm:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <li className={cn('grid shrink-0 snap-start', itemClassName)}>{child}</li>
        ))}
      </ul>
      <div className={cn('flex items-center gap-6', edge.start && edge.end && 'invisible')}>
        <span aria-hidden className="relative h-0.5 grow overflow-hidden bg-line-strong">
          <span ref={bar} className="absolute inset-0 origin-left scale-x-25 bg-neon" />
        </span>
        <div className="flex gap-2">
          {autoplay && (
            <Button
              size="icon-sm"
              variant="secondary"
              aria-label={paused ? `Play ${label.toLowerCase()}` : `Pause ${label.toLowerCase()}`}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
            </Button>
          )}
          <Button
            size="icon-sm"
            variant="secondary"
            className="max-lg:hidden"
            aria-label={`${label}: back`}
            disabled={edge.start}
            onClick={() => move(-1)}
          >
            <ArrowLeft aria-hidden />
          </Button>
          <Button
            size="icon-sm"
            variant="secondary"
            className="max-lg:hidden"
            aria-label={`${label}: forward`}
            disabled={edge.end}
            onClick={() => move(1)}
          >
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
