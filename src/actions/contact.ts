'use server';

import { after } from 'next/server';
import { type ActionResult, invalid, SERVER_PROBLEM, TOO_MANY } from '@/lib/action-result';
import { formatMobile } from '@/lib/phone';
import { contactTopicLabel } from '@/config/contact-topics';
import { type ContactInput, contactSchema } from '@/schemas/contact';
import { db } from '@/server/db';
import { allowRequest } from '@/server/rate-limit';
import { alertStaff } from '@/server/staff-alerts';

export async function sendContactMessage(input: ContactInput): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { website, email, ...values } = parsed.data;
  // A bot filled in the hidden field. It is told all went well, and nothing is saved.
  if (website) return { ok: true };

  try {
    if (!(await allowRequest('contact')) || !(await allowRequest('contact', values.phone))) return TOO_MANY;
    const saved = await db().contactMessage.create({ data: { ...values, email: email || null } });
    after(() =>
      alertStaff(
        'message',
        {
          type: 'message',
          title: `Message from ${values.name}`,
          body: values.message.slice(0, 140),
          href: `/admin/messages#${saved.id}`,
        },
        [
          ['Name', values.name],
          ['Mobile', formatMobile(values.phone)],
          ...(email ? ([['Email', email]] as [string, string][]) : []),
          ['About', contactTopicLabel(values.topic)],
          ['Message', values.message],
        ],
      ),
    );
    return { ok: true };
  } catch (error) {
    console.error('Contact message failed', error);
    return SERVER_PROBLEM;
  }
}
