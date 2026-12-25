'use client';

import { type CSSProperties, useState } from 'react';

const amount = (text: string) => Number(text.replace(/[^\d.]/g, ''));

/**
 * A number that rolls to its new value, digit by digit: up when it grows, down when it shrinks. At rest it is
 * plain text, so it costs nothing until it changes, and screen readers and copying always get the real value.
 */
export function RollingText({ children: value }: { children: string }) {
  const [shown, setShown] = useState(value);
  const [old, setOld] = useState<string | null>(null);
  if (value !== shown) {
    setOld(shown);
    setShown(value);
  }
  if (old === null) return value;

  // Lined up from the right, so ones stay over ones when a digit is added.
  const before = [...old].reverse();
  const characters = [...value].reverse();
  return (
    <span
      key={value}
      className="rolling"
      style={{ '--roll-from': amount(value) >= amount(old) ? 1 : -1 } as CSSProperties}
      onAnimationEnd={(event) => {
        // The roll of the outermost digit ends last.
        if ((event.target as Element).hasAttribute('data-last')) setOld(null);
      }}
    >
      {characters
        .map((character, index) => {
          const changed = before[index] !== character;
          return (
            <span
              key={index}
              data-rolls={changed || undefined}
              data-old={changed ? (before[index] ?? '') : undefined}
              style={{ '--i': index } as CSSProperties}
            >
              <span
                data-last={index === characters.findLastIndex((item, at) => before[at] !== item) || undefined}
              >
                {character}
              </span>
            </span>
          );
        })
        .reverse()}
    </span>
  );
}
