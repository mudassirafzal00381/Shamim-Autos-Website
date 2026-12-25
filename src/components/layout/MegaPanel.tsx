'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { categoryHref, DEPARTMENTS } from '@/config/categories';
import { cn } from '@/lib/utils';
import { categoryIcon } from './category-icons';

/** The two departments and their categories. Loaded when the pointer or focus first reaches "Shop". */
export default function MegaPanel() {
  return (
    <div className="container-page">
      <div className="grid max-h-[calc(100dvh-120px)] grid-cols-[3fr_2fr] overflow-y-auto rounded-card border border-line-strong bg-carbon texture-carbon shadow-overlay">
        {DEPARTMENTS.map((department) => {
          const isParts = department.type === 'PARTS';
          return (
            <div key={department.slug} className="p-6 not-first:border-l not-first:border-line">
              <Link
                href={categoryHref(department.slug)}
                className="group mb-4 flex items-center justify-between"
              >
                <span>
                  <span className="block type-mono-label text-neon">{department.tagline}</span>
                  <span className="type-h3">{department.name}</span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-5 text-muted transition-transform duration-base group-hover:translate-x-1 group-hover:text-neon"
                />
              </Link>
              <ul className={cn('grid gap-1', isParts && 'grid-cols-2')}>
                {department.children.map((category) => {
                  const Icon = categoryIcon(category.slug);
                  return (
                    <li key={category.slug}>
                      <Link
                        href={categoryHref(department.slug, category.slug)}
                        className="group flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-fast hover:bg-hover"
                      >
                        <Icon
                          aria-hidden
                          className="size-5 shrink-0 text-muted transition-colors group-hover:text-neon"
                        />
                        <span>
                          <span className="block font-medium type-small">{category.name}</span>
                          {category.children.length > 0 && (
                            <span className="line-clamp-1 text-xs text-muted">
                              {category.children.map((child) => child.name).join(', ')}
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
