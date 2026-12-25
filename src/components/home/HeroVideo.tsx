'use client';

import { useEffect, useRef, useState } from 'react';
import { cloudinaryVideo } from '@/lib/cloudinary';
import { afterLoad, calmMotion, savesData } from '@/lib/motion';

/**
 * The hero's background loop. Fetched only after the page has loaded, on large screens, without reduced motion
 * or Save-Data. It fades in over the poster once it plays, so nobody waits for it.
 */
export function HeroVideo({ mp4, webm }: { mp4: string; webm: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (savesData() || calmMotion() || !window.matchMedia('(min-width: 1024px)').matches) return;
    return afterLoad(() => {
      const element = video.current;
      if (!element) return;
      element.src =
        webm && element.canPlayType('video/webm; codecs="vp9"') ? webm : cloudinaryVideo(mp4 || webm, 1280);
      void element.play().catch(() => undefined);
    });
  }, [mp4, webm]);

  return (
    <video
      ref={video}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      className={`absolute inset-0 hidden size-full object-cover transition-opacity duration-slower lg:block ${playing ? 'opacity-60' : 'opacity-0'}`}
    />
  );
}
