'use client';

import { type CSSProperties, useState } from 'react';
import { LiquidHeart } from '@/components/motion/LiquidHeart';
import { useHydrated } from '@/hooks/use-hydrated';
import { cn } from '@/lib/utils';
import { useWishlist } from '@/stores/lists';

const ANGLES = [0, 60, 120, 180, 240, 300];

export function WishlistButton({
  productId,
  name,
  className,
}: {
  productId: string;
  name: string;
  className?: string;
}) {
  const saved = useWishlist((state) => state.ids.includes(productId));
  const toggle = useWishlist((state) => state.toggle);
  const active = useHydrated() && saved;
  // Bumped on every save, so the burst replays.
  const [bursts, setBursts] = useState(0);
  const [touched, setTouched] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={() => {
        setTouched(true);
        if (toggle(productId)) setBursts((count) => count + 1);
      }}
      className={cn(
        'relative grid size-11 place-items-center rounded-pill border border-line-strong bg-surface/90 backdrop-blur transition-[transform,border-color] duration-fast hover:border-fg active:scale-90',
        className,
      )}
    >
      <LiquidHeart full={active} moves={touched} />
      {bursts > 0 && active && (
        <span key={`burst-${bursts}`} aria-hidden className="pointer-events-none absolute inset-0">
          {ANGLES.map((angle) => (
            <span
              key={angle}
              className="absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] size-1.5 animate-burst rounded-pill bg-neon"
              style={{ '--burst-angle': `${angle}deg` } as CSSProperties}
            />
          ))}
        </span>
      )}
    </button>
  );
}
