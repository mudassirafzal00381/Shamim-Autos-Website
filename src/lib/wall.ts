/** The layout for walls of pictures: rows of two, one wide and one narrow, swapping sides. Never a gap. */
export const WALL_GRID = 'grid gap-4 sm:grid-cols-12 lg:gap-6';

/** How many of the twelve columns a picture takes. An odd one at the end gets a row of its own. */
export const wallCell = (index: number, count: number) =>
  index === count - 1 && index % 2 === 0
    ? 'sm:col-span-12'
    : index % 4 === 0 || index % 4 === 3
      ? 'sm:col-span-7'
      : 'sm:col-span-5';

/** Both pictures of a row are equally tall, so every row ends on one line. */
export const wallHeight = (index: number, count: number) =>
  index === count - 1 && index % 2 === 0
    ? 'aspect-[4/3] sm:aspect-auto sm:h-80 lg:h-[30rem]'
    : 'aspect-[4/3] sm:aspect-auto sm:h-72 lg:h-[26rem]';
