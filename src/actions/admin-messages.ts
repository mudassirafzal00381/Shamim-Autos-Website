'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { ActionResult } from '@/lib/action-result';
import { deleteMessage, setMessageStatus } from '@/server/admin/messages';
import { withAdmin } from '@/server/admin/session';

const id = z.string().min(1).max(40);
const missing = { ok: false as const, message: 'That message was not found. Reload the page.' };

export async function messageStatusAction(messageId: string, done: boolean): Promise<ActionResult> {
  return withAdmin('messages', async (admin) => {
    if (!id.safeParse(messageId).success) return missing;
    await setMessageStatus(messageId, done ? 'DONE' : 'NEW', admin);
    revalidatePath('/admin', 'layout');
    return { ok: true };
  });
}

export async function deleteMessageAction(messageId: string): Promise<ActionResult> {
  return withAdmin('messages', async (admin) => {
    if (!id.safeParse(messageId).success) return missing;
    await deleteMessage(messageId, admin);
    revalidatePath('/admin', 'layout');
    return { ok: true };
  });
}
