'use client';

import { Check, RotateCcw, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { deleteMessageAction, messageStatusAction } from '@/actions/admin-messages';
import { Button } from '@/components/ui/button';
import { HoldButton } from '@/components/ui/hold-button';
import type { ActionResult } from '@/lib/action-result';
import { toast } from '@/lib/toast';

export function MessageActions({ id, name, done }: { id: string; name: string; done: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (work: () => Promise<ActionResult>, success: string) =>
    start(async () => {
      const result = await work();
      if (!result.ok) return void toast.error(result.message);
      toast.success(success);
      router.refresh();
    });
  return (
    <>
      <Button
        size="sm"
        variant={done ? 'ghost' : 'secondary'}
        disabled={pending}
        onClick={() =>
          run(() => messageStatusAction(id, !done), done ? 'Back in the list.' : 'Marked as answered.')
        }
      >
        {done ? <RotateCcw aria-hidden /> : <Check aria-hidden />}
        {done ? 'Move back to waiting' : 'Mark as answered'}
      </Button>
      <HoldButton
        size="icon-sm"
        variant="ghost"
        aria-label={`Delete the message from ${name}`}
        disabled={pending}
        warning={`Delete the message from ${name}? This cannot be undone.`}
        onHold={() => run(() => deleteMessageAction(id), 'Message deleted.')}
      >
        <Trash2 aria-hidden />
      </HoldButton>
    </>
  );
}
