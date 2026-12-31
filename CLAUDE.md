# Shamim Autos & Decoration: project memory

Custom-coded, premium e-commerce website with a full admin panel. No WordPress, no page builders, no templates.

Work as a senior full-stack engineer, senior product designer and motion designer together.

Read this file first in every session. Then read [PROGRESS.md](PROGRESS.md) for what is done and [PLAN.md](PLAN.md) for structure, schema and routes.

## Business

- **Name:** Shamim Autos & Decoration (short: Shamim Autos)
- **Sells:** car spare parts, oils & lubricants, car decoration & accessories (lighting, interior, exterior styling)
- **Sells online only** (owner's decision, December 2026): no workshop services, bookings, installation or quote requests anywhere on the site or in the admin. Oils are products. The database tables of the old services are kept but not used.
- **Phone / WhatsApp:** 0323-6011476 (international `+923236011476`, link `https://wa.me/923236011476`)
- **Country:** Pakistan
- **Currency:** PKR, shown as `Rs 12,500`
- **Language:** English only
- **Delivery:** all over Pakistan by courier, plus store pickup
- **Payments:**
  - Cash on Delivery
  - JazzCash / EasyPaisa (manual: show account details, customer uploads a screenshot)
  - Bank transfer (show IBAN, customer uploads a receipt)
- **Customers:** car owners, enthusiasts who want to style their car, and mechanics/workshops buying regularly. Most visitors use mobile phones on 4G.

## Brand identity (taken from the logo)

**Mood:** bold, fast, modern, motorsport-meets-luxury. Premium and confident, never cheap or cluttered.

### Colour tokens

Values marked "logo" were sampled from the logo file. The others come from the brief or were derived for contrast.

| Token | Value | Source | Use |
|---|---|---|---|
| `void` | `#050607` | brief | Page background. The logo's own black is pure `#000000`. |
| `carbon` | `#0E1012` | brief | Surfaces |
| `graphite` | `#1A1D21` | brief | Cards, raised surfaces |
| `neon` | `#90F20D` | logo, median of the "AUTOS" letters | Primary accent: CTAs, highlights, active states, glows. Never for large body text blocks. |
| `neon-light` | `#C4FF24` | logo, top of "AUTOS" | Gradient start, hover |
| `neon-deep` | `#4BDF01` | logo, bottom of "AUTOS" and the speed lines | Gradient end, pressed |
| `chrome-light` | `#FFFFFF` | logo, top of "SHAMIM" | Chrome gradient start |
| `chrome-mid` | `#C2C3C9` | logo, darkest band of "SHAMIM" | Chrome gradient middle |
| `chrome-end` | `#DFDFE2` | logo, bottom of "SHAMIM" | Chrome gradient end |
| `signal` | `#EE0708` | logo, median of the car stripe | Use VERY sparingly: sale badges, errors, and the small touches below |
| `signal-fill` | `#DB0607` | derived | Red background behind white text. The logo red just misses the contrast minimum (4.497:1). |
| `signal-text` | `#FF5A5A` | derived | Small red text on dark surfaces |
| `text` | `#F2F4F5` | brief | Primary text |
| `text-muted` | `#9BA3AB` | brief | Secondary text |
| `warn-ink` | `#FFB020` dark, `#8A5300` light | derived | Amber "Check fitment" text and icons. Only for warnings, never decoration. |

Gradients, both vertical as in the logo:

- **Neon:** `#C4FF24` → `#90F20D` → `#4BDF01`
- **Chrome:** `#FFFFFF` → `#C2C3C9` at about 60% → `#DFDFE2`. Use for premium headings and metallic details.

Red touches (owner's wish, December 2026): the stripe on the car drawing (`CarStripe`), one thin line in `SpeedLines`, the start of the line under the active menu item, the cut between the two worlds on the home page, and the start of the footer's top line. Always thin or fading, never on buttons, text, icons or prices. One per view is enough.

Contrast rules (measured):

- Text on a neon button is `void`, never white (14.4:1 against 1.4:1).
- `signal` is only 3.8:1 on `graphite`, so small error text uses `signal-text` (5.5:1).

### Themes

- Dark is the default and the hero of the brand. Light exists as an option.
- Neon is unreadable as text on white (1.4:1). In the light theme, green text and icons use `neon-ink` `#2C770A` (at least 4.8:1 on every light surface). Neon stays as a button fill with `void` text.
- The header and footer stay dark in both themes, because the logo must always sit on a dark background.

### Typography

- **Display headings:** Saira variable font, weights 700–900, italic for hero headlines. A heavy, wide, slightly italic sans that echoes the logo.
- **Body:** Inter
- **Technical micro-labels and part numbers:** JetBrains Mono
- Each font has a stand-in of the same width (`src/app/fonts.ts`, `SairaStandIn` in `typography.css`), so nothing moves when the font arrives. Changing a font means measuring its stand-in again.
- Load all fonts with `next/font/local` from `src/fonts`. These files are trimmed to the weights and widths the type scale uses (Saira upright 600–800 at 100–108% width, Saira italic 800–900 at 100–112%, Inter and JetBrains Mono 400–700). To use a weight or width outside those ranges, widen it in `scripts/trim-fonts.py`, then run `pnpm fonts:trim`. The untrimmed sources are in `scripts/fonts`.

### Signature visual motifs

- The car silhouette line from the logo
- Speed lines/slashes at a forward angle, like the logo's green strokes
- Gear and wrench icons
- Neon glow edges
- Brushed-metal and carbon-fibre textures (subtle)
- Thin technical grid lines
- Part numbers in mono font

### Logo

- Source file: `public/brand/logo.jpeg` (1600×454 JPEG, no transparency). Keep it untouched as the master.
- Always on dark backgrounds.
- Never stretch, recolour or add effects to it, except the approved neon glow animation.
- The master has cropping flaws, so the site uses cleaned cut-outs made by `pnpm brand:assets`. They work on dark surfaces only. See [MEDIA.md](MEDIA.md). Awaiting a transparent original from the designer.

## Tech stack (fixed)

| Area | Choice |
|---|---|
| Framework | Next.js latest stable (App Router), TypeScript strict |
| Styling and UI | Tailwind CSS, shadcn/ui (Radix) |
| Motion | Motion (Framer Motion), GSAP + ScrollTrigger, Lenis smooth scroll |
| 3D | React Three Fiber + Drei (one optional desktop-only 3D moment) |
| Database | PostgreSQL (Neon) + Prisma |
| Auth | Auth.js |
| Forms and validation | Zod, React Hook Form |
| Client state | Zustand (cart) |
| Images/video | Cloudinary |
| Email | Resend + React Email |
| Admin | TanStack Table, Recharts, Tiptap (rich text) |
| Testing | Vitest, Playwright |
| Package manager | pnpm |
| Hosting | Vercel |

External services are limited to **Vercel, Neon, Cloudinary and Resend**. Rate limiting is implemented with a Postgres table, not an extra service.

### Versions and conventions

- Prisma is pinned to 7.x. npm's `latest` tag points at an 8.0 release candidate, so never install it without a version.
- TypeScript stays on 6.0.x until Next's lint rules support 7.
- Install a library from the table only in the phase that first uses it.
- Type sizes are `type-*` classes (`type-h1`, `type-body`), never `text-*`. `text-neon` is a plain colour for dark surfaces; `text-accent-ink` is green text that works in both themes; `text-glow` and `text-chrome` are for headlines.
- Wrap anything that must stay dark in the light theme in `surface-dark`.
- Categories, vehicles, navigation and contact details live in `src/config`. Menus, placeholder pages and the seed all read from there.
- The chosen car is stored in the `sa-car` cookie (JSON of make, model, year, variant), so the server can filter on the first load. A car in the URL wins over the cookie. Use `useVehicle` / `useChooseVehicle` from `src/stores/vehicle.ts`, never read the cookie directly.
- Wishlist, compare, recently viewed and recent searches are zustand stores in `src/stores/lists.ts` that keep product ids only. Cards come from `/api/products?ids=`.
- The bottom nav is hidden on product pages, where the sticky buy bar takes its place, and at checkout. Its Search opens the panel from `src/stores/search.ts`. The WhatsApp float shows on phones only while scrolling up, never on the first screen.
- On phones the products, the price and "Add to cart" belong on the first screen: keep what stands above them short (`compact` on `CategoryHero`, `short` on `Breadcrumbs`). Anything that arrives with the cart prices goes below the items, so they never jump. Findings are in [PHONE-WALKTHROUGH.md](PHONE-WALKTHROUGH.md).
- Add to the cart with `addToCart` from `src/components/product/add-to-cart.ts`, so the picture flies and the drawer opens. The cart keeps variant ids and quantities only; prices always come from `buildQuote` on the server.
- Orders change only through `src/server/orders.ts` (`placeOrder`, `changeOrderStatus`, `verifyPayment`, `rejectPayment`): it keeps stock, coupons and history right. Money rules are pure functions in `src/lib/pricing.ts`.
- `getAccount()` / `requireAccount(next)` from `src/server/session.ts` give the signed-in customer. Never call them in the store layout: it would make every page dynamic.
- Every public action or route calls `allowRequest(name, subject?)`. The limits are in one table in `src/server/rate-limit.ts`.
- Forms with a server action use `useActionForm` + `TextField` + `FormMessage`; actions answer with `ActionResult`.
- Guests open orders with a signed key (`src/server/signed-keys.ts`). Order numbers can be guessed, so a number alone never shows personal details.
- Customers review parts from a delivered order only (`src/server/reviews.ts`, `POST /api/reviews`), with the order's private link or their account. One review per product and customer, always `PENDING` until staff approve it. Photos everyone will see use `PhotoDrop` with `redraw`, which removes the place they were taken.
- A new payment gateway is a new `PaymentProvider` in `src/server/payments`.
- Design rules from [DESIGN-REVIEW.md](DESIGN-REVIEW.md): no small label above headings, no decorative numbers, no boxed icon cards, no grids with an empty cell. Neon is for the one main action and small accents; repeated buttons, stars, tabs and stock labels stay neutral. Never enlarge an interface icon as a picture.
- Sample pictures are renders of the 3D parts in `scripts/studio` (`parts.js` and `more-parts.js`, listed in `shots.mjs`): `pnpm demo:pictures [name]`. `prisma/demo-pictures.ts` says which product shows which. Changing a picture under the same name needs `.next/cache/images` cleared.
- Pages without a hero start with the `page-top` utility. Picture walls get their uneven rows from `src/lib/wall.ts`.
- Admin pages call `requireAdmin(area, path)` and admin actions wrap their body in `withAdmin(area, admin => …)`, both from `src/server/admin/session.ts`. Areas and roles are one table in `src/lib/admin-roles.ts`. Admin sessions are separate from customer sign-in.
- Every create, update and delete in the admin calls `logActivity` (`src/server/admin/activity.ts`) inside the same transaction; for updates pass `before` and `after` and only the changed fields are kept. Staff alerts go through `notifyStaff`.
- Variants keep `regularPaisa`, `salePaisa` and the sale dates as staff enter them. `pricePaisa` and `compareAtPaisa` are derived by `refreshSalePrices` (`src/server/admin/prices.ts`) on save and from the scheduled job; never write them directly.
- Catalogue pictures upload through `/admin/upload` (Cloudinary, or `LOCAL_FILES_DIR` in development). Staff-written descriptions pass `cleanRichText` before they are saved.
- `SEED_DEMO` is `true` (test shop: 60 products and all sample records), `showroom` (live shop until real stock is in: also `prisma/demo-range.ts`, at least 5 products in every category for every car and year, but nothing that could mislead a customer) or `false`. A new category or car must keep the coverage test in `catalogue-data.test.ts` green.
- Seed records that are only samples carry `isDemo`, so "Remove demo data" can delete them. New sample data must set it too.
- Import `toast` from `@/lib/toast`, never from `sonner`: it loads sonner only when the page is idle or a toast is shown.
- Code that only matters after a tap (dialogs, sheets, viewers) goes in its own file, loaded with `next/dynamic` and `ssr: false` on first open. Plain choices use a native `<select>`; the radix Select is for cases a native one can't handle.
- Catalogue links use `prefetch={false}`. Listing pages query the database, and prefetching every visible link floods it.
- `src/app/(store)/[...slug]` only answers unknown addresses with the 404 page inside the shop's layout. Error pages are `RoadScene`; the 404 words come from the CMS, the 500 words stay in `src/lib/error-copy.ts` because the database may be down.
- The voice of every text is in [COPY-REVIEW.md](COPY-REVIEW.md): short, confident, plain words, no promises the shop has not confirmed, "Ask on WhatsApp" as the one WhatsApp label.
- First copy lives in `prisma/content-seed.ts`: it only fills what is missing, so text staff have changed is never overwritten. Page headings (lookbook, gallery, contact, questions, tips, 404) are the `pages` content block, edited under Content → Page headings. Policy drafts carry `needsReview`, shown only in the admin.
- Opening hours are `weekHours` in the `store` setting (Sunday first); the pure rules are in `src/lib/opening-hours.ts`. "Open now" is worked out in the browser, because pages are stored.
- Articles and policies go through `prepareArticle` (`src/lib/article.ts`) for heading ids, contents and reading time. Walls of pictures or videos use `MediaWall`, which opens the shared `Lightbox`.
- Every page's metadata comes from `pageMetadata` (`src/lib/seo.ts`): title without the shop's name, description, path, and `index: false` for private pages. Never write `openGraph` by hand: it would drop the shop's defaults. Share pictures are `/og/<kind>/<slug>` (`shareCard`), drawn in `src/server/share-card.tsx` with the fonts in `src/server/og-fonts`.
- Structured data is built by pure functions in `src/lib/structured-data.ts` and leaves out whatever the shop has not supplied. `Breadcrumbs` (items from `trail()`) adds its own. A new public page also goes in `sitemapEntries` (`src/server/seo.ts`); demo products and sample looks stay out of it and are `noindex`.
- Product picture text passes `pictureAlt` on the server, which adds the name and cars. Uploads take an `about` text that becomes the file name.
- Statistics go through `track()` in `src/lib/analytics.ts`, with prices in paisa and never a name, phone number or key. Pages that open with a signed key (`/order`, `/reset-password`) are never measured: go to them with `window.location`, not the router, so their address stays private.
- Settings live in the `Setting` table as typed groups in `src/server/settings.ts`: read with `getSetting(key)` (defaults fill gaps), write with `saveSetting(key, value, tx)` inside the admin action's transaction. Store details, SEO and analytics come from `getStoreInfo()` (`src/server/store-info.ts`); the main phone and WhatsApp stay in `src/config/site.ts`.
- Home page sections are in `src/components/home`, their queries in `src/server/home.ts`, their motion in `src/styles/home.css`. Wrap an element in `Reveal` to fade it in on scroll (never one with its own hover movement); the store layout holds the one `RevealObserver`. Never use it on the first screen: it would delay the page. Ask `src/lib/motion.ts` before running a heavy effect. The `pinned:` variant is the scroll story's large-screen layout. New fields in `homeSchema` need a default, or saved content fails to parse and the page falls back to the standard text.
- Motion is one system, listed in [MOTION.md](MOTION.md): add every new animation there. Durations and easings are tokens in `tokens.css`, repeated in `src/lib/motion/tokens.ts` (a unit test compares them). CSS animations go in `motion.css`; script movements are variants in `src/lib/motion/variants.ts`, started with `play()`, which respects reduced motion. Building blocks: `card-motion`, `sweep` and `skeleton` utilities, and `Reveal`, `RollingText`, `Magnetic` (main buttons only), `CheckDraw`, `CopyIcon` in `src/components/motion`.
- Small interactions are shared pieces, never made again by hand: `HoldButton` (`ui/hold-button`) for what deletes or cancels in one tap (never `window.confirm`; bulk delete and "Remove demo data" ask in a dialog); `Button` with `loading` and `done` (`saved` from `useActionForm`, or `useFlash`); `GlidePill` inside the active item of a `data-glide` group; `Handoff`/`Arrive` from skeleton to content; the `menu-motion` utility on anything that opens from a button; `tilt` on cards (one `PointerTilt` in the store layout); `LiquidHeart`. Tests press a HoldButton with `hold()` from `tests/e2e/hold.ts`.
- The home page's car (`HeroCar`) drives round once when a new car is chosen: the finder of the first screen sets `useHeroCar`, everything else goes through `useVehicle`.
- Move to another page from a script with `useNavRouter`, so the progress bar shows. A link that opens something here instead of leaving needs `data-stays`.
- Labels float in the shop and sit above in the admin (`data-admin`). It needs the control to be a direct child of `Field` and to use `Input`, `Textarea` or `controlClasses`.
- No `loading.tsx` on public pages: Next would answer 200 for pages that don't exist.
- 3D is React Three Fiber without Drei, only through `RimArt`-style wrappers: picture first, `allows3D()`, loaded after the page, paused off screen, off when slow. `public/brand/rim.webp` is a render of `RimScene`.
- GSAP and Lenis are imported only inside effects, on computers that allow motion. Motion (Framer Motion) is approved but not installed: CSS has covered everything so far.
- CMS content is read through `src/server/content.ts`. Public content pages are static with `revalidate`, and every admin content action calls `revalidatePath` for the pages it changes (`revalidatePath('/', 'layout')` for anything in the store layout), so edits show without a redeploy.
- Import `Image` from `@/components/ui/image`, never `next/image`: uploads then come straight from Cloudinary at the right width and format. Other Cloudinary pictures and videos go through `src/lib/cloudinary.ts`.
- Product, blog and lookbook pages are stored (ISR), so they never read cookies or `searchParams`. What depends on the visitor is worked out in the browser: cards made with `getCards(ids, 'browser')` carry `fitRows`, shown by `LiveFitBadge` and `RailItem`.
- Anything that changes products, prices, categories, brands, reviews or store settings calls `refreshShop()`; a stock change from an order calls `refreshStock(variantIds)` inside `after()` (both in `src/server/refresh.ts`). Common listings and facets are stored with `unstable_cache` under the `CATALOGUE` tag.
- Pictures on the first screen take `priority`. `Image` then marks them important and leaves out the blurred stand-in, which counts as a picture that waits for the scripts. `ListFrame` sends product lists together with the page on a full load and shows a placeholder only when filters change.
- `isPhone()` (`src/server/device.ts`) leaves large desktop-only parts out of dynamic pages for phones. Never use it on a stored page.
- Zod stays out of files that every page loads: schemas live in `src/schemas`, plain types and constants in `src/lib` and `src/config`. `useActionForm` takes the schema, or a function that imports it for a form below a busy page.
- Lists are paged: admin lists with `paged()` (`src/server/admin/lists.ts`), account lists with `ACCOUNT_PAGE`. Never order or show a list by Prisma's `_count` on orders: it counts the whole table first.
- Search reads exact matches from the text indexes; misspelt words are compared only when nothing matches as typed (`searchCondition`).
- Accessibility: everything that can be tapped is at least 44 px, reading text 16 px, labels 12 px or more. Dialogs with their own `Content` spread `useFocusReturn()`. After a failed form call `showErrors()`, which goes to the first wrong field. Scroll from scripts with `scrollBehavior()`. `CartAnnouncer` tells screen readers about cart changes. `tests/e2e/accessibility.spec.ts` checks all of this.
- `src/instrumentation-client.ts` tells Zod not to generate code in the browser, which the security headers forbid. Keep it.
- Security headers are in `src/config/security.ts`. The shop's policy goes out from `next.config.ts` and allows inline scripts, because stored pages cannot carry a nonce; the admin's comes from `src/proxy.ts` with a nonce per request. A new outside address (script, picture, video, frame) must be added there, or browsers block it. `admin-flows.spec.ts` fails when one is blocked.
- Uploads are recognised by their contents with `detectPicture` (`src/server/private-files.ts`), never by name or type. Types and size limits are in `src/config/uploads.ts`. Anything the server downloads from a link goes through `storeImageFromUrl`, which refuses private addresses.
- "Make it if it is not there yet" (`upsert` outside a transaction) goes through `onceMore` (`src/server/unique.ts`): two requests at the same moment otherwise crash.
- Browser tests listen with `listenToConsole` (`tests/e2e/console.ts`). A new admin page goes in the list in `console.spec.ts`; awkward situations go in `edge-cases.spec.ts`.
- A new file of admin actions must be added to the table in `tests/unit/permissions-db.test.ts`: the test calls every action as each role. A new public page must be reachable by a link or in the sitemap, so the crawler (`tests/e2e/links.spec.ts`) visits it.
- New public actions that create orders check `getStoreInfo().maintenance` and answer `MAINTENANCE_REFUSAL`.
- Staff alerts go through `alertStaff(kind, notice, lines)` and `alertLowStock` (`src/server/staff-alerts.ts`): bell plus email, each kind switchable in Settings → Alerts. Call them inside `after()`.
- Order lines copy the variant's cost into `unitCostPaisa` when the order is placed; reports use it, falling back to today's cost.
- `TextField` registers its field last, so an `onChange` passed to it is ignored: react to changes with `useWatch` + an effect. The Tiptap editor (`RichTextEditor`) is only loaded with `ssr: false` and uses `immediatelyRender: true`; without it the editor stays blank.
- Products and orders are soft-deleted: every query filters on `deletedAt`. Stock changes always write a `StockMovement`.
- Tests that need a database (`orders-db.test.ts`, all of `tests/e2e`) place real orders: use a test database, never the live one. The browser tests stop unless `DATABASE_URL` points to this computer. Set `LOCAL_FILES_DIR=.local` to read emails and uploads as files.
- Bundle sizes: `pnpm analyze` (Next's own analyser; `@next/bundle-analyzer` needs webpack). Results and budgets are in [PERFORMANCE.md](PERFORMANCE.md).
- Lighthouse on the owner's laptop: add `--throttling.cpuSlowdownMultiplier=1`. Its CPU scores about 250, so the default 4× slowdown gives misleading results.

### Commands

`pnpm dev` · `pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm build` · `pnpm test:e2e` (after a build) · `pnpm analyze` · `pnpm db:migrate` · `pnpm db:deploy` · `pnpm db:seed` · `pnpm check:live` (is the live site ready? see [DEPLOYMENT.md](DEPLOYMENT.md)) · `pnpm db:online-only [--apply]` (takes the old workshop texts out of a database filled before December 2026) · `pnpm db:backup` · `pnpm db:restore <file>` (into an empty database, see [BACKUPS.md](BACKUPS.md)) · `pnpm order <number> [verify|reject|status]` (staff tool until the admin exists) · `pnpm brand:assets` · `pnpm demo:pictures` · `pnpm fonts:trim` (needs Python with fonttools and brotli)

## Golden rules

1. **Premium = restraint.** Generous spacing, strong hierarchy, few colours, perfect alignment, consistent 8px spacing grid, consistent radius (12px cards, 999px pills).
2. **Motion budget.** Every animation must have a purpose. Transform and opacity only. 60fps. Respect `prefers-reduced-motion` and Save-Data. Heavy effects (video, 3D, pinned scroll scenes) are desktop-first and lazy-loaded; mobile gets lighter versions.
3. **Performance budget (mobile, Lighthouse).** Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO 100. LCP < 2.5s, CLS < 0.1, INP < 200ms. Home page first-load JS as small as possible.
4. **Server Components by default.** Client components only where interaction is needed.
5. **Nothing unfinished in visible UI.** Never leave placeholders such as `{wa}`, TODO links, lorem ipsum, or links that 404.
6. **One header and one footer,** defined once in the layout. No default page titles printed above content.
7. **Every form:** Zod validation on client and server, friendly error messages, loading and success states.
8. **Money is stored as integers (paisa).** Never floats.
9. **Mobile first.** Test every screen at 360, 768, 1024 and 1440 px.
10. **After every phase:** run `pnpm typecheck && pnpm lint && pnpm test && pnpm build`, fix all errors, update PROGRESS.md, then give the owner a short summary and a checklist of what to check manually in the browser.

## Product categories

**Spare parts**

- Engine Parts
- Oils & Lubricants
- Filters
- Brake System
- Suspension & Steering
- Electrical & Sensors
- Cooling System
- Clutch & Transmission
- Fuel & Exhaust
- Body Parts & Mirrors
- Turned & Machined Parts

**Decoration**

- **Lighting:** LED headlights, fog lamps, ambient/interior lights, DRLs
- **Interior Styling:** seat covers, steering covers, floor mats, dashboard kits, perfumes
- **Exterior Styling:** body kits, spoilers, chrome trims, door visors, wraps & vinyl, stickers
- **Multimedia & Electronics:** Android panels, cameras, dashcams, speakers
- **Wheels & Rims**
- **Car Care:** polish, cleaners, covers
