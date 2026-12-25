import Image from '@/components/ui/image';
import { CarLine } from '@/components/brand/CarLine';

/**
 * The first second of a visit: the car draws, the logo lights up, the page opens. The script in <head>
 * (src/lib/preferences.ts) decides before the first paint whether it runs; otherwise it is never displayed.
 */
export const Intro = () => (
  <div aria-hidden className="intro surface-dark">
    <div className="relative w-[min(72vw,440px)]">
      <CarLine className="intro-car absolute inset-x-[10%] top-0 w-4/5 overflow-visible" strokeWidth={4} />
      {/* Lazy, so it is not downloaded on visits that skip the intro. */}
      <Image
        src="/brand/logo-full.png"
        alt=""
        width={1564}
        height={430}
        sizes="440px"
        loading="lazy"
        className="intro-logo h-auto w-full"
      />
    </div>
  </div>
);
