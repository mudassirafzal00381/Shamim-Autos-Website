import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import { Slot } from 'radix-ui';
import { type ComponentProps } from 'react';
import { BrandIcon } from '@/components/brand/BrandIcon';
import { CheckDraw } from '@/components/motion/CheckDraw';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center gap-2 rounded-pill font-display font-bold tracking-wide whitespace-nowrap transition-[transform,background-color,border-color,color,box-shadow] duration-base ease-out-expo select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'sweep bg-neon text-void [--sweep:rgb(255_255_255/0.6)] hover:shadow-glow-md active:bg-neon-deep',
        secondary:
          'sweep border border-control bg-transparent text-fg hover:border-fg hover:bg-hover active:bg-raised',
        ghost: 'text-fg hover:bg-hover active:bg-raised',
        whatsapp:
          'sweep border border-neon/50 bg-carbon text-white hover:border-neon hover:bg-graphite hover:shadow-glow-sm [&_svg]:text-neon',
        danger: 'bg-signal-fill text-white hover:bg-signal-fill/85 active:bg-signal-fill/70',
      },
      size: {
        sm: 'h-11 px-4 text-sm [&_svg]:size-4',
        md: 'h-12 px-6 text-base [&_svg]:size-5',
        lg: 'h-14 px-8 text-lg [&_svg]:size-5',
        icon: 'size-12 [&_svg]:size-5',
        'icon-sm': 'size-11 [&_svg]:size-5',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean; done?: boolean };

/**
 * Use `asChild` to style a link. Icon-only buttons need an `aria-label`. `loading` turns the label into a spinner
 * and `done` into a tick, both on the same spot, so the button never changes size.
 */
export function Button({
  className,
  variant,
  size,
  asChild,
  loading = false,
  done = false,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  const ticked = done && !loading;
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      type={type}
      className={cn(classes, ticked && 'disabled:opacity-100')}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          {/* Grows out of the label while the label shrinks into it. */}
          <span className="grid animate-morph-in">
            <LoaderCircle className="animate-spin" aria-hidden />
          </span>
          <span className="sr-only">Please wait</span>
        </span>
      )}
      {ticked && (
        <span aria-hidden className="absolute inset-0 grid place-items-center">
          <CheckDraw className="size-6!" />
        </span>
      )}
      <span
        aria-hidden={loading || undefined}
        className={cn(
          'inline-flex items-center gap-2 transition-[transform,opacity] duration-base ease-out-expo',
          (loading || ticked) && 'scale-50 opacity-0',
        )}
      >
        {children}
      </span>
    </button>
  );
}

type WhatsAppButtonProps = Omit<ComponentProps<'a'>, 'href'> &
  Pick<VariantProps<typeof buttonVariants>, 'size'> & { href: string };

export function WhatsAppButton({ size, className, children, ...props }: WhatsAppButtonProps) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant: 'whatsapp', size }), className)}
      {...props}
    >
      <BrandIcon name="whatsapp" />
      {children}
    </a>
  );
}
