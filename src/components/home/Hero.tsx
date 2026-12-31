import { Magnetic } from '@/components/motion/Magnetic';
import Image from '@/components/ui/image';
import { BLUR } from '@/lib/blur';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CAR_LINE_PATHS, CarStripe } from '@/components/brand/CarLine';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { VehicleFinder } from '@/components/vehicle/VehicleFinder';
import { whatsappLink } from '@/config/site';
import type { HomeContent } from '@/lib/content';
import { HeroCar } from './HeroCar';
import { HeroVideo } from './HeroVideo';

const order = (index: number) => ({ '--i': index }) as CSSProperties;

/** Behind the headline, measured against it, so they never run through the text below. */
const SLASHES = [
  { top: '31%', width: '32vw', height: 3, opacity: 0.55 },
  { top: '93%', width: '56vw', height: 6, opacity: 0.4 },
];

/** The first screen. Always dark, in both themes. All of its motion is CSS, so it starts before any script. */
export function Hero({ hero }: { hero: HomeContent['hero'] }) {
  const lines = [hero.line1, hero.line2].filter(Boolean).map((line) => line.split(/\s+/));

  return (
    <section className="surface-dark relative isolate flex min-h-[calc(100svh-var(--mobile-header-height)-40px)] flex-col overflow-hidden lg:min-h-[calc(100svh-var(--header-height)-40px)]">
      <div aria-hidden className="hero-media absolute inset-0 -z-20">
        {hero.posterUrl ? (
          <Image
            src={hero.posterUrl}
            alt=""
            fill
            {...BLUR}
            priority
            sizes="100vw"
            className="hero-drift object-cover opacity-60"
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_60%_62%,rgb(144_242_13/0.13),transparent_70%),radial-gradient(50%_40%_at_20%_10%,rgb(255_255_255/0.05),transparent_70%)]" />
        )}
        {(hero.videoUrl || hero.webmUrl) && <HeroVideo mp4={hero.videoUrl} webm={hero.webmUrl} />}
        <div className="absolute inset-0 bg-linear-to-t from-void via-void/40 to-void/70" />
        <div className="hero-floor absolute inset-x-[-20%] top-[58%] h-[70%] texture-grid" />
      </div>

      <div className="container-page flex grow flex-col gap-4 py-5 lg:py-4">
        {/* Centred on computers only: on a slow phone it would move while the rest of the page arrives. */}
        <div className="grid gap-5 lg:my-auto">
          <div className="relative">
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[-8vw] -z-10">
              {SLASHES.map((slash, index) => (
                <span
                  key={slash.top}
                  className="hero-slash absolute left-0 block bg-linear-to-r from-transparent via-neon-deep to-neon-light"
                  style={{ ...slash, ...order(index), transform: 'skewX(-24deg)' }}
                />
              ))}
            </div>
            <h1 className="type-display-hero">
              {lines.map((words, line) => (
                <span key={line} className="block">
                  {words.map((word, index) => (
                    <span key={index}>
                      <span className="hero-word text-chrome" style={order(line * 3 + index)}>
                        {word}
                      </span>{' '}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
            {hero.text && <p className="max-w-2xl text-muted type-body-lg">{hero.text}</p>}
            <div className="flex flex-wrap gap-3 max-lg:order-last max-lg:hidden">
              <HeroActions hero={hero} />
            </div>
          </div>

          <HeroCar>
            <CarTrace />
          </HeroCar>

          <div className="relative grid gap-3">
            <h2 className="type-mono-label text-neon">Find parts for your car</h2>
            <VehicleFinder size="hero" />
          </div>
          <div className="flex flex-wrap gap-3 lg:hidden">
            <HeroActions hero={hero} />
          </div>
        </div>
      </div>
    </section>
  );
}

const HeroActions = ({ hero }: { hero: HomeContent['hero'] }) => (
  <>
    <Magnetic>
      <Button asChild variant="secondary">
        <Link href={hero.primaryHref} prefetch={false}>
          {hero.primaryLabel}
        </Link>
      </Button>
    </Magnetic>
    {hero.whatsappLabel && <WhatsAppButton href={whatsappLink()}>{hero.whatsappLabel}</WhatsAppButton>}
  </>
);

const LAMPS = new Set(['headlight-near', 'headlight-far']);

/**
 * The signature moment: the logo's car drawn as a neon light trace in 1.4 s, which cools to chrome and
 * the logo's red stripe while a headlight sweep passes over it. The headlights stay lit. The glow is a second, wider stroke, not a filter.
 */
function CarTrace() {
  return (
    <svg
      viewBox="0 -4 1136 208"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="mx-auto w-full max-w-5xl overflow-visible lg:max-h-[19svh]"
    >
      <defs>
        <linearGradient id="hero-chrome" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200">
          <stop stopColor="#fff" />
          <stop offset=".6" stopColor="#c2c3c9" />
          <stop offset="1" stopColor="#dfdfe2" />
        </linearGradient>
        <linearGradient id="hero-beam">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset=".7" stopColor="#fff" />
          <stop offset="1" stopColor="#c4ff24" stopOpacity="0" />
        </linearGradient>
        <g id="hero-car">
          {CAR_LINE_PATHS.map(({ id, d }) => (
            <path key={id} d={d} />
          ))}
        </g>
        <mask id="hero-car-mask" maskUnits="userSpaceOnUse" x="0" y="-4" width="1136" height="208">
          <use href="#hero-car" stroke="#fff" strokeWidth="5" />
        </mask>
      </defs>
      <use
        href="#hero-car"
        className="hero-chrome"
        stroke="url(#hero-chrome)"
        strokeWidth="2.5"
        opacity=".85"
      />
      <CarStripe className="hero-chrome" />
      <g className="hero-glow hero-draw" stroke="var(--neon)">
        {CAR_LINE_PATHS.map(({ id, d }, index) => (
          <g key={id} style={order(index)}>
            <path d={d} pathLength={1} strokeWidth="12" opacity=".22" />
            <path d={d} pathLength={1} strokeWidth="3.5" />
          </g>
        ))}
      </g>
      <g mask="url(#hero-car-mask)">
        <rect className="hero-sweep" x="-420" y="-4" width="420" height="208" fill="url(#hero-beam)" />
      </g>
      <g className="hero-chrome" stroke="var(--neon-light)">
        {CAR_LINE_PATHS.filter(({ id }) => LAMPS.has(id)).map(({ id, d }) => (
          <g key={id}>
            <path d={d} strokeWidth="11" opacity=".2" />
            <path d={d} strokeWidth="2.5" />
          </g>
        ))}
      </g>
    </svg>
  );
}
