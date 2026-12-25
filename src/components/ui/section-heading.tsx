import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Breadcrumbs, type Crumb } from './breadcrumbs';

type SectionHeadingProps = {
  /** Only for a fact the title does not already say. Never the page's name again. */
  eyebrow?: string;
  title: ReactNode;
  /** Put on the heading itself, for aria-labelledby. */
  id?: string;
  description?: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  align?: 'left' | 'center';
  className?: string;
  /** The path to the page, above a page's main heading. */
  crumbs?: Crumb[];
};

export function SectionHeading({
  eyebrow,
  title,
  id,
  description,
  as: Tag = 'h2',
  align = 'left',
  className,
  crumbs,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'grid max-w-2xl gap-4',
        align === 'center' && 'mx-auto justify-items-center text-center',
        className,
      )}
    >
      {crumbs && <Breadcrumbs items={crumbs} />}
      {eyebrow && (
        <p className="flex items-center gap-3 type-mono-label text-accent-ink">
          <span aria-hidden className="h-3 w-1.5 -skew-x-[24deg] bg-neon" />
          {eyebrow}
        </p>
      )}
      <Tag id={id} className={cn('text-chrome', Tag === 'h1' ? 'type-h1' : 'type-h2')}>
        {title}
      </Tag>
      {description && <p className="text-muted type-body-lg">{description}</p>}
    </div>
  );
}
