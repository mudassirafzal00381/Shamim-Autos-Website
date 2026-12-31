import 'server-only';
import { pakistanDay } from '@/lib/days';
import { db } from '../db';
import { logActivity } from './activity';
import type { StaffActor } from './orders';

const dayLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Closed days from today on, soonest first. */
export async function closedDays() {
  const rows = await db().blockedDate.findMany({
    where: { date: { gte: new Date(`${pakistanDay(new Date())}T00:00:00Z`) } },
    orderBy: { date: 'asc' },
  });
  return rows.map(({ id, date, reason }) => ({ id, label: dayLabel.format(date), reason }));
}

/** Marks the shop as closed on a day. */
export async function blockDate(day: string, reason: string, actor: StaffActor) {
  const date = new Date(`${day}T00:00:00Z`);
  await db().$transaction(async (tx) => {
    const saved = await tx.blockedDate.upsert({
      where: { date },
      create: { date, reason: reason || null },
      update: { reason: reason || null },
    });
    await logActivity(
      {
        userId: actor.userId,
        action: 'create',
        entity: 'closed-day',
        entityId: saved.id,
        details: { day, reason },
      },
      tx,
    );
  });
}

export async function unblockDate(id: string, actor: StaffActor) {
  await db().$transaction(async (tx) => {
    const removed = await tx.blockedDate.delete({ where: { id } });
    await logActivity(
      {
        userId: actor.userId,
        action: 'delete',
        entity: 'closed-day',
        entityId: id,
        details: { day: removed.date.toISOString().slice(0, 10) },
      },
      tx,
    );
  });
}
