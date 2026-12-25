import 'server-only';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { CAR_LINE_PATHS, CAR_LINE_VIEWBOX } from '@/components/brand/CarLine';

// The 1200×630 pictures shown when a product, category or tip is shared. Drawn by next/og, which reads inline
// styles only, so the brand's colours are written out here. They match src/styles/tokens.css.
/** Width to height of public/brand/logo-full.png. */
const LOGO_RATIO = 1564 / 430;
const VOID = '#050607';
const NEON = '#90f20d';
const CHROME = 'linear-gradient(180deg, #ffffff 0%, #c2c3c9 60%, #dfdfe2 100%)';
const NEON_FADE = 'linear-gradient(180deg, #c4ff24 0%, #90f20d 50%, #4bdf01 100%)';

const font = (name: string) => readFile(path.join(process.cwd(), 'src/server/og-fonts', `${name}.ttf`));

let assets: Promise<[Buffer, Buffer, Buffer, string]> | null = null;
const loadAssets = () =>
  (assets ??= Promise.all([
    font('saira-black-italic'),
    font('saira-bold'),
    font('inter-medium'),
    readFile(path.join(process.cwd(), 'public/brand/logo-full.png')).then(
      (bytes) => `data:image/png;base64,${bytes.toString('base64')}`,
    ),
  ]).catch((error) => {
    assets = null;
    throw error;
  }));

export type ShareCard = {
  /** Small green line above the title. */
  eyebrow: string;
  title: string;
  text?: string | null;
  price?: { label: string; amount: string; was?: string | null } | null;
  /** A data address. Without one the car's outline is drawn. */
  picture?: string | null;
  /** Photos fill their half of the card; product pictures are shown whole. */
  fill?: boolean;
};

/** Long names get smaller letters, so they stay within four lines. */
const titleSize = (length: number, narrow: boolean) => {
  const sizes = narrow
    ? ([
        [28, 68],
        [48, 58],
        [72, 48],
      ] as const)
    : ([
        [24, 104],
        [48, 84],
        [80, 66],
      ] as const);
  return sizes.find(([limit]) => length <= limit)?.[1] ?? (narrow ? 40 : 54);
};

export async function drawShareCard(card: ShareCard, headers: Record<string, string>) {
  const [display, bold, body, logo] = await loadAssets();
  const { picture } = card;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
        background: VOID,
        backgroundImage: 'radial-gradient(circle at 85% 40%, #1a2410 0%, #050607 55%)',
        color: '#f2f4f5',
        fontFamily: 'Inter',
      }}
    >
      {[
        { left: -60, width: 26, opacity: 1 },
        { left: -12, width: 12, opacity: 0.7 },
        { left: 20, width: 5, opacity: 0.45 },
      ].map((slash) => (
        <div
          key={slash.left}
          style={{
            position: 'absolute',
            bottom: -30,
            left: slash.left,
            width: slash.width,
            height: 260,
            opacity: slash.opacity,
            backgroundImage: NEON_FADE,
            transform: 'skewX(-24deg)',
          }}
        />
      ))}
      {!picture && (
        <svg
          viewBox={CAR_LINE_VIEWBOX}
          width={760}
          height={134}
          fill="none"
          stroke="#f2f4f5"
          strokeWidth={2.5}
          style={{ position: 'absolute', right: -20, bottom: 44, opacity: 0.35 }}
        >
          {CAR_LINE_PATHS.map(({ id, d }) => (
            <path key={id} d={d} />
          ))}
        </svg>
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: picture ? 660 : 1200,
          height: '100%',
          padding: '52px 40px 52px 72px',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={logo} width={246} height={Math.round(246 / LOGO_RATIO)} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              color: NEON,
              fontFamily: 'Saira',
              fontSize: 24,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            {card.eyebrow}
          </div>
          <div
            style={{
              display: 'block',
              lineClamp: 4,
              fontFamily: 'Saira Black',
              fontSize: titleSize(card.title.length, Boolean(picture)),
              lineHeight: 1.08,
              paddingRight: 12,
              color: 'transparent',
              backgroundImage: CHROME,
              backgroundClip: 'text',
            }}
          >
            {card.title}
          </div>
          {card.text && (
            <div
              style={{
                display: 'block',
                lineClamp: 2,
                maxWidth: 820,
                color: '#9ba3ab',
                fontSize: 26,
                lineHeight: 1.4,
              }}
            >
              {card.text}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, minHeight: 64 }}>
          {card.price ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 10,
                  padding: '10px 30px 12px',
                  borderRadius: 999,
                  backgroundImage: NEON_FADE,
                  color: VOID,
                  fontFamily: 'Saira',
                  fontSize: 40,
                }}
              >
                {card.price.label && <span style={{ fontSize: 24 }}>{card.price.label}</span>}
                {card.price.amount}
              </div>
              {card.price.was && (
                <span style={{ color: '#9ba3ab', fontSize: 28, textDecoration: 'line-through' }}>
                  {card.price.was}
                </span>
              )}
            </>
          ) : (
            <span style={{ color: '#9ba3ab', fontSize: 24 }}>Delivery all over Pakistan</span>
          )}
        </div>
      </div>
      {picture && (
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            top: 48,
            right: 48,
            bottom: 48,
            width: 480,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 24,
            border: `2px solid ${NEON}`,
            background: '#0e1012',
            overflow: 'hidden',
            boxShadow: '0 0 60px rgba(144, 242, 13, 0.25)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img
            src={picture}
            width={480}
            height={534}
            style={{ objectFit: card.fill ? 'cover' : 'contain' }}
          />
        </div>
      )}
    </div>,
    {
      width: 1200,
      height: 630,
      headers,
      fonts: [
        { name: 'Saira Black', data: display, weight: 900, style: 'normal' },
        { name: 'Saira', data: bold, weight: 700, style: 'normal' },
        { name: 'Inter', data: body, weight: 500, style: 'normal' },
      ],
    },
  );
}
