/** What this visitor's device and settings allow. Call these in effects and event handlers only. */

const matches = (query: string) => window.matchMedia(query).matches;

export const savesData = () =>
  Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

export const calmMotion = () => matches('(prefers-reduced-motion: reduce)');

/** For scrolling from a script. Browsers do not calm these down themselves. */
export const scrollBehavior = (): ScrollBehavior => (calmMotion() ? 'auto' : 'smooth');

/** A mouse or trackpad, motion allowed and no Save-Data: the only place for heavier effects. */
export const allowsRichMotion = () =>
  matches('(hover: hover) and (pointer: fine)') && !calmMotion() && !savesData();

/** Rich motion on a large screen, with enough processor and memory for a 3D scene. */
export const allows3D = () =>
  allowsRichMotion() &&
  matches('(min-width: 1024px)') &&
  navigator.hardwareConcurrency >= 4 &&
  ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) >= 4;

/** Runs once the page has loaded and the browser is idle. Returns a cancel function. */
export function afterLoad(task: () => void) {
  let idle: number | undefined;
  const queue = () => {
    idle =
      'requestIdleCallback' in window
        ? window.requestIdleCallback(task, { timeout: 3000 })
        : (setTimeout(task, 300) as unknown as number);
  };
  if (document.readyState === 'complete') queue();
  else window.addEventListener('load', queue, { once: true });
  return () => {
    window.removeEventListener('load', queue);
    if (idle === undefined) return;
    if ('cancelIdleCallback' in window) window.cancelIdleCallback(idle);
    else clearTimeout(idle);
  };
}
