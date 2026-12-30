# Looking after the site

For the person who looks after the code and the accounts. The shop owner's daily work is in [ADMIN-GUIDE.md](ADMIN-GUIDE.md).

## The rhythm

| How often | What | Time |
|---|---|---|
| Every week | The backup runs by itself. See that a new file appeared. | 1 minute |
| Every month | [Monthly check](#monthly-check) and small updates | 1 hour |
| Every 3 months | Try a backup, look at staff accounts, look at costs | 1 hour |
| When a security notice is urgent | Update that one package the same day | 30 minutes |

Never update in the days before Eid or a sale.

## Monthly check

**The site**

- [ ] Run `pnpm check:live`. No line says FAIL.
- [ ] Place a Cash on Delivery test order on a phone. The email arrives. Cancel the order.
- [ ] Vercel → **Observability** → **Schedules** → **Cron Jobs**: the daily job ran each day with answer `200`.
- [ ] Vercel → **Logs**: look for errors that repeat.

**The accounts**

- [ ] Vercel → **Usage**: no limit is close.
- [ ] Neon: storage and compute hours. The free plan stops at 1 GB per project and 100 compute hours a month.
- [ ] Cloudinary: credits used this month, of 25 on the free plan.
- [ ] Resend → **Emails**: few bounces. More than 100 emails a day needs a paid plan.
- [ ] The domain is paid for the next months. Switch on automatic renewal. **A forgotten domain takes the whole shop offline.**

**The data**

- [ ] The newest file in `backups` is less than a week old. See [BACKUPS.md](BACKUPS.md).
- [ ] Admin → **Staff**: everyone on the list still works here. Owners have two-step sign-in.
- [ ] Admin → **Activity log**: nothing you cannot explain.

**Google**

- [ ] Search Console → **Pages**: no new errors.
- [ ] [PageSpeed Insights](https://pagespeed.web.dev) for the home page, one category and one product. Mobile performance is 90 or more.

## Every three months

- [ ] **Restore a backup into an empty database** and look at a few orders. The steps are in [BACKUPS.md](BACKUPS.md). A backup that was never tried is only a hope.
- [ ] Read the policies again. Are delivery times and return rules still true?
- [ ] Look at the paid plans. Is each one still the right size?
- [ ] Copy the site's `.env` values to the password manager again, if any changed.

## Updating packages safely

The site uses other people's code. Updates fix security problems, but each can also break something. So: **small steps, always tested, never straight to the live site.**

### 1. Look

```powershell
pnpm audit --prod
```

```powershell
pnpm outdated
```

The first shows known security problems, the second shows what is new. The version numbers tell you the risk:

| Change | Example | Risk |
|---|---|---|
| Last number | 16.5.2 → 16.5.3 | Low. Take these every month. |
| Middle number | 16.5 → 16.6 | Medium. Read what changed. |
| First number | 16 → 17 | High. Plan a day, one package at a time. |

### 2. Make a branch

```powershell
git switch -c updates
```

### 3. Update

All small updates that `package.json` allows:

```powershell
pnpm update
```

Or one package, here Next.js. Its three parts must always have the same version:

```powershell
pnpm add next@16.5.3 eslint-config-next@16.5.3
```

**Three packages have rules:**

| Package | Rule |
|---|---|
| `prisma`, `@prisma/client`, `@prisma/adapter-pg` | Stay on 7.x and keep all three the same. npm offers 8.0 as "latest", but it is not finished. Always write the version. |
| `typescript` | Stay on 6.0.x until Next.js supports 7 |
| `next-auth` | A beta version. Read its notes before every update, and test sign-in by hand. |

pnpm waits a little before it takes brand-new versions, because bad ones are usually found in the first days. If it refuses a new version, the simplest answer is to wait. For an urgent security fix, add that exact version to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.

### 4. Test

`pnpm dev`, the unit tests and the browser tests need a database. The tests place real orders, so they refuse to run on any database that is not on this computer. If you have none, skip to step 5: GitHub runs all the tests with a database of its own.

```powershell
pnpm typecheck; pnpm lint; pnpm test; pnpm build
```

```powershell
pnpm test:e2e
```

### 5. Look at the preview

```powershell
git add package.json pnpm-lock.yaml pnpm-workspace.yaml; git commit -m "Update packages"; git push -u origin updates
```

Open a pull request on GitHub. Two things happen:

- **Checks** run: types, lint, unit tests, build, and the browser tests at four widths. All must be green.
- **Vercel makes a preview**: a complete copy of the site that uses the preview database. Open it and click through: home, a category, a product, the cart, checkout, a booking, and the admin.

### 6. Go live

Merge the pull request. Vercel puts it online in a few minutes. Open the live site and place one test order.

**Broken?** Use **Instant Rollback** in Vercel ([DEPLOYMENT.md](DEPLOYMENT.md), part 13). Then find the reason in peace.

### Known notice

`pnpm audit` shows notices for `domutils`. It comes with the email tool, which uses it to make the plain-text copy of the shop's own emails. Names and notes from customers are made harmless before they reach it. The risk here is low, and the notice goes away when the email package updates.

## Changing the database

A change to `prisma/schema.prisma` needs a migration. The order matters:

1. On a test database: `pnpm db:migrate` makes the migration file. Commit it.
2. Put it on the preview branch, and test the preview:

   ```powershell
   $env:DOTENV_CONFIG_PATH = '.env.local'; pnpm db:deploy; Remove-Item Env:DOTENV_CONFIG_PATH
   ```

3. Make a **snapshot** in Neon, or run `pnpm db:backup`.
4. Put it on the live database: `pnpm db:deploy`.
5. Merge the code.

Between steps 4 and 5 the old code runs on the new tables. Only **add** things in one release. Remove old columns in a later one, when no code uses them any more.

**Never run `pnpm db:migrate` or `prisma migrate reset` with the live addresses.** The first can offer to empty the database, the second does it.

## Changing a password or key

Do this at once if a key was seen by someone else, and when someone with access leaves.

| Key | Where to make a new one | What happens |
|---|---|---|
| `DATABASE_URL`, `DIRECT_URL` | Neon: reset the role's password | The site is down until Vercel has the new values. Do it at a quiet hour. |
| `CLOUDINARY_API_SECRET` | Cloudinary → API Keys | Uploads stop until it is updated. Links to private files are made new each time, so they keep working after. |
| `RESEND_API_KEY` | Resend → API Keys | No emails until it is updated |
| `CRON_SECRET` | Any new random text | Nothing visible |
| `AUTH_SECRET` | Any new random text | **Everyone is signed out, order links in old emails stop working, and staff must set up two-step sign-in again.** Only if it was really leaked. |

Change it in Vercel **and** in `.env`, redeploy, then run `pnpm check:live`. Delete the old key last.

## When the site is down

1. Open the site on mobile data. Is it only your internet?
2. Look at the status pages: [Vercel](https://www.vercel-status.com), [Neon](https://neonstatus.com), [Cloudinary](https://status.cloudinary.com), [Resend](https://resend-status.com).
3. Did a new version go live just before? Use **Instant Rollback**.
4. Vercel → **Logs** shows the error. "DATABASE_URL" or "connection" means the database: is the Neon project paused, or over its limit?
5. Tell customers on WhatsApp and Facebook that orders are taken by phone: 0323-6011476.

## Where to find what

| File | About |
|---|---|
| [DEPLOYMENT.md](DEPLOYMENT.md) | Setting everything up, and going back |
| [ADMIN-GUIDE.md](ADMIN-GUIDE.md) | The admin, for the owner and staff |
| [MEDIA.md](MEDIA.md) | Every picture and video: sizes and what works |
| [BACKUPS.md](BACKUPS.md) | Backups and restoring |
| [QA-REPORT.md](QA-REPORT.md) | What was tested, and known issues |
| [PERFORMANCE.md](PERFORMANCE.md) | Speed and size budgets |
| [SEO-REPORT.md](SEO-REPORT.md) | Search engines |
| [MOTION.md](MOTION.md) | Every animation |
| [CLAUDE.md](CLAUDE.md) | Rules for the code |
| [PLAN.md](PLAN.md), [PROGRESS.md](PROGRESS.md) | How it was planned, and what is done |
