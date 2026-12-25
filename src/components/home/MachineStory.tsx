'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { scrollBehavior } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { StopKey } from '@/server/home';
import { MachineCar } from './MachineCar';

type Props = { heading: ReactNode; stops: { key: StopKey; name: string }[]; cards: ReactNode[] };

const PINNED = '(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';

/**
 * On large screens the stage stays in view while ScrollTrigger turns the scroll into steps. The space it needs
 * is already in the page's CSS (a tall track with a sticky stage), so nothing jumps when the script arrives.
 * On phones, and with reduced motion, it is a drawing and five cards that swipe sideways; GSAP is never downloaded.
 */
export function MachineStory({ heading, stops, cards }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    const node = track.current;
    const query = window.matchMedia(PINNED);
    if (!node) return;
    let undo = () => {};
    let near = false;
    let started = false;
    let gone = false;

    const start = async () => {
      if (started || !near || !query.matches) return;
      started = true;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (gone || !query.matches) {
        started = false;
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        const last = stops.length - 1;
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: node,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.4,
              onUpdate: (self) => setStep(Math.min(last, Math.floor(self.progress * stops.length))),
            },
          })
          .fromTo('[data-rail-fill]', { scaleY: 0 }, { scaleY: 1 }, 0)
          .fromTo('[data-car]', { xPercent: 4 }, { xPercent: -4 }, 0);
        setStep(0);
      }, node);
      undo = () => {
        context.revert();
        started = false;
        setStep(null);
      };
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry!.isIntersecting;
        void start();
      },
      { rootMargin: '100% 0px' },
    );
    observer.observe(node);
    const change = () => (query.matches ? void start() : undo());
    query.addEventListener('change', change);
    return () => {
      gone = true;
      observer.disconnect();
      query.removeEventListener('change', change);
      undo();
    };
  }, [stops.length]);

  const goTo = (index: number) => {
    const node = track.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top + window.scrollY;
    const room = node.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + (room * (index + 0.5)) / stops.length,
      behavior: scrollBehavior(),
    });
  };
  const shown = step ?? 0;

  return (
    <div ref={track} data-step={step ?? undefined} className="pinned:h-[420vh]">
      <div className="container-page grid content-center gap-8 py-section pinned:sticky pinned:top-0 pinned:h-svh pinned:grid-rows-[auto_minmax(0,1fr)] pinned:py-28">
        {heading}
        <div className="grid gap-8 pinned:grid-cols-[auto_minmax(0,1fr)_21rem] pinned:items-center pinned:gap-10">
          <ol className="relative hidden gap-6 pinned:grid" aria-label="Steps">
            <li aria-hidden className="absolute inset-y-2 left-[5px] w-px list-none bg-white/20">
              <span data-rail-fill className="block h-full origin-top scale-y-0 bg-neon" />
            </li>
            {stops.map((stop, index) => (
              <li key={stop.key}>
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={index === shown ? 'step' : undefined}
                  className="group flex min-h-11 items-center gap-4 type-mono-label text-muted transition-colors hover:text-fg aria-[current=step]:text-neon"
                >
                  <span className="z-10 size-[11px] -skew-x-[24deg] border border-current bg-void group-aria-[current=step]:bg-neon" />
                  {stop.name}
                </button>
              </li>
            ))}
          </ol>
          <div data-car className="min-w-0">
            <MachineCar stops={stops} active={step} />
          </div>
          <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 pinned:grid pinned:grid-cols-1 pinned:overflow-visible pinned:pb-0">
            {cards.map((card, index) => (
              <li
                key={stops[index]!.key}
                className={cn(
                  'grid w-[82%] max-w-96 shrink-0 snap-start pinned:w-auto pinned:max-w-none pinned:self-center pinned:transition-[opacity,transform,visibility] pinned:duration-slow pinned:ease-out-expo pinned:[grid-area:1/1]',
                  index !== shown &&
                    (index < shown
                      ? 'pinned:invisible pinned:-translate-y-6 pinned:opacity-0'
                      : 'pinned:invisible pinned:translate-y-6 pinned:opacity-0'),
                )}
              >
                {card}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
