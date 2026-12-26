import { slugify } from '../src/lib/utils';

/** Which studio picture (scripts/studio, saved by `pnpm demo:pictures`) shows each demo product. First match wins. */
const PICTURES: [words: string, picture: string][] = [
  ['spark-plug', 'spark-plug'],
  ['timing-belt', 'timing-kit'],
  ['engine-mounting', 'engine-mount'],
  ['5w-30', 'oil-5w30'],
  ['0w-20', 'oil-0w20'],
  ['20w-50', 'oil-20w50'],
  ['cvt-transmission', 'cvt-fluid'],
  ['brake-fluid', 'brake-fluid'],
  ['oil-filter', 'oil-filter'],
  ['air-filter', 'air-filter'],
  ['cabin-filter', 'cabin-filter'],
  ['brake-pads', 'brake-pads'],
  ['brake-shoe', 'brake-shoes'],
  ['brake-disc', 'brake-disc'],
  ['shock-absorber', 'shock-absorber'],
  ['lower-arm', 'lower-arm'],
  ['stabiliser-link', 'steering-links'],
  ['tie-rod', 'steering-links'],
  ['oxygen-sensor', 'sensor'],
  ['battery', 'battery'],
  ['ignition-coil', 'ignition-coil'],
  ['speed-sensor', 'speed-sensor'],
  ['radiator', 'radiator'],
  ['water-pump', 'water-pump'],
  ['coolant', 'coolant'],
  ['clutch-kit', 'clutch'],
  ['cv-joint', 'cv-boot'],
  ['fuel-pump', 'fuel-pump'],
  ['injector-cleaner', 'injector-cleaner'],
  ['exhaust-tip', 'exhaust-tip'],
  ['side-mirror', 'mirror'],
  ['front-bumper', 'bumper'],
  ['wiper', 'wipers'],
  ['wheel-spacer', 'spacer'],
  ['gear-knob', 'gear-knob'],
  ['fog-lamp', 'fog-lamps'],
  ['led-headlight', 'led-bulbs'],
  ['ambient-light', 'ambient-kit'],
  ['drl-strip', 'drl'],
  ['air-mesh-seat', 'seat-covers-mesh'],
  ['seat-cover', 'seat-covers'],
  ['steering-cover', 'steering-cover'],
  ['floor-mat', 'floor-mats'],
  ['trim-kit', 'trim-kit'],
  ['perfume', 'perfume'],
  ['front-lip', 'front-lip'],
  ['boot-spoiler', 'spoiler'],
  ['door-visor', 'visors'],
  ['vinyl-wrap', 'vinyl-wrap'],
  ['android-panel', 'android-panel'],
  ['reverse-camera', 'camera'],
  ['dashcam', 'dashcam'],
  ['alloy-rim', 'alloy-rims'],
  ['wax', 'wax'],
];

/** The two pictures the studio takes of a part: the whole part, then a close-up. */
export const studioPictures = (picture: string) =>
  [1, 2].map((view) => `/placeholders/products/${picture}-${view}.webp`);

/** The pictures of a demo product, found by its name. */
export function demoPictures(name: string) {
  const slug = slugify(name);
  const found = PICTURES.find(([words]) => slug.includes(words));
  if (!found)
    throw new Error(`No studio picture for the demo product "${name}". Add one to demo-pictures.ts.`);
  return studioPictures(found[1]);
}
