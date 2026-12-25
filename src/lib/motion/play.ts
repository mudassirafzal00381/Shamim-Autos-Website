import { calmMotion } from './device';
import { type Variant, VARIANTS } from './variants';

/** Plays a variant and resolves when it ends. With reduced motion nothing moves and it resolves at once. */
export async function play(
  element: Element | null | undefined,
  what: keyof typeof VARIANTS | Variant,
): Promise<void> {
  if (!element || calmMotion()) return;
  const { keyframes, duration, easing } = typeof what === 'string' ? VARIANTS[what] : what;
  try {
    await element.animate(keyframes, { duration, easing }).finished;
  } catch {
    // Cancelled, for example by leaving the page.
  }
}

/** Runs once React has marked the wrong fields, which can take a few frames on a busy phone. */
export function whenMarked(task: (fields: HTMLElement[]) => void, frames = 60) {
  requestAnimationFrame(() => {
    const fields = [...document.querySelectorAll<HTMLElement>('[aria-invalid="true"], [data-invalid]')];
    if (fields.length) task(fields);
    else if (frames > 0) whenMarked(task, frames - 1);
  });
}

/** Shakes every field that has an error now. Call it when a form is sent with mistakes in it. */
export const shakeErrors = () =>
  whenMarked((fields) => {
    for (const field of fields) if (field.ariaInvalid) void play(field, 'shake');
  });

/** Goes to the first field with an error, in reading order, and shakes them all. */
export function showErrors() {
  shakeErrors();
  whenMarked(([first]) => first?.focus());
}
