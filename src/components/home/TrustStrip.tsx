import type { HomeContent } from '@/lib/content';
import { Reveal } from '@/components/motion/Reveal';
import { TrustIcon } from './TrustIcon';

export function TrustStrip({ items }: { items: HomeContent['trust'] }) {
  if (!items.length) return null;
  return (
    <section aria-label="Why shop with us" className="border-b border-line bg-surface">
      <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-8 py-8 sm:gap-x-8 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:py-10">
        {items.map((item, index) => (
          <Reveal
            as="li"
            key={item.title}
            index={index}
            className="grid content-start gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-4"
          >
            <TrustIcon name={item.icon} className="size-9 text-accent-ink" />
            <span className="grid content-start gap-1">
              <span className="type-h4">{item.title}</span>
              {item.text && <span className="text-muted type-small">{item.text}</span>}
            </span>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
