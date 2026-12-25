import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { CheckDraw } from '@/components/motion/CheckDraw';
import { cn } from '@/lib/utils';

/** The result of a form, shown above or below its button. */
export const FormMessage = ({
  tone = 'error',
  children,
}: {
  tone?: 'error' | 'success';
  children: ReactNode;
}) => {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex animate-pop-in items-start gap-2 rounded-control border p-3 type-body',
        tone === 'error' ? 'border-danger-ink/50 text-danger-ink' : 'border-accent-ink/50',
      )}
    >
      {tone === 'error' ? (
        <CircleAlert className="mt-1 size-4 shrink-0" aria-hidden />
      ) : (
        <CheckDraw className="mt-1 shrink-0 text-accent-ink" />
      )}
      <span>{children}</span>
    </p>
  );
};
