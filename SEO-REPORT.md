# SEO report

What the website already does for Google, and what only the owner can do. Written 24 December 2026.

## Done on the website

- **Every page** has its own title ("Product Name | Shamim Autos"), description, one true address, and a card for WhatsApp, Facebook and X.
- **Share pictures** are drawn automatically for products (photo and price), categories and tips.
- **Facts for Google** (structured data): the business, the shop (phone, address, map position, opening hours, price range), products (price, stock, brand, part number, reviews), breadcrumbs, questions, tips and services. Anything not filled in under Settings is left out, never guessed.
- **Sitemap** at `/sitemap.xml`, renewed every hour. **`/robots.txt`** points to it.
- **Kept out of Google:** admin, account, cart, checkout, search results, orders and bookings.
- **Demo products and sample looks are also kept out**, because their prices are invented. Your own products are listed as soon as you publish them.
- **Links between pages:** breadcrumbs, related categories, "People also bought" (appears once real orders contain several items), matching services and tips.
- **Pictures:** the description is made from the product's name and the cars it fits. Uploaded files are named after the product.
- **Google Analytics 4 and Meta Pixel** load only after a visitor's first tap or scroll, or once the page is quiet. They count product views, add to cart, checkout, purchases, bookings and WhatsApp taps. No names, phone numbers or private order links are sent.

## What you should do

In this order. All of it is free.

1. **Put the site on your own domain.** Set `NEXT_PUBLIC_SITE_URL` to it in Vercel. Every address above is built from it.
2. **Fill in Admin → Settings:** address, city, province, postal code, map place (coordinates such as `31.5204, 74.3587`), opening hours, email and social links.
3. **Add real products and remove the demo ones** (Admin → Products). Until then Google sees only categories, services and tips.
4. **Google Business Profile** ([google.com/business](https://www.google.com/business/)). This matters most for a local shop.
   - Use the exact same name, address and phone number as on the website.
   - Main category "Auto parts store"; also add "Car accessories store" and "Oil change service" if Google offers them.
   - Add opening hours, the website link, and at least ten real photos of the shop, the counter and finished work.
   - Complete Google's verification (video, phone or post).
5. **Google Search Console** ([search.google.com/search-console](https://search.google.com/search-console)).
   - Add the website as a "URL prefix" property and choose "HTML tag".
   - Paste the tag into Admin → Settings → Search engines, save, then press Verify.
   - Open "Sitemaps" and submit `sitemap.xml`.
   - Look at "Pages" once a month for errors.
6. **Get reviews.** After each good job, send the customer your Google review link on WhatsApp (Business Profile → Ask for reviews). Reply to every review, good or bad. Never buy reviews or offer discounts for them: Google removes them and can suspend the profile.
7. **Statistics.** Create a GA4 property and a Meta Pixel, then paste both IDs into Admin → Settings → Analytics. In GA4, mark `purchase`, `booking_submitted` and `whatsapp_click` as key events.
8. **Publish one or two tips a month** answering what customers ask at the counter, and pick the products each one mentions.

## What to expect

A new website usually needs a few weeks to appear in Google and some months to rank for competitive words. Searches with a car and a part ("Corolla 2015 brake pads") come first, so clear product names and correct "fits" lists help more than anything else.

## Check it yourself

- Share cards: paste a product link into a WhatsApp chat with yourself.
- Structured data: [Google's Rich Results Test](https://search.google.com/test/rich-results), once the site is live.
