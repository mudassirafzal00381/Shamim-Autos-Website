'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, invalid } from '@/lib/action-result';
import { DAY_PATTERN } from '@/lib/days';
import {
  type AlertsInput,
  alertsSchema,
  type StoreInput,
  storeSchema,
  type TemplatesInput,
  templatesSchema,
} from '@/schemas/admin-settings';
import { blockDate, unblockDate } from '@/server/admin/closed-days';
import { withAdmin } from '@/server/admin/session';
import { saveAlertSettings, saveStoreSettings, saveTemplates } from '@/server/admin/settings';
import { refreshShop } from '@/server/refresh';

export async function storeSettingsAction(input: StoreInput): Promise<ActionResult> {
  return withAdmin('settings', async (admin) => {
    const parsed = storeSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await saveStoreSettings(parsed.data, admin);
    // The footer, page titles and maintenance mode are on every store page.
    refreshShop();
    return { ok: true };
  });
}

export async function alertSettingsAction(input: AlertsInput): Promise<ActionResult> {
  return withAdmin('settings', async (admin) => {
    const parsed = alertsSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await saveAlertSettings(parsed.data, admin);
    revalidatePath('/admin', 'layout');
    return { ok: true };
  });
}

export async function templatesAction(input: TemplatesInput): Promise<ActionResult> {
  return withAdmin('settings', async (admin) => {
    const parsed = templatesSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await saveTemplates(parsed.data, admin);
    revalidatePath('/admin', 'layout');
    return { ok: true };
  });
}

const closedDaySchema = z.object({
  day: z.string().regex(DAY_PATTERN, 'Choose a date.'),
  reason: z.string().trim().max(120, 'Keep this under 120 characters.').default(''),
});

/** The contact page's "Open now" badge knows the closed days. */
const refreshClosedDays = () => {
  revalidatePath('/contact');
  revalidatePath('/admin', 'layout');
};

export async function blockDateAction(input: z.input<typeof closedDaySchema>): Promise<ActionResult> {
  return withAdmin('settings', async (admin) => {
    const parsed = closedDaySchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await blockDate(parsed.data.day, parsed.data.reason, admin);
    refreshClosedDays();
    return { ok: true };
  });
}

export async function unblockDateAction(blockedId: string): Promise<ActionResult> {
  return withAdmin('settings', async (admin) => {
    if (!z.string().min(1).max(40).safeParse(blockedId).success)
      return { ok: false, message: 'That day was not found.' };
    await unblockDate(blockedId, admin);
    refreshClosedDays();
    return { ok: true };
  });
}
