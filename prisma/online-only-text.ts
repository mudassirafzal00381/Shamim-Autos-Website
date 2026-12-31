import type { RichNode } from '../src/lib/rich-text';

// The shop sells online only since December 2026: no workshop bookings, oil changes or lathe jobs. These are
// the words that changed. The seed writes the new ones; prisma/online-only.ts swaps them in a database that was
// filled before. A text that staff have rewritten matches nothing here, so it is never touched.

/** Old text → new text. Rich text is compared line by line, without its bold and links. */
export const TEXT: [before: string, after: string][] = [
  // Home page
  [
    'Spare parts, oils and car styling, delivered across Pakistan. Or fitted at our own workshop.',
    'Spare parts, oils and car styling. Pick your car, order online, and we deliver across Pakistan.',
  ],
  ['Every part and accessory, sorted like a workshop.', 'Every part and accessory, on its own shelf.'],
  ['Fitted in our workshop. Drag to compare.', 'Same car, new look. Drag to compare.'],
  ['We sell the part, and we fit it.', 'Pick your car once. See what fits.'],
  [
    'Nothing on the shelf? We make it on our own lathe.',
    'Spare parts on one side, styling on the other. One cart.',
  ],
  // About page
  ['Parts. Style. Workshop. One name.', 'Parts. Style. One name.'],
  [
    'Shamim Autos & Decoration supplies the parts, the oils and the styling, and has the workshop to fit them.',
    'Shamim Autos & Decoration sells the parts, the oils and the styling, and sends them all over Pakistan.',
  ],
  [
    'Most shops sell you a part and wish you luck. We fit it too.\n\nSpare parts on one side. Lights, interiors and wraps on the other. One counter for both.',
    'Spare parts on one side. Lights, interiors and wraps on the other. One shop for both.\n\nTell us the car, and every product says whether it fits.',
  ],
  ['When the part no longer exists', 'When you are not sure'],
  [
    'Some parts are on no shelf. That is what the lathe is for. Bring the old piece. We turn a new one, skim what is worn, or tell you it is not worth saving.',
    'Send a photo of the old part on WhatsApp, or the number stamped on it. We check it before you order.',
  ],
  [
    'Order online and we send it by courier. Close by? Collect it, or book a time and drive home with it fitted.',
    'Order online and we send it by courier. Close by? Choose store pickup and collect it.',
  ],
  ['Fitted in-house', 'All over Pakistan'],
  [
    'Oil, lathe work and installation stay under our roof.',
    'By courier to your door, with Cash on Delivery.',
  ],
  ['Inside the workshop', 'Up close'],
  ['Sample: the first lathe', 'Sample: a bigger shop'],
  ['Lathe and machining', 'Packing and delivery'],
  ['Installation', 'Car styling'],
  // Page headings
  ['The counter, the lathe and the parts on the shelf.', 'The counter, the shelves and the parts on them.'],
  ['Short, practical advice, straight from the workshop.', 'Short, practical advice for your car.'],
  // Policies
  ['Parts machined or made to order for you.', 'Parts made to order for you.'],
  [
    'Parts that have been fitted, opened oils and fluids, and parts machined to order. The returns policy has the full list.',
    'Parts that have been fitted, opened oils and fluids, and parts made to order. The returns policy has the full list.',
  ],
  [
    "**Bookings, quotes and messages:** what you write, your car's details and any photos you attach.",
    "**Messages and reviews:** what you write, your car's details and any photos you attach.",
  ],
  ['To deliver orders, do the work you booked, and answer you.', 'To deliver orders and answer you.'],
  [
    'To contact you about your order or booking by phone, WhatsApp or email.',
    'To contact you about your order by phone, WhatsApp or email.',
  ],
  [
    'These terms apply when you use this website, buy from us or book our workshop.',
    'These terms apply when you use this website or buy from us.',
  ],
  // Car care tips
  [
    "Your owner's manual lists one or two grades, such as 5W-30 or 0W-20. That is your answer. The oil cap often shows it too. No manual? Use our [oil change page](/services/oil-change) or ask us with your make, model and year.",
    "Your owner's manual lists one or two grades, such as 5W-30 or 0W-20. That is your answer. The oil cap often shows it too. No manual? [Ask us](/contact) with your make, model and year.",
  ],
  [
    'Vibration through the pedal often means an uneven disc. It can often be skimmed true again on a lathe, as long as it stays above its minimum thickness. That is one of our [turning jobs](/services/turning).',
    'Vibration through the pedal often means an uneven disc. Have it measured. If it is below its minimum thickness, replace [the discs](/shop/spare-parts/brake-system) in pairs.',
  ],
  [
    'Want it done in one visit? [Book an installation](/services/decoration) and we fit and aim them for you.',
    'Ready to choose? See the [lighting](/shop/decoration/lighting) that fits your car.',
  ],
  [
    'Do not throw it away until the new one is fitted. If the part is no longer sold, the old one is the pattern we need to [make a new one](/services/turning).',
    'Do not throw it away until the new one is fitted. Its number and its shape are the surest way to compare.',
  ],
  // Category pages
  [
    'Car decoration from Shamim Autos: LED headlights and fog lamps, seat covers and floor mats, spoilers and chrome trims, Android panels, dashcams, rims and car care. Many items are made for one model, so add your car first. Perfumes and polish fit every car. Our workshop installs what we sell: buy the part and book the fitting together.',
    'Car decoration from Shamim Autos: LED headlights and fog lamps, seat covers and floor mats, spoilers and chrome trims, Android panels, dashcams, rims and car care. Many items are made for one model, so add your car first. Perfumes and polish fit every car.',
  ],
  ['Made and machined on our own lathe.', 'Bushes, spacers and pulleys, machined to size.'],
  [
    'Spacers, bushes, custom fittings: our lathe makes and repairs what is hard to find. Send a photo of the old part on WhatsApp for a quote.',
    'Compare the size with your old part before you order. Not sure? Send a photo of it next to a ruler on WhatsApp.',
  ],
  [
    'LED headlights, fog lamps, DRLs and ambient lights, fitted at our workshop.',
    'LED headlights, fog lamps, DRLs and ambient lights for a sharper drive at night.',
  ],
  // Gallery samples
  ['A shaft on the lathe', 'A shaft, up close'],
  ['Alloy rims, ready to fit', 'Alloy rims, up close'],
  ['Ambient lights, tested before fitting', 'Ambient lights, switched on'],
];

/** Endings taken off longer category texts. */
export const ENDINGS: [before: string, after: string][] = [
  [' Buy the oil here, or book an oil change at our workshop.', ''],
  [' Our workshop installs it.', ''],
  [' Our workshop fits spoilers, visors and wraps.', ' Not sure what fits yours? Ask on WhatsApp.'],
  [' Our workshop installs them, wiring included.', ' Check the frame and the plug before you order.'],
  [' Unsure? Our workshop can inspect your brakes.', ' Unsure? Send a photo on WhatsApp.'],
];

/** Policy sections that are gone, by their heading. */
export const DROPPED_SECTIONS = ['Work done at our workshop', 'Workshop bookings'];

/** The trust strip's fourth promise. */
export const FITTING_PROMISE = { icon: 'fitting', title: 'Expert fitting', text: 'At our own workshop.' };
export const ASK_PROMISE = {
  icon: 'support',
  title: 'Ask before you buy',
  text: 'Send a photo on WhatsApp.',
};

const plain = (line: string) => line.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const swaps = new Map(TEXT.map(([before, after]) => [plain(before), after]));

/** One plain text, such as a category description. */
export function onlineText(text: string): string {
  const swap = swaps.get(text);
  if (swap !== undefined) return plain(swap);
  return ENDINGS.reduce(
    (result, [before, after]) =>
      result.endsWith(before) ? result.slice(0, -before.length) + after : result.replace(before, after),
    text,
  );
}

/** Every text inside a content block, whatever its shape. */
export function onlineData<T>(value: T): T {
  if (typeof value === 'string') return onlineText(value) as T;
  if (Array.isArray(value)) return value.map(onlineData) as T;
  if (value === null || typeof value !== 'object') return value;
  const item = value as Record<string, unknown>;
  if (item.title === FITTING_PROMISE.title && item.text === FITTING_PROMISE.text) return ASK_PROMISE as T;
  const next = Object.fromEntries(Object.entries(item).map(([key, inner]) => [key, onlineData(inner)]));
  if (item.icon === 'fitting' && item.title === 'Fitted in-house') next.icon = 'delivery';
  return next as T;
}

const textOf = (node: RichNode): string => node.text ?? (node.content ?? []).map(textOf).join('');

/** An article or policy. `inline` turns a line with links into nodes, as the seed does. */
export function onlineArticle(doc: RichNode, inline: (line: string) => RichNode[]): RichNode {
  const walk = (node: RichNode): RichNode => {
    if (node.type === 'paragraph') {
      const swap = swaps.get(textOf(node));
      return swap === undefined ? node : { ...node, content: inline(swap) };
    }
    return node.content ? { ...node, content: node.content.map(walk) } : node;
  };
  let dropping = false;
  const kept = (doc.content ?? []).filter((node) => {
    if (node.type === 'heading') dropping = DROPPED_SECTIONS.includes(textOf(node));
    return !dropping;
  });
  return { ...doc, content: kept.map(walk) };
}
