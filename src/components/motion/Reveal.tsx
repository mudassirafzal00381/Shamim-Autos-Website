import type { ComponentPropsWithoutRef, CSSProperties, ElementType, ReactNode } from 'react';

type Props<T extends ElementType> = { as?: T; index?: number; children: ReactNode } & Omit<
  ComponentPropsWithoutRef<T>,
  'as' | 'children'
>;

/**
 * Fades in and rises 24px the first time it is scrolled to. `index` staggers siblings. Put it around an element
 * that has its own hover movement, never on it. The store layout holds the one RevealObserver.
 */
export function Reveal<T extends ElementType = 'div'>({ as, index = 0, children, style, ...rest }: Props<T>) {
  const Tag: ElementType = as ?? 'div';
  return (
    <Tag data-reveal="" style={{ ...(style as CSSProperties), '--i': index }} {...rest}>
      {children}
    </Tag>
  );
}
