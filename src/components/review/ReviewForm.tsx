'use client';

import { useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { type Photo, PhotoDrop } from '@/components/ui/photo-drop';
import { Button } from '@/components/ui/button';
import { Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { TextField } from '@/components/ui/text-field';
import { MAX_REVIEW_PHOTOS } from '@/config/uploads';
import { useActionForm } from '@/hooks/use-action-form';
import { type ActionResult, SERVER_PROBLEM } from '@/lib/action-result';
import type { ReviewInput } from '@/schemas/review';
import { StarPicker } from './StarPicker';

const schema = () => import('@/schemas/review').then((file) => file.reviewSchema);

type Sent = { photosMissing: number };
type Props = {
  number: string;
  /** Private link key. Not needed for the signed-in owner of the order. */
  accessKey?: string;
  itemId: string;
  productName: string;
  onSent: (sent: Sent) => void;
  onCancel: () => void;
};

/** The review of one part. Only loaded when somebody opens it. */
export default function ReviewForm({ number, accessKey, itemId, productName, onSent, onCancel }: Props) {
  const [photos, setPhotos] = useState<Photo[]>([]);

  const send = async (values: ReviewInput): Promise<ActionResult<Sent>> => {
    const body = new FormData();
    body.set('number', number);
    if (accessKey) body.set('key', accessKey);
    body.set('itemId', itemId);
    body.set('rating', values.rating);
    body.set('title', values.title);
    body.set('body', values.body);
    photos.forEach((photo, index) => body.append('photos', photo.blob, `photo-${index + 1}.jpg`));
    const response = await fetch('/api/reviews', { method: 'POST', body });
    // The host itself may refuse a large request, and its answer is not ours.
    return (await response.json().catch(() => ({
      ok: false,
      message:
        response.status === 413
          ? 'The photos are too large together. Send fewer or smaller ones.'
          : SERVER_PROBLEM.message,
    }))) as ActionResult<Sent>;
  };

  const { form, submit, message, pending, saved } = useActionForm({
    schema,
    defaultValues: { title: '', body: '' },
    action: send,
    onDone: (_, result) => onSent(result),
  });
  const error = (name: 'rating' | 'body') => form.getFieldState(name, form.formState).error?.message;
  const rating = useWatch({ control: form.control, name: 'rating' }) ?? '';

  // The button that opened the form is gone, so the keyboard moves on to the stars.
  const { setFocus } = form;
  useEffect(() => setFocus('rating'), [setFocus]);

  return (
    <form onSubmit={submit} noValidate className="grid max-w-2xl gap-5" aria-label={`Review ${productName}`}>
      <StarPicker id="review-rating" value={rating} error={error('rating')} field={form.register('rating')} />
      <TextField form={form} name="title" label="Headline (optional)" maxLength={80} />
      <Field
        label="Your review"
        htmlFor="field-body"
        hint="Which car is it on? Does it fit, and how is the quality?"
        error={error('body')}
      >
        <Textarea
          id="field-body"
          rows={4}
          maxLength={2000}
          aria-invalid={Boolean(error('body')) || undefined}
          aria-describedby="field-body-note"
          {...form.register('body')}
        />
      </Field>
      <PhotoDrop photos={photos} onChange={setPhotos} max={MAX_REVIEW_PHOTOS} disabled={pending} redraw />
      <p className="text-muted type-small">We show your first name and the first letter of your last name.</p>
      {message && <FormMessage>{message}</FormMessage>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={pending} done={saved}>
          Send review
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
