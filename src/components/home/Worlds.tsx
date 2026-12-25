import { ArrowRight } from 'lucide-react';
import Image from '@/components/ui/image';
import { BLUR } from '@/lib/blur';
import Link from 'next/link';
import type { TreeNode } from '@/lib/category-tree';
import type { HomeContent } from '@/lib/content';
import { cn } from '@/lib/utils';

type Panel = HomeContent['worlds']['parts'] & { department?: TreeNode };

/**
 * Two worlds side by side, cut by the logo's forward slash. On desktops the panel under the pointer opens to
 * 60%: the right one slides over the left with a transform, so nothing is laid out again.
 */
export function Worlds({ worlds, tree }: { worlds: HomeContent['worlds']; tree: TreeNode[] }) {
  const find = (path: string) => tree.find((node) => node.path === path);
  return (
    <section
      aria-label="Shop by world"
      className="worlds surface-dark relative isolate grid gap-3 overflow-hidden !bg-void max-lg:p-4 lg:h-[min(76svh,44rem)]"
    >
      <WorldPanel
        {...worlds.parts}
        department={find('spare-parts')}
        picture="/brand/world-parts.webp"
        className="world-base lg:absolute lg:inset-y-0 lg:left-0 lg:w-[66%]"
      />
      <WorldPanel
        {...worlds.decoration}
        department={find('decoration')}
        picture="/brand/world-decoration.webp"
        className="world-top lg:absolute lg:inset-y-0 lg:right-0 lg:w-[60%]"
        inner="lg:pl-[11%]"
      />
    </section>
  );
}

function WorldPanel({
  title,
  text,
  imageUrl,
  department,
  picture,
  className,
  inner,
}: Panel & { picture: string; className: string; inner?: string }) {
  if (!department) return null;
  return (
    <div
      className={cn(
        'world relative isolate flex min-h-[30rem] flex-col justify-end overflow-hidden bg-carbon max-lg:rounded-card max-lg:border max-lg:border-line lg:min-h-0',
        className,
      )}
    >
      <div className="world-art absolute inset-0 -z-10">
        <Image
          // Staff can put their own photo here. Until then the shop has a picture of its own.
          src={imageUrl || picture}
          alt=""
          fill
          {...BLUR}
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-void via-void/55 via-35% to-transparent to-65%" />
      <div
        className={cn(
          'pointer-events-none grid gap-5 p-6 sm:p-10 lg:px-[max(var(--space-gutter),calc((100vw-1440px)/2+48px))] lg:pb-14 [&_a]:pointer-events-auto',
          inner,
        )}
      >
        <div className="grid gap-2">
          <h2 className="text-chrome type-display-lg uppercase lg:text-[clamp(2.5rem,4.15vw,3.75rem)]">
            <Link
              href={`/shop/${department.path}`}
              prefetch={false}
              className="after:absolute after:inset-0 after:-z-[5] focus-visible:outline-offset-8"
            >
              {title}
            </Link>
          </h2>
          {text && <p className="text-white/80 type-body-lg">{text}</p>}
        </div>
        <ul className="grid max-w-md grid-cols-2 gap-x-6 lg:max-w-[min(28rem,27vw)]">
          {department.children.slice(0, 4).map((child) => (
            <li key={child.path} className="border-t border-white/20">
              <Link
                href={`/shop/${child.path}`}
                prefetch={false}
                className="group/link flex min-h-11 items-center justify-between gap-2 text-white/90 transition-colors type-small hover:text-neon"
              >
                {child.name}
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-neon transition-transform duration-base group-hover/link:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
