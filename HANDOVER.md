# Handover

What was built, how well it tested, and what comes next. 24 December 2026.

## Guides

| For | Read |
|---|---|
| Putting the shop online | [DEPLOYMENT.md](DEPLOYMENT.md) |
| Running the shop every day | [ADMIN-GUIDE.md](ADMIN-GUIDE.md) |
| Taking photos and videos | [MEDIA.md](MEDIA.md) |
| Updates, backups, monthly checks | [MAINTENANCE.md](MAINTENANCE.md), [BACKUPS.md](BACKUPS.md) |
| Tests and known issues | [QA-REPORT.md](QA-REPORT.md) |

## Results

| Check | Result |
|---|---|
| Lighthouse on phones: Home, Shop, Product, Checkout, Oil change | Performance 100, accessibility 100, best practices 100. SEO 100, and 69 on purpose on pages hidden from Google |
| Unit and database tests | 255 of 255 pass |
| Browser tests at 360, 768, 1024 and 1440 px | 432 pass, none fail |
| Types, lint, build | No errors |

These numbers come from a laptop with a local database and sample products. They must be measured again on the live site.

## Every feature

### The shop

- **Home page**: hero with a drawn car, optional video, trust strip, two worlds, categories, "Inside the machine" scroll story, best sellers, before and after slider, services, counters, brands, testimonials, tips and timed promo banners
- **Find by car**: choose make, model, year and variant once. The whole shop then shows what fits and warns about what does not.
- **Categories and filters**: price, brand, condition, stock and car; sorting; grid or list
- **Search**: products, part numbers and categories while typing; forgives spelling mistakes; recent searches
- **Product page**: picture viewer, options, stock, sale prices, specifications, cars it fits, delivery costs, reviews, related products, quick view, "Order on WhatsApp"
- **Wishlist, compare, recently viewed**
- **Cart**: drawer and page, coupons, free-delivery progress
- **Checkout** without an account: courier or store pickup; Cash on Delivery, JazzCash, EasyPaisa and bank transfer with a screenshot
- **Order tracking** by number and phone, or by a private link
- **Reviews**: customers rate each part of a delivered order, with words and photos; they show after staff approve them
- **Customer account**: orders, bookings, saved cars, addresses, wishlist, profile, password reset
- **Emails** for every step of an order, booking and quote, and a reminder the day before a booking

### Services

- **Oil change**: packages, Oil Finder for your car, online booking
- **Turning work**: job types, before and after, quote with photos
- **Decoration**: services, lookbook, booking and custom quote
- **Booking**: only free times are offered, one place is never given twice, calendar file, move or cancel by the customer

### Content

- About, lookbook with "Shop this look", gallery with videos, contact page with map and "Open now", questions, car care tips, five policies
- Dark and light theme, 404 and error pages, maintenance page

### The admin

- **Daily work**: dashboard, orders, payment checks, booking calendar with walk-ins, quotes, messages, customers with tags
- **Orders**: status steps, courier and tracking, notes, invoice, packing slip, cancel, return, refund record, ready-made WhatsApp messages
- **Catalogue**: products with options, pictures, car fits and timed sales; bulk changes; Excel and CSV import and export; categories, brands, vehicles, stock with history, reviews
- **Selling**: coupons, delivery zones and prices, payment settings, reports with profit and CSV
- **Content**: every page's words and pictures, live without a developer
- **Settings**: shop details, opening hours, search engines, analytics, alerts, maintenance mode
- **People**: three roles, activity log, two-step sign-in for owners
- **Alerts** by bell and email: orders, payments, bookings, quotes, messages, reviews, low stock

### Under the hood

- **Security**: role checks on every admin action, sign-in lockout, strict headers, signed private links, private customer files, limits on every public form
- **Search engines**: titles, share pictures, structured data, sitemap; Google Analytics 4 and Meta Pixel ready to switch on
- **Accessibility**: keyboard, screen readers, contrast and tap sizes, checked automatically
- **Safety**: weekly backup, restore, live-site check, automatic tests on GitHub

## What to do next

1. **Put the code on GitHub**, then follow [DEPLOYMENT.md](DEPLOYMENT.md). It needs your own accounts at Neon, Cloudinary, Resend and Vercel.
2. **Decide on Vercel Pro** ($20 a month). The free plan is not allowed for a shop.
3. **Fill in what only you know**: address, hours, payment accounts, delivery prices, workshop hours, policies.
4. **Take photos**, in the order given in [MEDIA.md](MEDIA.md).
5. **Add your first twenty products.**
6. **Ask the logo's designer** for the original file with a transparent background.
7. **Launch** (Phase 15): real data, going live, and measuring speed on the live site.
