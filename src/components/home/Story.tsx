import Image from '@/components/ui/image';
import { BLUR } from '@/lib/blur';
import type { HomeContent } from '@/lib/content';
import { Counters } from './Counters';
import { Reveal } from '@/components/motion/Reveal';

/** Who we are in three lines, and the shop's numbers. Until staff enter numbers, a picture takes their place. */
export function Story({
  story,
  counters,
}: {
  story: HomeContent['story'];
  counters: HomeContent['counters'];
}) {
  const lines = story.lines.filter(Boolean);
  if (!story.title && !counters.length) return null;
  return (
    <section aria-label="Why Shamim Autos" className="border-y border-line bg-surface texture-carbon">
      <div className="container-page grid gap-12 py-section lg:grid-cols-2 lg:items-center lg:gap-20">
        {story.title && (
          <div className="grid gap-8">
            <Reveal as="h2" className="text-chrome type-display-lg">
              {story.title}
            </Reveal>
            <div className="grid gap-4">
              {lines.map((line, index) => (
                <Reveal
                  as="p"
                  key={index}
                  index={index + 1}
                  className="max-w-xl border-l-2 border-neon pl-5 type-body-lg"
                >
                  {line}
                </Reveal>
              ))}
            </div>
          </div>
        )}
        {counters.length > 0 ? (
          <Counters items={counters} />
        ) : (
          <Reveal>
            <Image
              src="/brand/story.webp"
              alt=""
              width={1400}
              height={1050}
              {...BLUR}
              sizes="(min-width: 1024px) 46vw, 94vw"
              className="w-full rounded-card"
            />
          </Reveal>
        )}
      </div>
    </section>
  );
}
