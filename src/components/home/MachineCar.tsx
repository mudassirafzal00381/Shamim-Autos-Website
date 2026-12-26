import { CAR_LINE_PATHS, CarStripe } from '@/components/brand/CarLine';
import { cn } from '@/lib/utils';
import type { StopKey } from '@/server/home';

/** Which lines of the car light up at each stop, and where its hotspot sits. */
const PARTS: Record<StopKey, { x: number; y: number; lines: string[] }> = {
  engine: { x: 868, y: 104, lines: ['hood', 'hood-crease', 'fender'] },
  brakes: { x: 683, y: 200, lines: ['front-arch'] },
  suspension: { x: 124, y: 200, lines: ['rear-arch'] },
  lighting: { x: 1030, y: 166, lines: ['headlight-near', 'headlight-far'] },
  interior: { x: 400, y: 66, lines: ['window', 'windscreen', 'rear-pillar', 'mirror'] },
};

const WHEELS = [
  { x: 124, y: 204, stop: 'suspension' },
  { x: 683, y: 206, stop: 'brakes' },
] as const;

const lit = 'transition-opacity duration-slow ease-out-expo';

/** The logo's car with wheels under it. The active stop is drawn again in neon on top and faded in. */
export function MachineCar({
  stops,
  active,
}: {
  stops: { key: StopKey; name: string }[];
  active: number | null;
}) {
  const current = active === null ? null : stops[active]?.key;
  return (
    <svg
      viewBox="-10 0 1220 292"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="w-full overflow-visible"
    >
      <defs>
        <linearGradient id="machine-beam">
          <stop stopColor="#c4ff24" stopOpacity=".55" />
          <stop offset="1" stopColor="#c4ff24" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M-10 276H1200" stroke="#fff" strokeOpacity=".16" strokeWidth="2" />
      <CarStripe />
      <g stroke="#dfdfe2" strokeWidth="2.5" strokeOpacity=".8">
        {CAR_LINE_PATHS.map(({ id, d }) => (
          <path key={id} d={d} />
        ))}
        {WHEELS.map((wheel) => (
          <g key={wheel.x}>
            <circle cx={wheel.x} cy={wheel.y} r="70" />
            <circle cx={wheel.x} cy={wheel.y} r="50" />
            <circle cx={wheel.x} cy={wheel.y} r="12" />
            {Array.from({ length: 5 }, (_, i) => (
              <path
                key={i}
                d={`M${wheel.x} ${wheel.y - 13}V${wheel.y - 49}`}
                transform={`rotate(${i * 72} ${wheel.x} ${wheel.y})`}
                strokeWidth="6"
              />
            ))}
          </g>
        ))}
      </g>

      {stops.map(({ key }) => (
        <g key={key} className={cn(lit, key === current ? 'opacity-100' : 'opacity-0')} stroke="var(--neon)">
          {CAR_LINE_PATHS.filter(({ id }) => PARTS[key].lines.includes(id)).map(({ id, d }) => (
            <g key={id}>
              <path d={d} strokeWidth="13" opacity=".2" />
              <path d={d} strokeWidth="3.5" />
            </g>
          ))}
          {key === 'brakes' && (
            <g>
              <circle cx="683" cy="206" r="40" strokeWidth="16" opacity=".25" />
              <circle cx="683" cy="206" r="40" strokeWidth="3" strokeDasharray="4 7" />
              <path d="M716 176a46 46 0 0 1 0 60" strokeWidth="12" />
            </g>
          )}
          {key === 'suspension' && (
            <g strokeWidth="4">
              <path d="M124 116V130M124 192V204" />
              <path d="M104 130h40M104 192h40" />
              <path d="m106 136 36 9-36 9 36 9-36 9 36 9-36 9" />
            </g>
          )}
          {key === 'lighting' && (
            <path d="M1108 152 1206 132V214L1128 190Z" fill="url(#machine-beam)" stroke="none" />
          )}
        </g>
      ))}

      {stops.map(({ key }, index) => {
        const { x, y } = PARTS[key];
        const on = key === current;
        return (
          <g key={key} transform={`translate(${x} ${y})`}>
            <g className="max-md:scale-[2.4]">
              <circle r="24" fill="var(--neon)" className={cn(lit, on ? 'opacity-25' : 'opacity-0')} />
              <circle
                r="14"
                fill="#050607"
                stroke={on || active === null ? 'var(--neon)' : '#9ba3ab'}
                strokeWidth="2.5"
              />
              <text
                y="5"
                textAnchor="middle"
                fontSize="14"
                className="font-mono"
                fill={on || active === null ? 'var(--neon)' : '#c2c3c9'}
              >
                {index + 1}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
