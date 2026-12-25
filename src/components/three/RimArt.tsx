'use client';

import dynamic from 'next/dynamic';
import Image from '@/components/ui/image';
import { Component, type ReactNode, useEffect, useRef, useState } from 'react';
import { afterLoad, allows3D } from '@/lib/motion';
import { cn } from '@/lib/utils';

const RimScene = dynamic(() => import('./RimScene'), { ssr: false });

/** No WebGL, or a graphics error: the picture simply stays. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * A chrome alloy rim: a picture first, and on capable computers a 3D rim that turns and leans to the mouse. The
 * 3D part loads after everything else, stops while it is off screen and gives up if the computer can't keep pace.
 */
export function RimArt() {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'picture' | 'loading' | 'live'>('picture');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!allows3D()) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting));
    if (box.current) observer.observe(box.current);
    const cancel = afterLoad(() => setState('loading'));
    return () => {
      observer.disconnect();
      cancel();
    };
  }, []);

  return (
    <div
      ref={box}
      aria-hidden
      data-rim={state}
      className="relative aspect-square w-72 justify-self-end max-lg:hidden"
    >
      <Image
        src="/brand/rim.webp"
        alt=""
        fill
        loading="lazy"
        sizes="288px"
        className={cn('transition-opacity duration-slower', state === 'live' && 'opacity-0')}
      />
      {state !== 'picture' && (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-slower',
            state === 'live' ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Quiet>
            <RimScene running={visible} onReady={() => setState('live')} onSlow={() => setState('picture')} />
          </Quiet>
        </div>
      )}
    </div>
  );
}
