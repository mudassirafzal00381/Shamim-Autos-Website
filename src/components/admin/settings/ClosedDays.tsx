'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { blockDateAction, unblockDateAction } from '@/actions/admin-settings';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { toast } from '@/lib/toast';

/** One-off days the shop is shut, such as Eid. The contact page's "Open now" badge follows them. */
export function ClosedDays({
  days,
  today,
}: {
  days: { id: string; label: string; reason: string | null }[];
  today: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [day, setDay] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  return (
    <div className="grid gap-4">
      <form
        noValidate
        className="grid items-end gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          start(async () => {
            const result = await blockDateAction({ day, reason });
            if (!result.ok) {
              setErrors(result.fields ?? { day: result.message });
              return;
            }
            setErrors({});
            setDay('');
            setReason('');
            toast.success('The shop shows as closed on that day.');
            router.refresh();
          });
        }}
      >
        <Field label="Date" htmlFor="closed-day" error={errors.day}>
          <Input
            id="closed-day"
            type="date"
            min={today}
            className="h-11 px-3"
            value={day}
            onChange={(event) => setDay(event.target.value)}
          />
        </Field>
        <Field label="Reason (optional)" htmlFor="closed-reason" error={errors.reason}>
          <Input
            id="closed-reason"
            className="h-11"
            placeholder="Eid ul Fitr"
            maxLength={120}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </Field>
        <Button type="submit" loading={pending}>
          Close this day
        </Button>
      </form>
      {days.length ? (
        <ul className="grid gap-2">
          {days.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-control border border-line p-3"
            >
              <span className="type-small">
                <span className="font-medium">{item.label}</span>
                {item.reason && <span className="text-muted"> · {item.reason}</span>}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  start(async () => {
                    const result = await unblockDateAction(item.id);
                    if (result.ok) {
                      toast.success('The shop shows as open again.');
                      router.refresh();
                    } else toast.error(result.message);
                  })
                }
              >
                Open again
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted type-small">No closed days coming up.</p>
      )}
    </div>
  );
}
