# Phone walkthrough

25 December 2026. The whole journey of a customer, done by a script on a 390 × 844 px phone with a slowed connection (150 ms delay, 1.6 Mbit/s down, 750 kbit/s up): find a part for a Suzuki Cultus 2018, add it to the cart, check out with Cash on Delivery, then book an oil change. Measured on the owner's laptop, so a real, slower phone will be a little behind these times.

## Before and after

| | Before | After |
|---|---|---|
| Taps to book an oil change, from the home page | 8 | 6 |
| Taps to buy | 15 | 15 |
| First product on the results page | just below the first screen | two pictures on the first screen |
| Price and "Add to cart" on the product page | below the first screen | on the first screen |
| Items in the cart drawer jump when prices arrive | 85 px | no jump |
| Checkout address changes after the tap | 0.6 s | 0.3 s |
| Tap targets under 44 px on the way | 13 | 0 |
| Search from the bottom bar | opens a page, box not selected | box ready to type, suggestions while typing |

Left to right: before, after, before, after.

![Results and product page](docs/phone-walkthrough/shop-and-product.jpg)
![Menu and booking form](docs/phone-walkthrough/menu-and-booking.jpg)

## What was found and changed

### Confusing

1. The booking form sold an "Oil filter, Rs 900" add-on with the Standard package, which already includes a new oil filter. It now says "Oil filter, included in Standard", and switching package removes an extra that would be paid for twice.
2. The booking button gave no time and no price. A summary above it shows both.
3. Packages in the form were names and prices only. Each now says what it is.
4. The results page still said "Choose your car" after a car was chosen, and was called "Parts for the…" while showing decoration too. It is now "For your Suzuki Cultus 2018".
5. The product page gave the delivery time for Lahore to everybody. It gives the usual time until a city is picked.
6. The floating WhatsApp button covered "Find my parts", the sort box and product names. On phones it now appears when the customer scrolls back up, and not on product pages, which have their own WhatsApp button.
7. Every card in a list of parts that fit had a loud green "Fits your car". It is now an outline.
8. "am" stood alone on a second line of the booking confirmation.

### Slow

9. Checkout asked for the prices again before it opened, although the drawer had just loaded them. It only does so when they are over a minute old. Checkout and "Place order" still check prices and stock.
10. The cart drawer waited for the flying picture to land. It now starts opening after 0.3 s: 0.85 s instead of 1.4 s when the picture is in view.
11. "What happens next" on the thank-you page stayed an empty box for about a second.

### Extra steps

12. Booking an oil change meant menu, Services, Oil change, Book a time. The menu now has "Book an oil change", which goes straight to the form.
13. Search in the bottom bar opens the search panel over the page.
14. The city list starts with the eight biggest cities.
15. Less text and tighter spacing above the products, on the product page and at checkout.

### Jumping

16. The free-delivery bar pushed the cart items down. It now sits below them.
17. The header icons moved when the saved car appeared. The tick now sits on the corner of the car button.

### Small tap targets

18. "Change car", the review link, product names in the cart, "Sign in", the terms and return policy links, the add-on labels, the department names on the search page and the logo in the shrunken header are all at least 44 px high.
19. Booking times were in uneven rows. They are now three equal columns.

## Left as they are

- **Choosing the payment method stays a tap.** Cash on Delivery adds Rs 50, and a choice that costs money should be the customer's.
- **Ticking the terms stays a tap**, for the same reason.
- When a product page opens, the header's cart icon appears and moves its neighbours by a few pixels (shift score 0.0014; up to 0.1 counts as good). The hero headline can also shift slightly when its font arrives (0.005).
- The first visitor after an update waits about 0.7 s longer for the results of a car, until that list is stored.
