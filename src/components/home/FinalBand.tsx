import { Magnetic } from '@/components/motion/Magnetic';
import Image from '@/components/ui/image';
import Link from 'next/link';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { VehicleFinder } from '@/components/vehicle/VehicleFinder';
import { whatsappLink } from '@/config/site';
import type { HomeContent } from '@/lib/content';
import { Reveal } from '@/components/motion/Reveal';

export function FinalBand({ cta }: { cta: HomeContent['finalCta'] }) {
  if (!cta.headline) return null;
  return (
    <section
      aria-labelledby="home-final"
      className="surface-dark relative isolate overflow-hidden border-t border-line texture-carbon"
    >
      <span
        aria-hidden
        className="light-streak absolute inset-y-0 left-0 -z-10 w-40 bg-linear-to-r from-transparent via-neon/25 to-transparent motion-reduce:hidden"
      />
      <div className="container-page grid gap-10 py-section lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-20">
        <Reveal className="grid justify-items-start gap-6">
          <Image
            src="/brand/logo-mark.png"
            alt=""
            width={1202}
            height={186}
            sizes="280px"
            className="h-auto w-56 lg:w-70"
          />
          <h2 id="home-final" className="text-chrome type-display-lg">
            {cta.headline}
          </h2>
          {cta.text && <p className="max-w-xl text-muted type-body-lg">{cta.text}</p>}
          {cta.buttonLabel && (
            <Magnetic>
              {cta.buttonHref ? (
                <Button asChild size="lg">
                  <Link href={cta.buttonHref} prefetch={false}>
                    {cta.buttonLabel}
                  </Link>
                </Button>
              ) : (
                <WhatsAppButton
                  size="lg"
                  href={whatsappLink('Hi Shamim Autos, I need a part today for my car: ')}
                >
                  {cta.buttonLabel}
                </WhatsAppButton>
              )}
            </Magnetic>
          )}
        </Reveal>
        <Reveal
          index={1}
          className="grid gap-5 rounded-card border border-line-strong bg-carbon/80 p-5 shadow-overlay sm:p-7"
        >
          <h3 className="type-h4">Start with your car</h3>
          <VehicleFinder size="compact" goToShop label="Start with your car" />
        </Reveal>
      </div>
    </section>
  );
}
