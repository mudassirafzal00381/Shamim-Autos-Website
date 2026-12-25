import type { TrustIconName } from '@/lib/content';

/** Line icons whose strokes all have length 1, so they can draw themselves in (see .draw-icon). */
const PATHS: Record<TrustIconName, string[]> = {
  genuine: ['M20 4 34 9v10c0 9-6 14-14 17C12 33 6 28 6 19V9L20 4Z', 'm13 19 5 5 9-10'],
  delivery: [
    'M3 9h20v19H3Z',
    'M23 15h7l7 7v6H23Z',
    'M7 30a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    'M26 30a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  ],
  cod: ['M4 10h32v20H4Z', 'M15 20a5 5 0 1 0 10 0 5 5 0 1 0-10 0', 'M9 15v10', 'M31 15v10'],
  fitting: ['M34 10a9 9 0 0 1-12 11L11 34a4 4 0 0 1-6-6l13-11A9 9 0 0 1 29 5l-5 5 1 5 5 1Z', 'M8 31h.1'],
  returns: ['M14 8 6 16l8 8', 'M6 16h18a8 8 0 0 1 0 16h-9'],
  support: ['M5 7h30v21H18l-8 7v-7H5Z', 'M12 15h16', 'M12 21h10'],
};

export function TrustIcon({ name, className }: { name: TrustIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <g className="draw-icon">
        {PATHS[name].map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}
