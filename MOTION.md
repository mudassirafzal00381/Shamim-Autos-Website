# Motion audit

Every animation on the site, where it is, how long it takes, and what happens for people who ask for less motion.

**The system.** Durations and easings are tokens in `src/styles/tokens.css`, repeated for scripts in `src/lib/motion` (a unit test keeps the two equal). CSS animations live in `src/styles/motion.css` and `home.css`; movements started from a script are the variants in `src/lib/motion/variants.ts`, played with `play()`.

| Token | Value | For |
|---|---|---|
| `fast` | 150 ms | presses, small feedback |
| `base` | 250 ms | hovers, small things arriving |
| `page` | 300 ms | new page content |
| `slow` | 400 ms | numbers, ticks, shakes, large panels |
| `slower` | 700 ms | scroll reveals, light sweeps, the cart flight |
| `ease-out-expo` | `0.16, 1, 0.3, 1` | arriving (default) |
| `ease-in-out` | `0.65, 0, 0.35, 1` | travelling, drawing |
| `ease-spring` | `0.34, 1.35, 0.5, 1` | settling: tabs, switches, cards and buttons that let go |

**Reduced motion, in general.** One rule at the end of `motion.css` cuts every CSS animation and transition to 1 ms, one time, with no delay: things change state at once and never travel. Script movements ask `calmMotion()` first and don't start. "Off" below means the element is simply in its final place. Scrolls started by a script use `scrollBehavior()`, which jumps instead of gliding, because browsers do not calm those down themselves.

## The ten shared interactions

Each is one component or utility, so it is the same everywhere. None moves the layout. "Off" and "instant" are for reduced motion.

| Interaction | Built with | Where | Why there | Reduced motion |
|---|---|---|---|---|
| Search expand | `SearchPalette`, `.search-sheet` | search in the header and the bottom nav | shows where the search came from; the cross clears, Cancel or Esc closes | instant |
| Skeleton handoff | `Handoff`, `Arrive`, `CardSkeleton` | shop results after a filter, cart, checkout, wishlist, compare | the content takes the place of its own outline, without a flash or a jump | instant swap |
| Tab pill glide | `GlidePill` | Spare parts / Decoration, grid or list, account menu, lookbook and gallery filters, filters in the admin | shows from where to where the choice went | appears in place |
| Toggle squash | `Switch`, `squash` | every switch: product form, coupons, payment settings, home editor, settings | confirms a small tap | instant |
| Origin-aware menu | `menu-motion` | Shop menu, select lists, city search, tooltips, alerts and profile menus in the admin | ties the menu to the button that opened it | instant |
| Magnetic button | `Magnetic` | home hero, vehicle finder, home closing band, "Add to cart" on the product page, cart checkout; computers with a mouse | only the one main action of a screen | off |
| Button to progress | `Button` `loading` and `done`, `useFlash` | "Place order", "Add to cart", contact, reviews, sign-in, account and admin forms | the answer appears where the finger is | instant swap |
| Velocity tilt | `PointerTilt`, `.tilt` | product cards, home category tiles; computers with a mouse | makes the picture feel like an object; at most 5 degrees | off |
| Hold to confirm | `HoldButton` | delete, cancel order, switch off or reset a staff member, remove a saved address | 0.9 s of holding replaces a pop-up question; a short press only explains. Works with Enter and Space; screen readers get a question | the bar stands still, the time stays |
| Liquid heart | `LiquidHeart` | every wishlist button | the one playful moment, on the thing people like | full or empty at once |

## Navigation

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Content fades in and rises 12 px | every page change, shop and admin; header, footer and bottom nav stand still | 300 ms | off |
| Lime progress bar, 2 px | top of the screen from the tap until the new page arrives, after a 120 ms wait | as long as loading takes, then 400 ms to finish | bar appears and disappears without moving |
| First-visit intro: car line draws, logo fades in, page opens | first store page of a session | 1 s at most; any click or key ends it | never shown (also off with Save-Data) |
| Header shrinks on scroll | all store pages | 250 ms | instant |
| Bottom nav: indicator slides, icon pops, item shrinks to 90% when pressed | phones | 250 / 400 / 150 ms | instant |

## Buttons and cards

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Light sweep on hover | filled, outlined and WhatsApp buttons | 700 ms | instant, not visible |
| Press to 97% | all buttons | 150 ms | instant |
| Label shrinks into the spinner | buttons that are loading | 250 ms | instant swap; the spinner stands still |
| Magnetic pull, up to 8 px, springs back | see the table above | 400 ms | off |
| Card lifts 4 px, lime edge glows | products, blog posts, lookbook | 250 ms | instant |
| Picture zooms 3 to 6% | the same cards | 700 ms | instant |
| Focus ring closes in | everything that takes keyboard focus | 250 ms | ring appears at once |
| Cards lean with the speed of the mouse | product cards, home category tiles | 400 ms to spring back | off |

## Cart, wishlist, feedback

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Product picture flies to the cart, icon bounces | every "Add to cart" | 700 + 400 ms; the drawer starts to open after 300 ms, so nobody waits for the flight | off (also with Save-Data); the drawer opens at once |
| Cart count turns over | header, bottom nav | 400 ms | instant |
| Drawers and dialogs slide or pop in | cart, menus, filters, search | 250 to 400 ms | instant |
| Heart fills like a liquid with a small bounce and 6 particles; empties again | wishlist buttons | 600 / 400 ms | instant |
| Copy icon turns into a drawn tick | account numbers, order numbers, share link, staff password | 250 + 400 ms | instant swap |
| WhatsApp button slides in while scrolling up and away while scrolling down | shop pages, phones only | about 250 ms | instant |
| Toast slides in, tick draws | whole site; carbon with a lime edge, red for errors | about 400 ms | instant |
| Rolling digits | cart totals, line totals, quantities, the product page price | 400 ms + 35 ms per digit | instant |

## Forms

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Label moves up when the field is used | all store fields with a label (the admin keeps compact labels above) | 150 ms | instant |
| Field shakes | a field that is not accepted, and again on each send | 400 ms | off; the red border and message remain |
| Message pops in, success tick draws | under forms | 250 / 400 ms | instant |
| Order confirmation: ring and tick draw | thank-you pages | 1.8 s | shown drawn |

## Loading

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Carbon placeholder with a passing lime light | shop results and filters, related products, cart, checkout, wishlist, compare, account, admin | 1.6 s, repeats | stands still |
| Thin line on the tapped product card | product cards | while loading | stands still |
| Pictures sharpen from a blurred preview | product, category, blog, home pictures | browser default | same; no movement |

"Was this helpful?" votes, the wishlist, compare and cart quantities change on screen at once and are put right if the server disagrees. Orders and payments always wait for the server.

## Scrolling and the home page

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Section fades in and rises 24 px, once | home, product details, lookbook, blog, about, questions. Never on the first screen, so it doesn't delay the page | 700 ms, 70 ms between neighbours | off |
| Hero picture and floor scroll slower than the page | home hero, computers with a mouse | follows the scroll | off |
| Hero: words, slashes, car outline, headlight sweep | home | 3.2 s in all | finished picture |
| The car speeds off to the right, comes in again from behind and stops where it stood | home hero, once each time another car is chosen (make, model and year) | 2 s | stands still |
| Pinned scroll story, smooth scrolling | home, large screens | follows the scroll | plain cards, normal scrolling |
| Moving brand rows, light streaks | home | 40 s / 11 s | stand still |
| Counters count up | home | 1.6 s | final number |
| Timeline line draws down to the milestone you are reading | about | follows the scroll | finished line |
| Filtered pictures pop in, 40 ms apart | lookbook, gallery | 7 steps at most | appear at once |

## Error pages

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| The car squats, drives off the screen and leaves its slipstream | page not found | 1.6 s after 0.7 s | car and trails stand still |
| The car turns over twice and stays | something went wrong | 1.6 s | stands still |

## 3D

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Chrome alloy rim turns and leans to the mouse | top of Wheels & Rims, computers with a mouse, 1024 px and wider | one turn in 18 s | a still picture of the rim |

It loads after the page is finished, pauses off screen, and goes back to the picture if the computer has fewer than 4 processor cores or 4 GB of memory, has no graphics acceleration, or draws fewer than 40 frames a second.
