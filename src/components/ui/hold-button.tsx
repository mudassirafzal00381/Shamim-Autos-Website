'use client';

import { type ComponentProps, useEffect, useRef } from 'react';
import { calmMotion, EASE } from '@/lib/motion';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { Button } from './button';

const HOLD = 900;

type Props = Omit<ComponentProps<typeof Button>, 'onClick' | 'type' | 'asChild'> & {
  /** Runs once the button has been held long enough. */
  onHold: () => void;
  /** What will happen, in a sentence: "Delete Bosch? This cannot be undone." */
  warning: string;
};

/**
 * For what cannot be undone. Press and hold, with a finger, the mouse, Enter or Space, while the button fills; let
 * go early and nothing happens except a note that explains it. Screen readers and voice control cannot hold a
 * button, so their click asks the question instead.
 */
export function HoldButton({ onHold, warning, variant, className, children, disabled, ...props }: Props) {
  const fill = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const filling = useRef<Animation>(undefined);

  const begin = () => {
    if (timer.current || disabled || props.loading) return;
    filling.current?.cancel();
    filling.current = fill.current?.animate(
      // The fill is the progress itself, so it stays with reduced motion, as a fade instead of a movement.
      calmMotion()
        ? [
            { opacity: 0, transform: 'none' },
            { opacity: 1, transform: 'none' },
          ]
        : [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: HOLD, easing: 'linear', fill: 'both' },
    );
    timer.current = setTimeout(() => {
      timer.current = undefined;
      drain();
      onHold();
    }, HOLD);
  };

  /** Empties the button again. */
  const drain = () => {
    const animation = filling.current;
    filling.current = undefined;
    if (!animation || !fill.current) return;
    animation.pause();
    const from = getComputedStyle(fill.current).transform;
    animation.cancel();
    if (!calmMotion())
      fill.current.animate([{ transform: from }, { transform: 'scaleX(0)' }], {
        duration: 250,
        easing: EASE.out,
      });
  };

  const letGo = (explain: boolean) => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    drain();
    if (explain) toast.note('Keep the button pressed', { description: warning });
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  const isKey = (key: string) => key === 'Enter' || key === ' ';
  return (
    <Button
      type="button"
      variant={variant}
      disabled={disabled}
      title={`Press and hold. ${warning}`}
      className={cn('isolate touch-manipulation [-webkit-touch-callout:none]', className)}
      onPointerDown={(event) => event.button === 0 && begin()}
      onPointerUp={() => letGo(true)}
      onPointerLeave={() => letGo(false)}
      onPointerCancel={() => letGo(false)}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (!isKey(event.key)) return;
        event.preventDefault();
        if (!event.repeat) begin();
      }}
      onKeyUp={(event) => {
        if (!isKey(event.key)) return;
        event.preventDefault();
        letGo(true);
      }}
      onBlur={() => letGo(false)}
      onClick={(event) => {
        // A press with a pointer counts its clicks; the click of a screen reader does not.
        if (event.detail === 0 && window.confirm(warning)) onHold();
      }}
      {...props}
    >
      <span aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
        <span
          ref={fill}
          className={cn(
            'block size-full origin-left scale-x-0',
            variant === 'danger' ? 'bg-black/40' : 'bg-signal-fill/70',
          )}
        />
      </span>
      {children}
    </Button>
  );
}
