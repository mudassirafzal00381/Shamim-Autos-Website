# Performance and accessibility

Measured on 24 December 2026 with Lighthouse on the owner's laptop, against the production build and a local database with the sample shop. Each number is the middle of three runs (two for checkout with a cart). "Before" is the site at the end of Phase 10. Measure again on the live site: the distance to the database and real photos will change the numbers.

**Budget (from CLAUDE.md, mobile):** performance ≥ 90, accessibility ≥ 95, best practices ≥ 95, SEO 100, LCP under 2.5 s, CLS under 0.1, INP under 200 ms.

## Lighthouse, mobile (before → after)

<!-- mobile -->

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking time | JavaScript |
|---|---|---|---|---|---|---|---|---|
| Home | 98 → 99 | 100 → 100 | 100 → 100 | 100 → 100 | 1.2 s → 1.1 s | 0 → 0 | 131 ms → 61 ms | 298 KB → 227 KB |
| Shop | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 0.8 s → 0.8 s | 0 → 0 | 19 ms → 2 ms | 318 KB → 259 KB |
| Product | 99 → 100 | 100 → 100 | 100 → 100 | 69 → 69 | 1.1 s → 1.8 s | 0 → 0.04 | 48 ms → 0 ms | 314 KB → 257 KB |
| Checkout, empty cart | 96 → 100 | 100 → 100 | 100 → 100 | 69 → 69 | 2.9 s → 0.8 s | 0 → 0 | 23 ms → 1 ms | 326 KB → 231 KB |
| Checkout, with a cart | 100 → 100 | 100 → 100 | 100 → 100 | 69 → 69 | 0.8 s → 0.8 s | 0 → 0 | 8 ms → 10 ms | 326 KB → 342 KB |
| Service (oil change) | 99 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 1.1 s → 1.1 s | 0 → 0 | 69 ms → 0 ms | 339 KB → 278 KB |

<!-- /mobile -->

## Lighthouse, desktop (before → after)

<!-- desktop -->

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking time | JavaScript |
|---|---|---|---|---|---|---|---|---|
| Home | 97 → 99 | 100 → 100 | 100 → 100 | 100 → 100 | 0.6 s → 0.3 s | 0.018 → 0 | 107 ms → 25 ms | 342 KB → 267 KB |
| Shop | 99 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 0.7 s → 0.3 s | 0 → 0 | 52 ms → 5 ms | 356 KB → 291 KB |
| Product | 100 → 100 | 100 → 100 | 100 → 100 | 69 → 69 | 0.4 s → 0.3 s | 0.001 → 0.001 | 47 ms → 4 ms | 355 KB → 289 KB |
| Checkout, empty cart | 99 → 100 | 100 → 100 | 100 → 100 | 69 → 69 | 0.3 s → 0.3 s | 0.053 → 0.04 | 51 ms → 0 ms | 365 KB → 298 KB |
| Checkout, with a cart | 100 | 100 | 100 | 69 | 0.3 s | 0 | 18 ms | 379 KB |
| Service (oil change) | 100 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 0.4 s → 0.3 s | 0 → 0 | 17 ms → 55 ms | 358 KB → 291 KB |

<!-- /desktop -->

Measured again on 25 December 2026 (two runs on phones, one on computers), after the design review, the phone walkthrough and the bug hunt:

| Page | Phone | Main content | Computer | Main content |
|---|---|---|---|---|
| Home | 99 | 1.2 s | 98 | 0.5 s |
| Shop | 100 | 1.4 s | 99 | 0.4 s |
| Category (lighting) | 100 | 1.4 s | 97 | 0.7 s |
| Product | 100 | 1.3 s | 100 | 0.3 s |
| Checkout, empty cart | 100 | 0.8 s | 100 | 0.3 s |
| Service (oil change) | 100 | 1.2 s | 100 | 0.4 s |

Five main pages on phones, once more on 25 December 2026, before and after the layout jumps below were fixed. Every page was already inside the budget; the lowest single runs were not good enough.

| Page | Before (3 runs) | After (5 runs) | Largest jump before | After |
|---|---|---|---|---|
| Home | 100, 100, 100 | 100 every time | 0 (0.166 with a late font at 412 px) | 0 |
| Shop | 100, 100, 100 | 100 every time | 0 | 0 |
| Product | 98, 98, 100 | 100 every time | 0.083 | 0 |
| Checkout, empty cart | 93, 100, 100 | 100 every time | 0.165 | 0 |
| Service (oil change) | 100, 100, 100 | 100 every time | 0 | 0 |

- **Late fonts no longer move the page.** The stand-in for the label font was too wide, so a label wrapped and pushed the title, price and buttons. The stand-in for the large headlines was too narrow, so the home headline grew by a line. Both stand-ins now have the width of the real font. They use whatever the visitor has: Arial, Liberation Sans or Arimo (Linux), or Roboto (Android), each resized to match.
- **The footer always starts below the first screen**, so it cannot jump into view on a page that loads short.
- The test "nothing jumps when the fonts arrive late" in `catalogue.spec.ts` holds the fonts back and measures the movement, once as it is and once with Roboto and no Arial, like an Android phone.
- **SEO 69 on product and checkout is deliberate.** Checkout must never be in Google, and the measured product is a sample, which is kept out of Google too. The page being hidden is the only SEO point Lighthouse takes off. A real product does not carry that mark.
- INP needs real visitors, so Lighthouse cannot measure it. Blocking time is its closest stand-in. Read INP in PageSpeed Insights once the live site has traffic.
- Run it yourself: `npx lighthouse http://localhost:3100/ --throttling.cpuSlowdownMultiplier=1` (add `--preset=desktop` for computers). The multiplier is explained in CLAUDE.md.

## What changed

- **Validation code (Zod, 31 KB) left the first load.** Forms fetch it when somebody starts typing in them.
- **Links in the header and bottom bar no longer fetch the cart, wishlist and account pages in advance.** That used to add up to 100 KB after every page.
- **The checkout form loads on its own**, so an empty checkout page stays light. Its opening text is now part of the page, which brought the slow LCP down.
- **The main menu lost its library** and its large panel loads when it is first opened. Phones no longer receive the desktop filter column.
- **Product, service, blog and lookbook pages are stored** and refreshed when the admin changes something. What depends on the visitor (their car, their details) is filled in by the browser.
- **Pictures** come straight from Cloudinary at the right width and format (`f_auto`, `q_auto`), videos in several sizes. Only the main picture and the fonts are preloaded.
- GSAP, Lenis, the 3D wheel, charts and the text editor were already loaded only where they are used.
- **Dependencies:** none of the installed packages is unused, so none was removed.

## JavaScript per page

KB compressed, when the page has loaded and then after it has been idle (which includes what is fetched in advance).

| Page, on a phone | Loaded | After idle |
|---|---|---|
| Home | 213 → 213 | 289 → 213 |
| Shop | 226 → 227 | 318 → 241 |
| Product | 225 → 225 | 313 → 240 |
| Checkout, empty | 306 → 201 | 321 → 216 |
| Service (oil change) | 276 → 243 | 338 → 259 |
| Questions | 200 → 200 | 291 → 214 |

About 124 KB of every page is React and Next themselves. The next largest parts are React Hook Form (17 KB, form pages), dialogs (11 KB), search and pop-overs (11 KB, on demand) and Tailwind Merge (9 KB).

`pnpm analyze` opens the bundle analyser that is built into Next. The brief named `@next/bundle-analyzer`, but that one only works with webpack and this project builds with Turbopack.

## Database

Timed on a test copy with 5,060 products, 20,000 orders and 8,000 reviews.

| Query | Before | After |
|---|---|---|
| Shop list | 257 ms | 151 ms |
| Shop list for one car | 189 ms | 89 ms |
| Filter counts | 233 ms | 32 ms |
| Filter counts for one car | 116 ms | 18 ms |
| Search "brake pads" | 1,727 ms | 179 ms |
| Search with a spelling mistake | 1,291 ms | 772 ms |
| Suggestions while typing | 389 ms | 179 ms |
| Admin: orders | 176 ms | 22 ms |
| Admin: searching orders | 126 ms | 56 ms |
| Admin: stock history | 96 ms | 45 ms |
| Admin: a year of reports | 301 ms | 215 ms |

Common shop lists and filter counts are also stored, so most visitors don't wait for these at all. A search with a spelling mistake is still the slowest, because it compares against every product; it only runs when nothing matches as typed.

- Ten indexes added (`20261226100000_speed_indexes`).
- No page asks the database once per row (N+1).
- Every list that can grow has pages. Added now: admin articles, lookbook, gallery and coupons, and the customer's orders and bookings. The product export reads 500 at a time.

## Accessibility (WCAG 2.1 AA)

| Checked | Result |
|---|---|
| Keyboard | Everything can be reached, with a visible ring. The first Tab offers "Skip to content". Panels keep the keyboard inside, Escape closes them. **Fixed:** closing a panel now returns to the button that opened it. |
| Forms | **Fixed:** a form with mistakes goes to the first wrong field, not the last. Messages are tied to their field and read out. |
| Cart | **Added:** changes to the cart are announced to screen readers. |
| Contrast, dark theme | All pass: lime on black 14.4, grey on carbon 7.5, chrome headings 8.5 or more, white on the red badge 5.2 |
| Contrast, light theme | **Fixed:** green text on the hover colour was 4.45; the green is now `#2C770A` |
| Finger size | **Fixed:** small buttons, filters, breadcrumbs, footer and card links are now at least 44 px |
| Text | Reading text 16 px, labels at least 12 px, no sideways scroll at 360 px |
| Reduced motion | Every animation has a fallback ([MOTION.md](MOTION.md)). **Fixed:** scrolls started by a script now jump. |
| axe | No faults on the pages and open panels that are tested |

`tests/e2e/accessibility.spec.ts` checks these again on every run.
