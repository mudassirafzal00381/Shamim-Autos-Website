import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import { normalizeMobile } from '@/lib/phone';
import { db } from '../db';
import { logActivity } from './activity';
import { PAGE_SIZE, pageOf } from './lists';
import type { StaffActor } from './orders';

// Messages sent from the contact page. Staff answer by WhatsApp, phone or email, then mark them done.

export async function listMessages(params: Record<string, string | string[] | undefined>) {
  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const phone = q ? normalizeMobile(q) : null;
  const search: Prisma.ContactMessageWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { message: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
          ...(phone ? [{ phone }] : []),
        ],
      }
    : {};
  const show = params.show === 'done' || params.show === 'all' ? params.show : 'new';
  const status = show === 'all' ? undefined : show === 'done' ? ('DONE' as const) : ('NEW' as const);
  const where = { ...search, status };
  const page = pageOf(params);
  const [rows, total, waiting] = await Promise.all([
    db().contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db().contactMessage.count({ where }),
    db().contactMessage.count({ where: { ...search, status: 'NEW' } }),
  ]);
  return { rows, total, waiting, show, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function setMessageStatus(id: string, status: 'NEW' | 'DONE', actor: StaffActor) {
  await db().$transaction(async (tx) => {
    const before = await tx.contactMessage.findUniqueOrThrow({ where: { id }, select: { status: true } });
    await tx.contactMessage.update({ where: { id }, data: { status } });
    await logActivity(
      {
        userId: actor.userId,
        action: 'update',
        entity: 'message',
        entityId: id,
        before,
        after: { status },
      },
      tx,
    );
  });
}

export async function deleteMessage(id: string, actor: StaffActor) {
  await db().$transaction(async (tx) => {
    const row = await tx.contactMessage.delete({ where: { id } });
    await logActivity(
      {
        userId: actor.userId,
        action: 'delete',
        entity: 'message',
        entityId: id,
        details: { name: row.name },
      },
      tx,
    );
  });
}
