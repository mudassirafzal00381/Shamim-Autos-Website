# Putting the shop online

A step-by-step guide for someone doing this for the first time. Follow the parts in order: each one needs the one before it. Set aside an afternoon, plus up to a day for domain changes to spread.

In this guide, `your-domain.pk` stands for your real domain. Button names were checked in each service's documentation on 24 December 2026. If a button has moved, look for the closest name.

| Part | What you do |
|---|---|
| [1](#1-before-you-start) | Accounts, costs and the `.env` file |
| [2](#2-github-the-code) | GitHub: the code |
| [3](#3-neon-the-database) | Neon: the database, its tables and first content |
| [4](#4-cloudinary-the-pictures) | Cloudinary: the pictures |
| [5](#5-resend-the-emails) | Resend: the emails |
| [6](#6-vercel-the-website) | Vercel: the website |
| [7](#7-your-domain) | Your domain, HTTPS and www |
| [8](#8-the-daily-job) | The daily job for booking reminders and sales |
| [9](#9-the-checklist) | The checklist script |
| [10](#10-remove-the-demo-data) | Remove the demo data |
| [11](#11-your-first-real-products) | Your first real products |
| [12](#12-open-the-shop) | Open the shop |
| [13](#13-later-changes-and-going-back) | Later changes, and going back |

## About the old PHP hosting

**This shop cannot run on the old free PHP hosting.** That hosting runs PHP files, and this is a Node.js app with a PostgreSQL database. Do not upload anything there.

You need the old hosting account for one thing only: if your domain's DNS is managed there, that is where you change the DNS records in part 7. Do not cancel the account before you have checked this. If the old hosting also handles email for your domain, keep it, or move the email first.

## 1. Before you start

### Accounts

Make these four accounts. Use an email address you will keep for years, and switch on two-step sign-in in each one.

| Service | What it does | Cost |
|---|---|---|
| [Vercel](https://vercel.com) | Runs the website | Pro, $20 a month per person. See the note below. |
| [Neon](https://neon.tech) | Keeps the database | Free to begin with. Launch (pay for what you use) once real orders come in, because it can go back up to 7 days instead of 6 hours. |
| [Cloudinary](https://cloudinary.com) | Keeps the pictures | Free: 25 credits a month |
| [Resend](https://resend.com) | Sends the emails | Free: 100 emails a day, 3,000 a month |

> **Vercel's free plan is not for a shop.** Its [terms](https://vercel.com/legal/terms) (section 4) say the Hobby plan is only for "personal or non-commercial use". You can set everything up and test on it. Move to Pro before you take real orders, otherwise Vercel may switch the site off.

### On your computer

You need [Node.js](https://nodejs.org) 22.18 or newer, and pnpm. Open PowerShell in the project folder and run:

```powershell
npm install --global pnpm
```

```powershell
pnpm install
```

### The `.env` file

`.env` holds the passwords of the live shop. Make it from the example:

```powershell
Copy-Item .env.example .env
```

Open `.env` in a text editor. You will fill it in during the next parts. **Never send this file to anyone, never paste it in a chat, and never put it on GitHub.** Git already ignores it. Keep a copy in a password manager.

Fill in two secrets now. Run this command twice, and use a different result for `AUTH_SECRET` and for `CRON_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`AUTH_SECRET` must never change after the shop opens. Changing it breaks order links already sent to customers and breaks two-step sign-in for staff.

## 2. GitHub: the code

The code is already in a repository: `mudassirafzal00381/Shamim-Autos-Website`. Vercel copies the code from its `main` branch, so **check that the newest version is there** before you continue. The first page of the repository shows the time of the last change.

The repository is public: anyone can read the code. It holds no passwords, but you may prefer it private. Open **Settings**, scroll to the bottom, and choose **Change visibility**. If you do, the automatic checks count against your free GitHub Actions minutes.

## 3. Neon: the database

### Make the live database

1. Sign in at [console.neon.tech](https://console.neon.tech) and press **New Project**.
2. Name: `shamim-autos`. Region: **AWS Asia Pacific (Singapore)**. It is the closest to Pakistan, and the website runs in the same city. The region cannot be changed later.
3. Create the project. Its first branch is called `production`. That is the live database.
4. Press **Connect**. Check that the branch is `production`.
5. Switch **Connection pooling** on. Copy the address into `.env` as `DATABASE_URL`. It contains `-pooler`.
6. Switch **Connection pooling** off. Copy the address into `.env` as `DIRECT_URL`. It has no `-pooler`.

### Fill in the owner

In `.env`:

- `ADMIN_NAME`, `ADMIN_EMAIL`: the shop owner. This email is how they sign in, and it receives alerts.
- `ADMIN_PASSWORD`: at least 12 characters. Used once, to make the account.
- `SEED_DEMO="false"`: no sample products in the live shop. Use `"showroom"` instead to fill every shelf with sample products until the real stock is in (part 10 removes them).

### Make the tables and the first content

```powershell
pnpm db:deploy
```

This makes the tables. Then:

```powershell
pnpm db:seed
```

This adds the owner's account, the categories, common cars, the services and first page texts. It is safe to run again: it never overwrites text that staff changed.

**Do this before the first Vercel build.** The website's pages are made during the build, from the database. With an empty database the build fails.

### The preview branch: a safe copy for testing

A second database branch lets you try changes without touching real orders.

1. In Neon open **Branches** and press **New branch**.
2. Name: `preview`. Parent: `production`. Choose **Branch data and schema**.
3. **Switch off automatic deletion.** Neon suggests deleting new branches after one day.
4. Press **Create**, then **Connect**, and copy its two addresses as you did above.

Make this branch now, before there are real customers. A branch made later copies their names and addresses too. In that case choose **Branch schema only**.

Put the preview addresses in a second file, `.env.local`. `pnpm dev` reads it before `.env`, so working on your computer never touches the live shop:

```ini
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
DATABASE_URL="preview address with -pooler"
DIRECT_URL="preview address without -pooler"
SEED_DEMO="true"

# Empty on purpose: no real emails or uploads from this computer.
RESEND_API_KEY=""
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
LOCAL_FILES_DIR=".local"
```

To add the sample products to the preview branch, point the commands at that file. `SEED_DEMO` is `true` there, and the owner's details still need to be filled in: copy the three `ADMIN_…` lines into `.env.local` first.

```powershell
$env:DOTENV_CONFIG_PATH = '.env.local'; pnpm db:deploy; pnpm db:seed; Remove-Item Env:DOTENV_CONFIG_PATH
```

## 4. Cloudinary: the pictures

1. Sign in at [console.cloudinary.com](https://console.cloudinary.com). The **Dashboard** shows your **Cloud name**. Copy it to `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.
2. Press **Go to API Keys**. Copy the key to `CLOUDINARY_API_KEY` and the secret to `CLOUDINARY_API_SECRET`. Cloudinary may email you a code first.

That is all. There is nothing to prepare:

- **Folders** are made by the shop the first time each one is used:

  | Folder | Holds | Who can open it |
  |---|---|---|
  | `shamim-autos/products` | Product pictures | Everyone |
  | `shamim-autos/categories` | Category pictures and banners | Everyone |
  | `shamim-autos/brands` | Brand logos | Everyone |
  | `shamim-autos/content` | Home page, lookbook, gallery, articles | Everyone |
  | `shamim-autos/payment-proofs` | Payment screenshots from customers | Staff only |
  | `shamim-autos/quote-photos` | Photos sent with quote requests | Staff only |

- **No upload preset is needed.** Many guides tell you to make an "unsigned upload preset". Do not. It would let anyone who finds its name put files in your account. This shop signs every upload on its own server instead.

For videos, upload the MP4 yourself in Cloudinary's **Media Library**, copy its address and paste it in the admin.

## 5. Resend: the emails

Resend may only send from a domain that you prove is yours.

### Add the domain

1. Sign in at [resend.com](https://resend.com), open **Domains** and press **Add Domain**.
2. Type a subdomain such as `mail.your-domain.pk`. A subdomain keeps the shop's emails apart from your normal email, so neither can harm the other.
3. Resend shows a list of DNS records. They prove the emails are really from you:

   | Record | What it does |
   |---|---|
   | **DKIM** | A signature on every email |
   | **SPF** (TXT and MX) | Says which servers may send for you |

4. Add each record where your domain's DNS is managed (part 7 explains how to find out). **Copy the names and values exactly.** Many DNS panels add your domain to the end of the name by themselves. If yours does, leave that part out, otherwise you get `…your-domain.pk.your-domain.pk`.
5. If you use Cloudflare, set these records to **DNS only** (grey cloud).
6. Wait. It is often ready in 15 minutes and can take up to 72 hours. If it fails, compare the records again and press **Restart verification**.

### Add a DMARC record

Gmail and Yahoo trust emails more with this. Add one TXT record yourself:

- Name: `_dmarc`
- Value: `v=DMARC1; p=none; rua=mailto:you@your-domain.pk;`

If your domain already has a `_dmarc` record, keep the old one. There may be only one.

### Make the key

1. Open **API Keys** and press **Create API Key**.
2. Permission: **Sending access**. Domain: the one you just added.
3. Copy the key to `RESEND_API_KEY`. It is shown only once.
4. Set `EMAIL_FROM` to an address on that same domain, for example `Shamim Autos <orders@mail.your-domain.pk>`.

## 6. Vercel: the website

### Make the project

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
2. Open [vercel.com/new](https://vercel.com/new), find **Shamim-Autos-Website** and import it. If it is not listed, let Vercel see that repository on GitHub.
3. Vercel recognises Next.js by itself. Leave the build settings alone.
4. **Do not press Deploy yet.** Add the environment variables first.

### Environment variables

On the same page open **Environment Variables**. After the project exists you find them in the project's sidebar. You can paste many lines from a `.env` file at once into the first name box.

**For Production** (the live shop):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://www.your-domain.pk`, no slash at the end |
| `DATABASE_URL`, `DIRECT_URL` | From `.env`, the `production` branch |
| `AUTH_SECRET`, `CRON_SECRET` | From `.env` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From `.env` |
| `RESEND_API_KEY`, `EMAIL_FROM` | From `.env` |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1`. Makes Vercel use the same pnpm version as this project. |

**For Preview** (test versions of the site):

| Name | Value |
|---|---|
| `DATABASE_URL`, `DIRECT_URL` | The `preview` branch |
| `AUTH_SECRET` | A different random secret |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1` |

Leave the rest empty for Preview, so a test can never email a real customer or upload to the real pictures.

**Never add these to Vercel:** `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SEED_DEMO`, `LOCAL_FILES_DIR`, `BACKUP_DIR`. They are for your computer only.

### Deploy

Press **Deploy**. It takes a few minutes. Then open the `….vercel.app` address Vercel gives you: the shop should be there, with categories and services but no products.

The site runs in Singapore, next to the database. The file `vercel.json` sets this (`sin1`).

**Changed a variable later?** It only counts after a new deployment: open **Deployments**, press **…** next to the newest one and choose **Redeploy**.

## 7. Your domain

### Find out where the DNS is managed

```powershell
Resolve-DnsName -Type NS your-domain.pk
```

The answer names the company: your registrar (for `.pk` domains, often PKNIC or the reseller you paid), the old PHP hosting, or Cloudflare. Sign in there and look for **DNS**, **Zone editor** or **DNS records**.

**Before you change anything, take a screenshot of all the records.** Never delete `MX` records or other `TXT` records: your email depends on them.

### Add both addresses to Vercel

1. In the Vercel project open **Settings**, then **Domains**, and add `www.your-domain.pk`.
2. Add `your-domain.pk` as well.
3. Vercel shows the DNS record that each one needs. **Use the values on your screen.** They differ between projects, so do not copy them from a guide.

   | Address | Type | Name | Value |
   |---|---|---|---|
   | `www.your-domain.pk` | `CNAME` | `www` | shown by Vercel |
   | `your-domain.pk` | `A` | `@` (or empty) | shown by Vercel |

4. At your DNS company, **replace** the old `A` record of `@` and the old record of `www`. They point to the old website. Remove any `AAAA` record of `@` or `www` too: it would keep sending some visitors to the old hosting.
5. Wait until Vercel shows both as valid. Usually it takes minutes to a few hours, sometimes a day.

Keep your nameservers as they are. Moving them to Vercel also works, but then you must copy every email record first.

### Send everyone to www

Search engines should see one address only.

1. In **Domains**, press **Edit** next to `your-domain.pk` (without www).
2. Under **Redirect to**, choose `www.your-domain.pk` and save.

### HTTPS

There is nothing to buy or install. Vercel makes the certificate as soon as the DNS points to it, renews it, and sends `http://` visitors to `https://`.

If the certificate does not appear, your DNS may have a `CAA` record that allows only certain companies. Remove it, or add one with the value `0 issue "letsencrypt.org"`.

### Tell the site its address

Check that `NEXT_PUBLIC_SITE_URL` is `https://www.your-domain.pk`, both in Vercel (Production) and in `.env`. If you change it, redeploy. Links in emails, Google and the sitemap all use it.

## 8. The daily job

One job runs every morning. It starts and ends sales and sends reminders for tomorrow's bookings. It is already set in `vercel.json`, so there is nothing to create.

1. The job only works when `CRON_SECRET` is set for Production. Without it, the job is refused.
2. To see it, open the project, then **Observability**, **Schedules** and the **Cron Jobs** tab. **View Logs** shows each run. A good run answers `200`; `401` means the secret is missing.

It is set for 04:00 UTC, which is 9 in the morning in Pakistan. On the free plan Vercel runs it at any minute between 9:00 and 9:59. Vercel does not try again if a run fails, and it only runs for the live site, not for previews.

On the Pro plan you may run it every hour, so that sales start and end closer to their time: change `0 4 * * *` to `0 * * * *` in `vercel.json` and push.

## 9. The checklist

This checks the live shop from your computer:

```powershell
pnpm check:live
```

| It checks | How |
|---|---|
| Settings | Every value in `.env` is there and makes sense |
| Database | Both addresses answer, and all tables are up to date |
| Shop data | No sample accounts, delivery prices or codes, and nothing important is empty |
| Email | Sends one test email to `ADMIN_EMAIL` |
| Pictures | Uploads two tiny pictures, opens them, checks that strangers cannot open a payment screenshot, and deletes both |
| Site | Opens over HTTPS, redirects are right, the daily job is locked |
| Admin sign-in | Signs in once with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then signs out |

It changes nothing in your shop and never shows a password.

- **OK**: fine.
- **LOOK**: works, but read it before you open the shop.
- **FAIL**: fix this first, then run it again.

Before the domain works, test the Vercel address: `pnpm check:live --site https://your-project.vercel.app`. Two lines about the address will fail until `NEXT_PUBLIC_SITE_URL` matches. To leave out a part, add `--no-email`, `--no-upload`, `--no-login` or `--no-site`.

The script checks the values on your computer. Vercel has its own copy, so make sure they match. The sign-in check notices when the two use different databases.

**When all is well:**

1. Sign in at `https://www.your-domain.pk/admin`.
2. Open **Sign-in security** and switch on two-step sign-in. Keep the recovery codes on paper.
3. Empty `ADMIN_PASSWORD` in `.env`.

## 10. Remove the demo data

**If you followed part 3 with `SEED_DEMO="false"`, there is none. Go to part 11.**

With `"showroom"`, steps 1 to 3 below are enough: it adds no payment accounts, delivery zones, coupons, hours or prices for services.

If the live database was filled with samples:

1. Make a **snapshot** in Neon first (**Backup & Restore**). Removing cannot be undone from the admin.
2. In the admin open **Demo data** (only owners see it). It lists what will go: sample products, their reviews, brands, customers, coupons, service packages and extras, service pictures, the lookbook, the gallery, sample entries on the About page and Oil Finder suggestions.
3. Press **Remove demo data** and confirm.

What stays, on purpose: your own products, all orders and bookings, categories, cars, services, texts, settings and staff. A sample brand that one of your products uses also stays.

**These samples also stay, because you may have edited them. Fix them by hand:**

| Where | What to do |
|---|---|
| **Payment settings** | Delete the accounts named "SAMPLE ACCOUNT, DO NOT PAY" and add your own |
| **Shipping** | Replace the two zones marked "(sample)" and check the COD fee and limit |
| **Coupons** | Check that no code starting with `SAMPLE` is left |
| **Bookings → Hours and closed days** | Check the workshop hours |
| **Content → Services** | Check the "From" prices |

Then set `SEED_DEMO="false"` in `.env`, so that running the seed never brings the samples back, and run `pnpm check:live`. It fails as long as a sample account, zone or coupon is in use.

## 11. Your first real products

Start small. Twenty good products with real photos sell better than a thousand rows without any.

1. **Prepare.** Under **Brands**, add the brands you sell. Look through **Categories** and **Vehicles**, and add missing cars.
2. **Add one product by hand** under **Products → New product**. You will see what each field does. See [ADMIN-GUIDE.md](ADMIN-GUIDE.md).
3. **Download the template** under **Products → Import and export → Excel template**. Open **How to fill it in** on the same page.
4. **Fill in five rows.** Use status `draft`. Give every row its own SKU: the import uses it to find the product again.
5. **Import the five rows.** Choose the file, check that the columns match, press **Check the rows**, fix what is marked, then import.
6. **Look at them** in the shop's admin: price, category, cars and pictures.
7. **Import the rest**, up to 5,000 rows a file. For a big file, make a Neon snapshot first.
8. **Add pictures.** The import can fetch pictures from public `https://` links. Pictures on your computer are added in each product. A product without a picture stays a draft.
9. **Publish.** Set the status to published, one by one or with a second import.

To change prices or stock later, use **Export products**, edit the file and import it again. Rows with a known SKU update the product instead of adding a new one.

## 12. Open the shop

Fill these in first. Customers see them, or need them to order:

- [ ] **Settings**: address, city, map, opening hours, email, social links
- [ ] **Payment settings**: your real JazzCash, EasyPaisa and bank accounts. Switch off what you do not use.
- [ ] **Shipping**: delivery prices for your zones, the COD fee and the largest COD order
- [ ] **Bookings → Hours and closed days**: workshop hours. Nobody can book before this is done.
- [ ] **Content → Policies**: read each one, change what is not true for your shop, and tick **I have reviewed this page**
- [ ] **Content → Home page** and **About page**: your own pictures and story. See [MEDIA.md](MEDIA.md).
- [ ] **Vercel**: moved to the Pro plan
- [ ] `pnpm check:live` shows no FAIL
- [ ] **Backups**: the weekly copy is switched on. See [BACKUPS.md](BACKUPS.md).

Then test like a customer, on a phone, with mobile data:

- [ ] Place a Cash on Delivery order. The email arrives and the order is in the admin.
- [ ] Place a JazzCash order and upload a screenshot. Reject it, send it again, then verify it.
- [ ] Move the order to shipped with a tracking number. The customer page shows it.
- [ ] Book an oil change, then cancel it.
- [ ] Ask for a quote with a photo, and reply with a price.
- [ ] Cancel the test orders, so stock and reports are right.

Last, tell Google: add the site in [Search Console](https://search.google.com/search-console), paste the code it gives you under **Settings → Search engines**, and submit `https://www.your-domain.pk/sitemap.xml`.

## 13. Later changes, and going back

**New code** goes live by itself when it reaches `main` on GitHub. If it brings a new folder in `prisma/migrations`, update the tables first: run `pnpm db:deploy`, then push. [MAINTENANCE.md](MAINTENANCE.md) explains updates.

**The new version is broken?** On the project's page in Vercel, press **Instant Rollback** on the production deployment, then **Continue** and **Confirm Rollback**. The old version is back in seconds. After that, new pushes do not go live until you undo the rollback there. A rollback changes the code only, not the database.

**The data is wrong?** See [BACKUPS.md](BACKUPS.md).

### If something does not work

| What you see | Likely reason |
|---|---|
| The build fails with a database error | The tables or first content are missing. Do part 3, then redeploy. |
| The build fails while installing | `ENABLE_EXPERIMENTAL_COREPACK` is not set to `1` |
| Links in emails go to the wrong address | `NEXT_PUBLIC_SITE_URL` is wrong, or you did not redeploy after changing it |
| No emails | The domain is not verified in Resend, or `EMAIL_FROM` is on another domain. Look under **Emails** in Resend. |
| Pictures do not upload | One of the three Cloudinary values is wrong |
| "Payment verified" works but no reminders are sent | `CRON_SECRET` is missing in Vercel. Look at the job's log. |
| Nobody can order by courier | There are no delivery zones. Open **Shipping**. |
| The domain still shows the old site | The DNS change has not spread yet, or an old `A` or `AAAA` record is still there |
