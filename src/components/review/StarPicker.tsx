'use client';

import { CircleAlert, Star } from 'lucide-react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { cn } from '@/lib/utils';

const WORDS = ['Poor', 'Not great', 'Okay', 'Good', 'Excellent'];

type Props = { id: string; value: string; error?: string; field: UseFormRegisterReturn };

/** One to five stars. Real radio buttons underneath, so arrow keys and screen readers work. */
export function StarPicker({ id, value, error, field }: Props) {
  const chosen = Number(value);
  return (
    <fieldset role="radiogroup" aria-describedby={error ? `${id}-error` : undefined} className="grid gap-1">
      <legend className="font-medium type-small">Your rating</legend>
      <div className="-ml-2.5 flex flex-wrap items-center">
        {WORDS.map((word, index) => {
          const star = index + 1;
          return (
            <label
              key={word}
              className="grid size-12 cursor-pointer place-items-center rounded-control has-focus-visible:outline-2 has-focus-visible:outline-accent-ink"
            >
              <input
                type="radio"
                value={star}
                className="sr-only"
                data-invalid={error && index === 0 ? true : undefined}
                {...field}
              />
              <span className="sr-only">
                {star} {star === 1 ? 'star' : 'stars'}, {word}
              </span>
              <Star
                aria-hidden
                className={cn('size-7', star <= chosen ? 'fill-fg text-fg' : 'text-control')}
              />
            </label>
          );
        })}
        <span aria-hidden className="ml-2 text-muted type-body">
          {WORDS[chosen - 1]}
        </span>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-danger-ink type-small">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </fieldset>
  );
}
