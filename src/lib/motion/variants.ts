import { DURATION, EASE } from './tokens';

export type Variant = { keyframes: Keyframe[]; duration: number; easing: string };

const variant = (keyframes: Keyframe[], duration: number, easing: string = EASE.out): Variant => ({
  keyframes,
  duration,
  easing,
});

/** Every movement started from a script. Movements that CSS can start by itself are in src/styles/motion.css. */
export const VARIANTS = {
  /** New page content after a navigation. */
  page: variant(
    [
      { opacity: 0, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'none' },
    ],
    DURATION.page,
  ),
  /** The cart icon when something lands in it. */
  catch: variant(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.35)' },
      { transform: 'scale(0.92)' },
      { transform: 'scale(1)' },
    ],
    DURATION.slow,
  ),
  /** A field that was not accepted. */
  shake: variant(
    [0, -6, 5, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    DURATION.slow,
    EASE.inOut,
  ),
} satisfies Record<string, Variant>;

/** The product picture's way to the cart: a small lift first, so the path curves. */
export const flight = (x: number, y: number): Variant =>
  variant(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${x * 0.35}px, ${y * 0.35 - 40}px) scale(0.7)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x}px, ${y}px) scale(0.1)`, opacity: 0.4 },
    ],
    DURATION.slower,
    EASE.inOut,
  );
