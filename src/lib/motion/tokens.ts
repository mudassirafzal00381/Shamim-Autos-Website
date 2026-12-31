/**
 * The timing of the whole site. The same values are CSS variables in src/styles/tokens.css, and
 * tests/unit/motion.test.ts fails when the two drift apart.
 */
export const DURATION = { fast: 150, base: 250, page: 300, slow: 400, slower: 700 } as const;

export const EASE = {
  /** Arriving: quick start, long soft landing. The default. */
  out: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** Travelling from one place to another. */
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  /** Settling: goes a little too far and comes back. For things the hand moves: tabs, switches, cards. */
  spring: 'cubic-bezier(0.34, 1.35, 0.5, 1)',
} as const;
