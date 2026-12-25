import 'dotenv/config';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { PassThrough, Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGunzip, createGzip } from 'node:zlib';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

// pnpm db:backup              saves every table to backups/shamim-<date>.jsonl.gz
// pnpm db:backup check <file> reads a backup back and checks that it is complete
// pnpm db:restore <file>      fills an EMPTY, migrated database from a backup
// How to run it every week, and what to do in an emergency: BACKUPS.md

const FOLDER = path.resolve(process.env.BACKUP_DIR || 'backups');
const KEEP = 12;
const PAGE = 500;
/** Short-lived records. Leaving them out also means a stolen backup signs nobody in. */
const SKIP = new Set(['_prisma_migrations', 'RateLimit', 'AdminSession', 'Session', 'VerificationToken']);

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) fail('Set DIRECT_URL (or DATABASE_URL) in .env first.');
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const quote = (name: string) => `"${name.replaceAll('"', '""')}"`;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const tables = async () =>
  (
    await db.$queryRawUnsafe<{ name: string }[]>(
      `select table_name as name from information_schema.tables
       where table_schema = 'public' and table_type = 'BASE TABLE' order by 1`,
    )
  )
    .map(({ name }) => name)
    .filter((name) => !SKIP.has(name));

const migrations = async () =>
  (
    await db.$queryRawUnsafe<{ name: string }[]>(
      'select migration_name as name from "_prisma_migrations" where finished_at is not null order by 1',
    )
  ).map(({ name }) => name);

type Line =
  | { kind: 'start'; version: 1; at: string; migrations: string[] }
  | { kind: 'table'; name: string }
  | { kind: 'row'; row: unknown }
  | { kind: 'end'; rows: number; sha256: string };

async function backup() {
  await mkdir(FOLDER, { recursive: true });
  const at = new Date().toISOString();
  const file = path.join(FOLDER, `shamim-${at.slice(0, 19).replaceAll(':', '-')}.jsonl.gz`);
  const hash = createHash('sha256');
  let rows = 0;

  // One snapshot for all tables, so an order never appears without its items.
  await db.$transaction(
    async (tx) => {
      const names = await tables();
      async function* lines() {
        const line = (value: Line) => {
          const text = `${JSON.stringify(value)}\n`;
          if (value.kind !== 'end') hash.update(text);
          return text;
        };
        yield line({ kind: 'start', version: 1, at, migrations: await migrations() });
        for (const name of names) {
          yield line({ kind: 'table', name });
          await tx.$executeRawUnsafe(
            `declare backup no scroll cursor for select to_jsonb(t) as row from ${quote(name)} t`,
          );
          for (;;) {
            const page = await tx.$queryRawUnsafe<{ row: unknown }[]>(`fetch ${PAGE} from backup`);
            for (const { row } of page) {
              rows++;
              yield line({ kind: 'row', row });
            }
            if (page.length < PAGE) break;
          }
          await tx.$executeRawUnsafe('close backup');
        }
        yield line({ kind: 'end', rows, sha256: hash.copy().digest('hex') });
      }
      // Written under another name first, so a run that stops halfway never looks like a backup.
      await pipeline(Readable.from(lines()), createGzip({ level: 9 }), createWriteStream(`${file}.part`));
    },
    { isolationLevel: 'RepeatableRead', timeout: 30 * 60_000, maxWait: 30_000 },
  );
  await rename(`${file}.part`, file);
  await read(file, async () => {});
  console.log(`Saved ${rows} records to ${file}`);

  const old = (await readdir(FOLDER))
    .filter((name) => /^shamim-[\dT-]+\.jsonl\.gz$/.test(name))
    .sort()
    .slice(0, -KEEP);
  for (const name of old) await rm(path.join(FOLDER, name));
  if (old.length) console.log(`Removed ${old.length} older than the last ${KEEP}.`);
}

/** Reads every line and stops with an error if the file was cut short or changed. */
async function read(file: string, each: (line: Line) => Promise<void>) {
  const hash = createHash('sha256');
  const text = new PassThrough();
  const reading = pipeline(createReadStream(file), createGunzip(), text);
  // Reported below, once the lines that did arrive have been read.
  reading.catch(() => text.end());
  let rows = 0;
  let complete = false;
  for await (const raw of createInterface({ input: text, crlfDelay: Infinity })) {
    const line = JSON.parse(raw) as Line;
    if (line.kind === 'end') {
      if (line.rows !== rows || line.sha256 !== hash.digest('hex'))
        throw new Error('This backup is damaged.');
      complete = true;
      break;
    }
    hash.update(`${raw}\n`);
    if (line.kind === 'row') rows++;
    await each(line);
  }
  await reading;
  if (!complete) throw new Error('This backup is not complete.');
  return rows;
}

async function restore(file: string) {
  // Read it once in full before touching the database.
  await read(file, async (line) => {
    if (line.kind !== 'start') return;
    const here = await migrations();
    const missing = line.migrations.filter((name) => !here.includes(name));
    if (missing.length)
      throw new Error(`Run "pnpm db:deploy" first. This database lacks: ${missing.join(', ')}`);
  });
  for (const name of await tables()) {
    const [{ used }] = await db.$queryRawUnsafe<[{ used: boolean }]>(
      `select exists(select 1 from ${quote(name)}) as used`,
    );
    if (used)
      fail(
        `"${name}" already has records. A backup only goes into an empty database, so nothing was changed.`,
      );
  }

  await db.$transaction(
    async (tx) => {
      // Tables point at each other, so the links are taken off, and put back (and so checked) at the end.
      const links = await tx.$queryRawUnsafe<{ table: string; name: string; definition: string }[]>(
        `select conrelid::regclass::text as table, conname as name, pg_get_constraintdef(oid) as definition
         from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace`,
      );
      for (const link of links)
        await tx.$executeRawUnsafe(`alter table ${link.table} drop constraint ${quote(link.name)}`);
      // The search text comes from the backup. Its triggers would write it again from half-filled tables.
      const names = await tables();
      for (const name of names) await tx.$executeRawUnsafe(`alter table ${quote(name)} disable trigger user`);
      let table = '';
      let page: unknown[] = [];
      const save = async () => {
        if (page.length)
          await tx.$executeRawUnsafe(
            `insert into ${quote(table)} select * from jsonb_populate_recordset(null::${quote(table)}, $1::jsonb)`,
            JSON.stringify(page),
          );
        page = [];
      };
      await read(file, async (line) => {
        if (line.kind === 'table') {
          await save();
          table = line.name;
        } else if (line.kind === 'row') {
          page.push(line.row);
          if (page.length === PAGE) await save();
        }
      });
      await save();
      for (const name of names) await tx.$executeRawUnsafe(`alter table ${quote(name)} enable trigger user`);
      for (const link of links)
        await tx.$executeRawUnsafe(
          `alter table ${link.table} add constraint ${quote(link.name)} ${link.definition}`,
        );
    },
    { timeout: 30 * 60_000, maxWait: 30_000 },
  );
  console.log(`Restored ${path.basename(file)}. Staff and customers need to sign in again.`);
}

const [command = 'save', file] = process.argv.slice(2);
try {
  if (command === 'save') await backup();
  else if (!file) fail(`Name the backup file: pnpm db:backup ${command} backups/<file>`);
  else if (command === 'check') console.log(`Complete: ${await read(file, async () => {})} records.`);
  else if (command === 'restore') await restore(file);
  else fail(`"${command}" is not known. Use save, check or restore.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
