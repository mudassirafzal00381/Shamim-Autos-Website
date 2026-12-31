import { DURATION, EASE } from './tokens';

export type Variant = { keyframes: Keyframe[]; duration: number; easing: string };

const variant = (keyframes: Keyframe[], duration: number, easing: string = EASE.out): Variant => ({
  keyframes,
  duration,
  easing,
});

/** Once round: the time the car of the home page is on its way. */
const LAP = 2000;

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
  /** The knob of a switch: long while it travels, then round again. */
  squash: variant(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.3, 0.8)' },
      { transform: 'scale(0.92, 1.06)' },
      { transform: 'scale(1)' },
    ],
    DURATION.slow,
  ),
  /** The speed lines behind the home page's car, in time with `lap`. */
  trail: variant(
    [
      { opacity: 0, transform: 'scaleX(0)' },
      { opacity: 0, transform: 'scaleX(0)', offset: 0.14 },
      { opacity: 0.9, transform: 'scaleX(1)', offset: 0.3 },
      { opacity: 0.9, transform: 'scaleX(1)', offset: 0.62 },
      { opacity: 0, transform: 'scaleX(0.2)', offset: 0.8 },
      { opacity: 0, transform: 'scaleX(0)' },
    ],
    LAP,
    'linear',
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

/**
 * The home page's car when a car is chosen: squats, speeds off over its right edge, comes in again from the left,
 * brakes with its nose down and settles where it stood. `ahead` and `behind` are how far it is out of sight, in px.
 */
export const lap = (ahead: number, behind: number): Variant => {
  const at = (x: string, turn = 0, lean = 0) => `translateX(${x}) rotate(${turn}deg) skewX(${lean}deg)`;
  return variant(
    [
      { transform: at('0px'), offset: 0, easing: EASE.inOut },
      { transform: at('-1.5%', -0.5), offset: 0.13, easing: 'cubic-bezier(0.55, 0, 0.9, 0.5)' },
      { transform: at(`${ahead}px`, 0, -5), offset: 0.42 },
      // A beat out of sight, then from the one side to the other.
      { transform: at(`${ahead}px`, 0, -5), offset: 0.48 },
      { transform: at(`${behind}px`, 0, -5), offset: 0.48, easing: 'cubic-bezier(0.15, 0.65, 0.25, 1)' },
      { transform: at('0.8%', 0.5), offset: 0.84, easing: EASE.inOut },
      { transform: at('0px'), offset: 1 },
    ],
    LAP,
    'linear',
  );
};

/** The highlight of a tab, from where the last one was to its own place. */
export const glide = (x: number, y: number, width: number, height: number): Variant =>
  variant(
    [{ transform: `translate(${x}px, ${y}px) scale(${width}, ${height})` }, { transform: 'none' }],
    DURATION.slow,
    EASE.spring,
  );
