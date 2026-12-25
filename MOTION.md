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

**Reduced motion, in general.** One rule at the end of `motion.css` cuts every CSS animation and transition to 1 ms, one time, with no delay: things change state at once and never travel. Script movements ask `calmMotion()` first and don't start. "Off" below means the element is simply in its final place. Scrolls started by a script use `scrollBehavior()`, which jumps instead of gliding, because browsers do not calm those down themselves.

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
| Magnetic pull, up to 8 px | 3 buttons: home hero, home closing band, "Add to cart" on the product page; computers with a mouse | 400 ms | off |
| Card lifts 4 px, lime edge glows | products, blog posts, lookbook, services, kinds of work | 250 ms | instant |
| Picture zooms 3 to 6% | the same cards | 700 ms, services 2.4 s | instant |
| Focus ring closes in | everything that takes keyboard focus | 250 ms | ring appears at once |
| Category tiles lean to the mouse | home | 400 ms | off |

## Cart, wishlist, feedback

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Product picture flies to the cart, icon bounces | every "Add to cart" | 700 + 400 ms; the drawer starts to open after 300 ms, so nobody waits for the flight | off (also with Save-Data); the drawer opens at once |
| Cart count turns over | header, bottom nav | 400 ms | instant |
| Drawers and dialogs slide or pop in | cart, menus, filters, search | 250 to 400 ms | instant |
| Heart pops with 6 particles | wishlist buttons | 400 / 600 ms | instant |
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
| Order and booking confirmation: ring and tick draw | thank-you pages | 1.8 s | shown drawn |

## Loading

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Carbon placeholder with a passing lime light | shop results and filters, related products, cart, checkout, wishlist, compare, Oil Finder, free times, account, admin | 1.6 s, repeats | stands still |
| Thin line on the tapped product card | product cards | while loading | stands still |
| Pictures sharpen from a blurred preview | product, category, blog, home pictures | browser default | same; no movement |

"Was this helpful?" votes, the wishlist, compare and cart quantities change on screen at once and are put right if the server disagrees. Orders, payments and bookings always wait for the server.

## Scrolling and the home page

| Animation | Where | Duration | Reduced motion |
|---|---|---|---|
| Section fades in and rises 24 px, once | home, services, product details, lookbook, blog, about, questions. Never on the first screen, so it doesn't delay the page | 700 ms, 70 ms between neighbours | off |
| Hero picture and floor scroll slower than the page | home and service heroes, computers with a mouse | follows the scroll | off |
| Hero: words, slashes, car outline, headlight sweep | home | 3.2 s in all | finished picture |
| Pinned scroll story, smooth scrolling | home, large screens | follows the scroll | plain cards, normal scrolling |
| Moving brand rows, light streaks, service loops | home | 40 s / 11 s / video | stand still |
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
