import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DURATION, EASE, flight, VARIANTS } from '@/lib/motion';

const css = (file: string) => readFileSync(join('src/styles', file), 'utf8').replaceAll('(.', '(0.');
const numbers = (text: string) => (text.match(/-?[\d.]+/g) ?? []).map(Number);

describe('motion system', () => {
  const tokens = css('tokens.css');

  it('uses the same durations and easings in scripts and in CSS', () => {
    for (const [name, value] of Object.entries(DURATION))
      expect(tokens).toContain(`--duration-${name}: ${value}ms;`);
    const easing = (name: string) => new RegExp(`--${name}: cubic-bezier\\((.+)\\);`).exec(tokens)?.[1] ?? '';
    expect(numbers(easing('ease-out-expo'))).toEqual(numbers(EASE.out).slice(0));
    expect(numbers(easing('ease-in-out'))).toEqual(numbers(EASE.inOut));
  });

  it('moves only transform and opacity', () => {
    const frames = [...Object.values(VARIANTS), flight(100, -200)].flatMap((variant) => variant.keyframes);
    const properties = new Set(frames.flatMap((frame) => Object.keys(frame)));
    expect([...properties].sort()).toEqual(['offset', 'opacity', 'transform']);
  });

  it('gives every keyframe animation only cheap properties', () => {
    // Dash offsets draw lines, and the focus ring closes in on the control. Nothing else may cause layout or paint.
    const allowed = new Set(['transform', 'opacity', 'stroke-dashoffset', 'outline-color', 'outline-offset']);
    for (const file of readdirSync('src/styles')) {
      const blocks = css(file).matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g);
      for (const [, name, body] of blocks)
        for (const [, property] of body!.matchAll(/([a-z-]+)\s*:/g))
          expect(allowed, `@keyframes ${name} in ${file}`).toContain(property);
    }
  });

  it('switches everything off for people who asked for less motion', () => {
    expect(css('motion.css')).toMatch(
      /prefers-reduced-motion: reduce[\s\S]+animation-duration: 1ms !important/,
    );
  });
});
