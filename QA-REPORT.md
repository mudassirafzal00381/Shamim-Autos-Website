# Security and QA report

Phases 12 and 13 and the bug hunt, 25 December 2026. Everything was tested on the owner's laptop against the production build and a throwaway local database with the sample shop. The live site does not exist yet, so nothing here was tested on Vercel, Neon, Cloudinary or Resend.

## Results

| Check | Result |
|---|---|
| Types, lint, formatting | No errors, no warnings |
| Unit and database tests (Vitest) | 255 of 255 pass, in 27 files |
| Production build | Passes |
| Browser tests at 360, 768, 1024 and 1440 px (Playwright) | 432 pass, none fail. 180 are skipped on purpose, because they only make sense at another width |
| Lighthouse | Phones: 99 to 100 on home, shop, category, product, service and checkout pages, main content in 0.8 to 1.4 s. Computers: 97 to 100. Accessibility and best practices 100 everywhere. SEO 100, and 69 on purpose where a page is hidden from Google ([PERFORMANCE.md](PERFORMANCE.md)) |
| Backup and restore | 188,929 records in 58 tables copied, restored into an empty database and compared: identical |
| Secrets in the git history | None found. `.env` is ignored and was never committed |
| Known holes in dependencies (`pnpm audit --prod`) | 6 notices, all in one package that customers cannot reach (see Known issues) |

## Security

### Who may do what

- Every admin page, action and file address checks the role on the server. A test calls **every** admin action as Staff, as Manager, as a signed-in customer and as a visitor, and fails when somebody gets through who should not.
- A browser test signs in as Staff and opens the Owner's pages, and signs in as a customer and opens `/admin`. Both are turned away.
- When an account is switched off or its password changes, its open sessions end.
- Cost prices and staff notes are in no public page or answer. The link crawler looks for them on every page.

### Headers

| Header | Value |
|---|---|
| Content-Security-Policy | Only this site, Cloudinary, Google Analytics, Meta Pixel and the Google map on the contact page |
| Strict-Transport-Security | Two years, with subdomains |
| X-Frame-Options, frame-ancestors | The site cannot be put inside another site |
| Referrer-Policy | Other sites see the domain only, never the page address |
| Permissions-Policy | Camera, microphone, location and payment are off |
| X-Content-Type-Options | `nosniff` |

The admin has a stricter policy: only scripts carrying a one-time code from the server may run.

### Sign-in

- 8 wrong passwords for one customer account, or 6 for one staff account, lock it for up to 15 minutes. The right password clears the count.
- Customer passwords need at least 8 characters, staff passwords at least 10. Common ones are refused.
- Cookies are secure, unreadable to scripts and not sent from other sites.
- Limits for every public form and search are in one table (`src/server/rate-limit.ts`), counted in Postgres.

### Uploads and text

- Pictures only: JPG, PNG or WebP, at most 5 MB (payment screenshots 4 MB). The server looks at the contents of the file, so a renamed program is refused.
- Uploads to Cloudinary are signed by the server. The secret never reaches the browser.
- Picture links in an import are downloaded only from public https addresses.
- Text from the editor keeps an approved list of tags; everything else is removed.
- Forms are validated in the browser and again on the server.

### Backups

`pnpm db:backup` saves one checked file and keeps the last 12. [BACKUPS.md](BACKUPS.md) explains the weekly schedule, Neon's own history and how to restore.

## What the tests cover

| Area | Where |
|---|---|
| Money, coupons, shipping, COD fee, returns, refunds, sale dates | `money`, `pricing`, `order-rules`, `orders-db`, `money-db` |
| Stock: last item, cancel, return, movements | `orders-db`, `admin-db`, `money-db` |
| Booking times: hours, capacity, closed days, two customers at once | `slots`, `bookings-db` |
| Roles and sessions | `permissions-db`, `admin`, `admin-flows` |
| Uploads, addresses, passwords, signed links, lockout | `security`, `admin-flows` |
| Browse, filter by car, product page, search, wishlist, compare | `catalogue` |
| Cart, checkout with every way to pay, tracking, account, garage | `commerce`, `commerce-pages`, `admin-flows` |
| Oil change booking, turning quote with a photo, decoration booking | `services` |
| Contact form, questions, tips, lookbook, policies | `content` |
| Admin: product create, copy, edit, delete, import, payment check, shipping, bookings, content edit seen on the site | `admin`, `admin-orders`, `admin-flows`, `freshness` |
| Empty carts, sold-out items, double taps, expired codes, huge files, full booking times | `edge-cases`, `orders-db`, `phone`, `account-db` |
| Console errors and warnings on every page, admin records and the customer account | `console` |
| Every internal link, broken placeholders such as `{wa}` | `links` |
| Titles, share cards, structured data, sitemap | `seo` |
| Keyboard, contrast, tap sizes, screen reader names, in both themes | `accessibility` |

## Bug hunt

25 December 2026. Every public page and every admin page was opened with a script that listens to the browser's console, and the awkward situations below were tried in a real browser. Every bug has a test that fails if it comes back.

### Situations tried

| Situation | What happens |
|---|---|
| Checkout with an empty cart | A link back to the shop, no form |
| An item sells out during checkout | The customer sees which one, takes it out and orders the rest |
| Everything sells out | The cart can be emptied |
| Wrong mobile numbers | Refused with a clear message; all usual ways to write a number work |
| Huge photos (48 megapixels, over 8 MB) | Made smaller in the browser and sent. PDFs and renamed files are refused at once. At most five photos with a quote |
| Pressing "Place order" four times quickly | One order |
| An expired code, or one that ends during checkout | Refused, can be removed, and the order goes through |
| A booking time that fills up while the form is open | Refused with a message, the times are read again, another one works |
| Staff trying what only the Owner may do | Every admin action is refused on the server; the Owner's pages answer "not found" |

### Bugs found and fixed

| Bug | Test |
|---|---|
| The account page could crash with "Something went wrong" right after signing up, or with the shop open in two tabs, because both made the saved cart at the same moment. The same fault existed for staff accounts, the newsletter and "helpful" votes | `account-db`, `console` |
| Copying the same product a third time always failed | `admin-db` |
| Two quick taps on the last item in stock, or with a code that works once, could answer "sold out" or "code used" although the order was placed | `orders-db`, `edge-cases` |
| A code limited to one use per customer could be used twice by two orders at the same moment | `orders-db` |
| When something sold out during checkout, the customer saw old stock numbers | `orders-db`, `edge-cases` |
| On phones, a refused code was hidden inside the folded summary, so the order could not go on | `edge-cases` |
| The "sold out" message stayed after the cart was put right | `edge-cases` |
| Mobile numbers with letters in them were accepted, and `+92 (0)333…`, Urdu digits and numbers copied with invisible marks were refused | `phone`, `edge-cases` |
| Booking a second car at the same time gave back the first booking instead | `edge-cases` |
| "Someone just booked that time" disappeared at once when moving a booking, and stayed too long when making one | `edge-cases` |
| A wrong or oversized payment screenshot was only refused after the order was sent; now it is refused when chosen | `edge-cases` |
| Dropping photos while others were loading could go over the limit of five | `edge-cases` |
| The admin's upload address read a whole file before checking who sent it | `edge-cases` |
| Every page wrote a warning in the console about a browser setting that no longer exists | `console` |
| Prices and orders above about Rs 2 crore failed with "Something went wrong". Amounts now stop at Rs 1 crore with a clear message | `admin`, `orders-db` |
| Damaged addresses such as `/product/%00` answered with a server error instead of "page not found" | `shell` |
| The shop list became slow on phones (Lighthouse 85, main picture after 4.3 s) once products moved to the first screen. Now 100 and 1.4 s | `catalogue` |

The console check ignores two kinds of message that are not about our pages: 3D drawing on a computer without a graphics card, and a note that the browser reused a logo it already had.

## Screens reviewed

The main shop and admin pages were photographed at 360, 768, 1024 and 1440 px and looked at one by one. A script also searched them for sideways scroll, anything outside the page and broken pictures, and found none.

Found and fixed:

- Product cards cut off the part number at most widths. It now has its own line.
- On phones, the review count broke over two lines, "Choose option" did not fit its button and "Used / recon" disappeared behind the wishlist button.
- "Order on WhatsApp" was cut on the product page at 1024 px.
- The top bar said "Call/WhatsApp0333…" without a space.
- The row of related parts did not line up with its heading on phones.
- An empty space next to the fifth card of "Inside the machine" on tablets.
- Panels touched each other in the admin's Reports and Settings, and two report tables hid their numbers at 1024 px.

Found while writing the handover guides (Phase 13), and fixed:

- The banner that staff upload for a category was saved but never shown in the shop.
- Two of the three sample coupons were not marked as samples, so "Remove demo data" left them working.
- Every page with a form logged a blocked script in the browser. It did no harm, but cost points in Lighthouse.
- The database tests would have run against any database in the settings. They now stop unless it is on this computer.

## Known issues

1. **Payment receipts must be pictures.** PDF receipts are no longer accepted; customers send a screenshot. The limit is 4 MB because Vercel stops larger requests.
2. **The shop's script policy allows inline scripts.** Shop pages are stored so they open quickly, and a stored page cannot carry a one-time code. The admin does not have this exception.
3. **Six notices in `domutils`** (2 high, 4 moderate), a part of the email library. They need hostile web code as input; here it only makes the plain-text copy of our own emails, and customers' words are made harmless before they reach it. It goes away when the email library updates.
4. **Neon's free plan can go back 6 hours only.** Until the plan is upgraded, the weekly backup is the real safety net, and it must be switched on once ([BACKUPS.md](BACKUPS.md)).
5. **Two-step sign-in is optional and for owners only.** Switch it on before launch.
6. **The checks on GitHub have not run yet.** They start with the first push. The browser tests run against a production build inside GitHub, not a Vercel preview, because they place real orders and refuse any database that is not local.
7. **Untested until connected:** Cloudinary uploads, Resend emails, the scheduled job on Vercel, and speed at a distance from the database.
8. **Sample content is still in place:** products, prices, payment accounts, workshop hours and policy drafts. The list is under Open items in [PROGRESS.md](PROGRESS.md).
9. Addresses with broken percent codes that no link ever makes, such as `/shop/%E0%A4%A`, answer with a plain error page. It comes from Next.js itself and harms nothing.
10. In the lookbook and gallery, columns end at different heights with the few sample pictures. Real photos will even this out.
