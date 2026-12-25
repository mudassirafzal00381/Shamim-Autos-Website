# Database backups

There are two safety nets. Use Neon's own history for a mistake made in the last hours, and the weekly copy for anything older or if the Neon account itself is lost.

## 1. Neon: go back in time

| Neon plan | How far back |
|---|---|
| Free | 6 hours (less after more than 1 GB of changes) |
| Launch | up to 7 days, 1 day unless you raise it |
| Scale | up to 30 days, 1 day unless you raise it |

**On the free plan, a mistake found the next morning can no longer be undone here.** Once real orders come in, move to Launch and set the history window to 7 days.

To go back:

1. Open the project in the [Neon console](https://console.neon.tech) and choose the branch the shop uses.
2. Open **Backup & Restore**, then **Restore from history**.
3. Pick the moment just before the mistake. **Query at timestamp** shows the data as it was, without changing anything. Check there first.
4. Press **Next**, then **Restore**.

The address of the database stays the same, so the site needs no change. Everything in the database goes back, including orders placed since that moment. Neon keeps the state from before the restore as a branch named `…_old_…`, so nothing is lost: orders from the gap can be looked up there.

Before a risky change (a large import, a new migration), make a **snapshot** on the same page. The free plan keeps one.

Checked in Neon's documentation on 24 December 2026: [instant restore](https://neon.com/docs/introduction/branch-restore), [plans](https://neon.com/docs/introduction/plans).

## 2. The weekly copy

```powershell
pnpm db:backup
```

It reads the database named in `.env` (`DIRECT_URL`) and saves one compressed file in `backups/`. All tables are read at the same moment. The file is read back and checked before it counts, and the last 12 are kept. Set `BACKUP_DIR` in `.env` to save somewhere else, such as a folder that syncs to a cloud drive.

**The file holds customers' names, numbers and addresses.** Keep it private. Git ignores the folder. It is not made on GitHub, because this repository is public and so are its files. Sign-in sessions and password reset links are left out.

It does not hold pictures. Those are in Cloudinary.

### Every week, by itself (Windows)

Run this once, in PowerShell, on the computer that has the project and its `.env`. It runs on Mondays at 10:00, or as soon as the computer is on after that.

```powershell
$do = New-ScheduledTaskAction -Execute 'cmd.exe' -Argument '/c pnpm db:backup >> backups\log.txt 2>&1' -WorkingDirectory 'D:\Projects\Shamim Autos'; $when = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 10am; $set = New-ScheduledTaskSettingsSet -StartWhenAvailable; New-Item -ItemType Directory -Force 'D:\Projects\Shamim Autos\backups' | Out-Null; Register-ScheduledTask -TaskName 'Shamim Autos backup' -Action $do -Trigger $when -Settings $set
```

Look in the `backups` folder now and then: the newest file should be less than a week old.

### Checking and restoring

```powershell
pnpm db:backup check backups/shamim-2026-12-28T05-00-00.jsonl.gz
```

A copy only goes into an **empty** database, so it can never overwrite the live one:

1. Make a new, empty database in Neon and put its two addresses in `.env`.
2. `pnpm db:deploy` makes the tables. Do not run the seed.
3. `pnpm db:restore backups/<file>`. It is all or nothing: if anything is wrong, the database stays empty.
4. Look at a few orders, then put the new addresses in Vercel and deploy again.

Try this once before launch, and once or twice a year after that. A backup nobody has restored is only a hope.
