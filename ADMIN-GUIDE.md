# How to run your shop

This guide is for the shop owner and staff. It uses simple words and short steps. You do not need to know anything about computers beyond using a phone or a browser.

Words in **bold** are the words you see on the screen.

> 📷 The camera boxes mark places for screenshots. Take each picture in your own admin and put it there. Hide customers' names and phone numbers first.

## Contents

1. [Sign in](#1-sign-in)
2. [Add or change a product](#2-add-or-change-a-product)
3. [Choose which cars it fits](#3-choose-which-cars-it-fits)
4. [Add many products from Excel](#4-add-many-products-from-excel)
5. [Check a JazzCash, EasyPaisa or bank payment](#5-check-a-jazzcash-easypaisa-or-bank-payment)
6. [Work on an order and add the tracking number](#6-work-on-an-order-and-add-the-tracking-number)
7. [Bookings and holidays](#7-bookings-and-holidays)
8. [Answer quote requests](#8-answer-quote-requests)
9. [Change the home page](#9-change-the-home-page)
10. [Add photos of finished cars](#10-add-photos-of-finished-cars)
11. [Add a staff member](#11-add-a-staff-member)
12. [Read the reports](#12-read-the-reports)
13. [Every day, every week](#13-every-day-every-week)
14. [When something goes wrong](#14-when-something-goes-wrong)

## 1. Sign in

1. Open your shop's address and add `/admin` at the end.
2. Type your **Email** and **Password**. Press **Sign in**.
3. If it asks for a **Code**, open the authenticator app on your phone and type the 6 numbers.

The menu is on the left. On a phone, press the menu button to open it.

After some time without use, you are signed out. This is for safety. Just sign in again.

**Owners: switch on two-step sign-in today.** Open **Sign-in security** and follow the steps. Write the recovery codes on paper and keep them safe. You need them if you lose your phone.

> 📷 **Screenshot:** the Dashboard after signing in.

## 2. Add or change a product

### Add a product

1. Open **Products**. Press **New product**.
2. **Basics**: write the **Product name**. Say what it is and for which car, like "Front brake pads, Corolla 2014–2020". Choose the **Category** and **Brand**.
3. **Price and stock**: fill in these:

   | Box | What to write |
   |---|---|
   | **SKU** | Your own short code for this product. Each product needs a different one. |
   | **OEM or part number** | The number on the part. Customers search for it. |
   | **Price (Rs)** | The normal price. Only numbers: `12500` |
   | **Cost price (Rs)** | What you paid. Customers never see it. The reports use it to show your profit. |
   | **Sale price (Rs)** | Only for a sale. It must be lower than the price. |
   | **Starts**, **Ends** | When the sale begins and stops. You can leave them empty. |
   | **In stock** | How many you have |
   | **Low-stock alert at** | You get a message when this many are left |
   | **Weight (grams)** | Used for the delivery price |

4. **Pictures**: add photos. The first one is the **Cover**. Drag them to change the order. [MEDIA.md](MEDIA.md) says which photos work best.
5. **Description** and **Specifications**: write what a customer would ask you.
6. **Fits these cars**: see part 3.
7. **Status**: choose **Published** to sell it now, or **Draft** to finish it later.
8. Press **Create product**.

> 📷 **Screenshot:** the new product page with Price and stock open.

**More than one size or colour?** Add an option for each one. Every option has its own SKU, price and stock.

### Change a product

1. Open **Products** and search by name, SKU or part number.
2. Press the product. Change what you need.
3. Press **Save changes**. The shop shows it straight away.

### Stop selling a product

Set the **Status** to **Archived**. Customers cannot see it any more, and old orders stay complete. This is better than deleting.

## 3. Choose which cars it fits

This is very important. Customers choose their car, and the shop shows them only the parts that fit.

1. In the product, go to **Fits these cars**.
2. Does it fit every car, like a perfume or a polish? Switch on **Universal: fits every car**. You are done.
3. If not, type in **Find cars**, for example `corolla`. Press the car to add it.
4. Check the years. **From** is the first year. **To** is the last year. **Leave To empty if the car is still made.**
5. Fits only one type, like the 1.8 Grande? Choose it under **Variant**.
6. Use **Note** for special cases, like "only with ABS".
7. Save the product.

**Faster:** use **Copy cars from another product** when two products fit the same cars.

**The car is not in the list?** Open **Vehicles** and add it. Then come back.

> 📷 **Screenshot:** Fits these cars with two or three cars added.

If you are not sure that a part fits, do not add the car. A wrong part comes back.

## 4. Add many products from Excel

### The first time

1. Open **Import and export**.
2. Under **1. Start from the template**, press **Excel template**.
3. Open the file in Excel. Each row is one product. Press **How to fill it in** on the page for help.

   | Column | Example |
   |---|---|
   | Category | `decoration/lighting/fog-lamps` |
   | Price | `12500` |
   | Status | `draft`, `published` or `archived` |
   | Fits cars | `Toyota Corolla 2014-2020 \| Honda Civic 2016-` |
   | Specifications | `Voltage: 12 V \| Colour: Black` |
   | Picture links | `https://…` with `\|` between two links |

   The line `|` keeps things apart. On most keyboards it is above the Enter key.

4. **Try five rows first.** Do not start with all of them.

### Bring the file in

1. Under **2. Import a file**, choose your file.
2. **Match columns**: check that each of your columns has the right name next to it.
3. Press **Check the rows**. Nothing is saved yet. Rows with a problem are marked, and you see why.
4. Fix those rows in Excel and choose the file again. Or continue: rows with problems are skipped.
5. Start the import and **keep the page open** until it is finished.
6. Read the report: **Products added**, **Products updated**, **Skipped**.

A product without a picture stays a draft, even if the file says published.

> 📷 **Screenshot:** the "Check rows" step with one problem row.

### Change many prices or stock numbers

1. Under **Export products**, press **Excel**.
2. Change the numbers in Excel. **Do not change the SKU.** The shop uses it to find the product.
3. Import the file the same way.

An empty box changes nothing. Only the price must always be filled in.

## 5. Check a JazzCash, EasyPaisa or bank payment

The customer sends the money and uploads a screenshot. **A screenshot is not money.** It can be fake. Always look in your own account.

1. Open **Payment checks**. The orders waiting for you are here.
2. Look at the screenshot. Press **Open full size** to see it large.
3. **Open your JazzCash, EasyPaisa or bank app.** Find the payment there. Check three things:
   - the amount is the same as the order total
   - the date and time are right
   - the transaction number is the same
4. **You found the money:** press **Verify payment**.
5. **You did not find it:** press **Reject**. Write why, in friendly words, like "We could not find this payment. Please send the screenshot again." Press **Reject payment**.

The customer gets an email either way, and can send a new screenshot after a rejection. A **WhatsApp** button lets you tell them there too.

You cannot confirm the order before the payment is verified.

> 📷 **Screenshot:** Payment checks with one order waiting.

**Your account numbers** are under **Payment settings**. Only owners and managers can change them. Check them twice: customers send money to exactly what is written there.

## 6. Work on an order and add the tracking number

Open **Orders** and press an order. The button for the next step is under **Status**.

| Step | Press | When |
|---|---|---|
| 1 | **Confirm order** | You have the items. For Cash on Delivery, call the customer first. |
| 2 | **Mark as packed** | The parcel is ready |
| 3 | **Mark as shipped** | The courier has it |
| 4 | **Mark as delivered** | The customer has it |

For store pickup, step 3 is **Ready for pickup**.

### Add the tracking number

1. Press **Mark as shipped**.
2. Choose the **Courier**, like TCS or Leopards.
3. Type the **Tracking number** from the courier's slip.
4. Save. The customer gets it by email and sees it on the order page.
5. Press **Send on WhatsApp** to send it there too.

**Wrong number?** Use **Correct courier or tracking number** on the same page.

> 📷 **Screenshot:** an order at "Mark as shipped" with courier and tracking number.

### Print

Every order has an **invoice** for the customer and a **packing slip** for the person who packs.

### Cancel, return, refund

- **Cancel order**: before it is shipped. The items go back in stock.
- **Record a return**: the parcel came back. If the items are damaged, untick the box that puts them back in stock.
- **Refund**: first send the money yourself, from your JazzCash or bank app. Then write the amount in the order and press **Record refund**. The website does not send money.

Use **Staff notes** to tell each other things. Customers never see them.

## 7. Bookings and holidays

Open **Bookings**. Choose **Day**, **Week**, **Month** or **List**. Press a booking to open it.

| Press | When |
|---|---|
| **Confirm** | You can do the work at that time |
| **Start work** | The car is in the workshop |
| **Mark completed** | The work is done |
| **Mark no-show** | The customer did not come |
| **Cancel booking** | You cannot do it. The customer gets an email. Call them too. |

**Someone calls or walks in?** Press **New booking** and fill it in for them. This keeps the time from being given to another customer.

> 📷 **Screenshot:** Bookings in the Week view.

### Your working hours

1. In **Bookings**, open **Hours and closed days**.
2. For each day, fill in **Opens** and **Closes**.
3. **Slot (minutes)** is how long one place lasts. **Cars at once** is how many cars you can work on at the same time.
4. For a prayer or lunch break, press **Add a break or second shift** and make two times: before and after the break.
5. Press **Save hours**.

One service can have different hours. Choose it under **Hours for**.

### Holidays

1. On the same page, go to **Closed days and holidays**.
2. Choose the **Date**. Write a **Reason**, like "Eid".
3. Press **Close this day**.

Nobody can book that day now. **Bookings that were already made stay.** Open that day and call those customers.

Changed your mind? Press **Open again**.

## 8. Answer quote requests

Customers ask for a price, often for turning work, and send photos.

1. Open **Quote requests** and press one.
2. Read it and look at the photos. Press a photo to see it large.
3. Not clear? Call or message the customer first.
4. Under **Reply with a price**, write the **Price (Rs)** and a **Message**. Say what is included and how long it takes.
5. Press **Send price**. If they gave an email, they get one.
6. Press **Send on WhatsApp**. Most customers read this first.

When the customer answers, press **Customer accepted** or **Customer declined**. After a yes you can:

- **Book the job in**: choose a day and time
- **Make the order**: when they buy a finished part

> 📷 **Screenshot:** a quote request with photos and the price form.

Try to answer within a few hours. Customers often ask two shops.

### Check customer reviews

When an order is marked as delivered, the customer can review each part on their order page. The delivery email and the WhatsApp message lead there. The bell tells you when a review comes in.

1. Open **Reviews**. New ones are under **Waiting**. Nothing shows in the shop before you approve it.
2. Read it and open the photos. Press **Approve**, or **Reject** for insults, private details or advertising.
3. Press **Reply** to answer. The answer shows under the review.

Publish honest bad reviews too, with a polite reply. Customers trust a shop that answers. A customer can review each part once.

## 9. Change the home page

1. Open **Content**, then **Home page**.
2. Change the part you want:

   | Part | What it is |
   |---|---|
   | **Hero** | The big picture and words at the top |
   | **Trust strip** | The short promises under it |
   | **Shop by world** | The two big panels: spare parts and decoration |
   | **Featured categories** | The category tiles |
   | **Counters** | Numbers like "cars finished". Only write true numbers. |
   | **Testimonials** | What customers said. Only real words, and ask them first. |
   | **Brand logos** | Brands you sell and may show |
   | **Promo banners** | A message for a short time, like an Eid sale |

3. Press **Save and publish**.
4. Press **View the home page** and look at it, also on your phone.

**An Eid sale banner:** add a promo banner, and set **Starts** and **Ends**. It comes and goes by itself.

**Products on the home page:** open the product and switch on **Featured on the home page**.

> 📷 **Screenshot:** the Hero part of the home page editor.

## 10. Add photos of finished cars

These photos bring customers. Take them of every nice job.

**Taking the photos:** take one before you start and one after, **from the same place**. Hold the phone sideways. Cover the number plate. Ask the owner of the car if you may show it.

1. Open **Content**, then **Lookbook**. Press **New look**.
2. Write a **Title**, like "Civic X full ambient kit", and the **Car**.
3. Choose the **Category** and write **What was done**.
4. Add the **Main picture (after)** and the **Before picture**. With both, customers get a slider to compare.
5. Add **More pictures** if you have them.
6. **Shop this look**: choose the products you used. Customers can buy them from the same page.
7. Set the **Status** to published and press **Create look**.

> 📷 **Screenshot:** a new look with before and after pictures.

Photos of the shop and workshop go under **Content → Gallery**.

## 11. Add a staff member

Only owners can do this. **Give each person their own account. Never share a password.** The **Activity log** shows who did what, and that only works with separate accounts.

1. Open **Staff**. Press **Add staff member**.
2. Write their **Name** and **Email**.
3. Choose the **Role**:

   | Role | Can do |
   |---|---|
   | **Staff** | Orders and bookings only |
   | **Manager** | Also products, customers, content, coupons, delivery, payment settings and reports |
   | **Owner** | Everything, also staff and settings |

4. Press **Add and make a password**.
5. The password is shown **only once**. Give it to them in person or by phone, not in a group chat.
6. Ask them to sign in and change it: **My account**, then **Change password**.

**Someone leaves?** Open **Staff** and press **Switch off** the same day. They are signed out everywhere.

> 📷 **Screenshot:** the Staff page with the add form open.

## 12. Read the reports

1. Open **Reports**. Choose the days: use a quick range, or **From** and **To**, then press **Show report**.
2. The four numbers at the top:

   | Number | What it means |
   |---|---|
   | **Sales** | All orders in these days. Cancelled and returned orders are not counted. |
   | **Average order** | How much one customer spends |
   | **Profit on items** | Sales minus what you paid for the items. A line `–` means you have not filled in **Cost price** yet. |
   | **Items sold** | How many pieces |

3. Below that you see sales by day, by category and by payment method, your best products, and bookings by service.
4. Press **CSV** to open a table in Excel.

**Profit on items is not all your profit.** Rent, salaries and electricity are not in it.

> 📷 **Screenshot:** Reports for the last 30 days.

**Good questions to ask every month:** Which ten products sell most, and do I have enough of them? Which category grows? Do many Cash on Delivery orders come back?

## 13. Every day, every week

**Every morning**

- [ ] **Payment checks**: verify or reject
- [ ] **Orders**: confirm new ones, add tracking numbers
- [ ] **Bookings**: look at today and tomorrow
- [ ] **Quote requests** and **Messages**: answer them

**Every week**

- [ ] **Inventory**: order what is running low
- [ ] **Reviews**: publish real ones and answer them, also the bad ones, politely
- [ ] **Lookbook**: add one finished car
- [ ] **Reports**: compare with last week

## 14. When something goes wrong

| Problem | What to do |
|---|---|
| "Too many tries" when signing in | Wait 15 minutes, then try again |
| Forgot your password | An owner opens **Staff** and makes a new one for you |
| Lost the phone with the code app | Use a recovery code from your paper |
| A picture does not upload | Use a JPG, PNG or WebP photo. Check your internet. |
| A product is not in the shop | Is the **Status** published? Is it switched on under **Available in the shop**? |
| A customer cannot find a product for their car | Check **Fits these cars** in the product |
| Nobody can book a day | Check **Hours and closed days** |
| You must close the shop for a while | **Settings → Maintenance mode**. Customers see only a short message and cannot order. Switch it off afterwards. |
| You do not know who changed something | Open the **Activity log** |
| Someone has your password | Change it now under **My account**. Your other devices are signed out. |
