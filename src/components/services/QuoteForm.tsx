'use client';

import { scrollBehavior } from '@/lib/motion';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DrawnCheck } from '@/components/order/DrawnCheck';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { TextField } from '@/components/ui/text-field';
import { whatsappLink } from '@/config/site';
import { useBookingPrefill } from '@/hooks/use-booking-prefill';
import { useActionForm } from '@/hooks/use-action-form';
import { type ActionResult, SERVER_PROBLEM } from '@/lib/action-result';
import { pakistanDay } from '@/lib/slots';
import { MAX_QUOTE_PHOTOS } from '@/config/uploads';
import type { QuoteInput } from '@/schemas/services';
import { type Photo, PhotoDrop } from './PhotoDrop';

const schema = () => import('@/schemas/services').then((file) => file.quoteSchema);

type Sent = { reference: string; photosMissing: number };

type Props = {
  service: 'turning' | 'decoration';
  descriptionHint: string;
  measurements?: boolean;
};

async function send(values: QuoteInput, photos: Photo[]): Promise<ActionResult<Sent>> {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) body.set(key, value);
  photos.forEach((photo, index) => body.append('photos', photo.blob, `photo-${index + 1}.jpg`));
  const response = await fetch('/api/quotes', { method: 'POST', body });
  // The host itself may refuse a large request, and its answer is not ours.
  return (await response.json().catch(() => ({
    ok: false,
    message:
      response.status === 413
        ? 'The photos are too large together. Send fewer or smaller ones.'
        : SERVER_PROBLEM.message,
  }))) as ActionResult<Sent>;
}

export function QuoteForm({ service, descriptionHint, measurements = false }: Props) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [sent, setSent] = useState<Sent | null>(null);
  const today = pakistanDay(new Date());
  const thanks = useRef<HTMLDivElement>(null);

  // The form is gone once it is sent: bring the answer into view where the form was.
  useEffect(() => {
    if (!sent || !thanks.current) return;
    thanks.current.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
    thanks.current.focus({ preventScroll: true });
  }, [sent]);

  const { form, submit, message, pending } = useActionForm({
    schema,
    defaultValues: {
      service,
      name: '',
      phone: '',
      email: '',
      vehicle: '',
      description: '',
      measurements: '',
      preferredDate: '',
    },
    action: (values) => send(values, photos),
    onDone: (_, result) => {
      setSent(result);
      setPhotos([]);
    },
  });
  useBookingPrefill(form);
  const error = (name: Parameters<typeof form.getFieldState>[0]) =>
    form.getFieldState(name, form.formState).error?.message;

  if (sent)
    return (
      <div
        ref={thanks}
        tabIndex={-1}
        role="status"
        className="grid justify-items-center gap-4 py-6 text-center outline-none"
      >
        <DrawnCheck />
        <h3 className="text-chrome type-h3">We have your request</h3>
        <p className="max-w-md text-muted type-body">
          Your request number is <span className="font-mono text-fg">{sent.reference}</span>. We call or
          WhatsApp you with a price, usually within one working day.
        </p>
        {sent.photosMissing > 0 && (
          <p className="max-w-md text-warn-ink type-body">
            We could not save your photos. Send them to us on WhatsApp with your request number.
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <WhatsAppButton href={whatsappLink(`Hi Shamim Autos, about my quote request ${sent.reference}.`)}>
            Message us on WhatsApp
          </WhatsAppButton>
          <Button type="button" variant="secondary" onClick={() => (form.reset(), setSent(null))}>
            Send another request
          </Button>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="grid gap-6" aria-label="Request a quote">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField form={form} name="name" label="Your name" autoComplete="name" />
        <TextField
          form={form}
          name="phone"
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="03XX XXXXXXX"
        />
        <TextField form={form} name="vehicle" label="Car (optional)" placeholder="Suzuki Mehran 2015" />
        <TextField form={form} name="email" label="Email (optional)" type="email" autoComplete="email" />
      </div>
      <Field
        label="What do you need?"
        htmlFor="field-description"
        hint={descriptionHint}
        error={error('description')}
      >
        <Textarea
          id="field-description"
          rows={4}
          aria-invalid={Boolean(error('description')) || undefined}
          aria-describedby="field-description-note"
          {...form.register('description')}
        />
      </Field>
      {measurements && (
        <Field
          label="Measurements (optional)"
          htmlFor="field-measurements"
          hint="Inner and outer diameter, length or thickness, in mm. Rough sizes are fine."
          error={error('measurements')}
        >
          <Textarea
            id="field-measurements"
            rows={2}
            className="min-h-20"
            {...form.register('measurements')}
          />
        </Field>
      )}
      <PhotoDrop photos={photos} onChange={setPhotos} max={MAX_QUOTE_PHOTOS} disabled={pending} />
      <TextField
        form={form}
        name="preferredDate"
        label={service === 'turning' ? 'Preferred drop-off date (optional)' : 'Preferred date (optional)'}
        type="date"
        min={today}
        className="sm:max-w-xs"
      />
      <div className="grid gap-4">
        {message && <FormMessage>{message}</FormMessage>}
        <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto sm:justify-self-start">
          <Send aria-hidden />
          {pending && photos.length ? 'Sending photos…' : 'Request a quote'}
        </Button>
      </div>
    </form>
  );
}
