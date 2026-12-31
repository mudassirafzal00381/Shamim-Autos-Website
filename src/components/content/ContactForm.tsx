'use client';

import { sendContactMessage } from '@/actions/contact';
import { CheckDraw } from '@/components/motion/CheckDraw';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { controlClasses, Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { TextField } from '@/components/ui/text-field';
import { whatsappLink } from '@/config/site';
import { useActionForm } from '@/hooks/use-action-form';
import { cn } from '@/lib/utils';
import { CONTACT_TOPICS } from '@/config/contact-topics';
import type { ContactInput } from '@/schemas/contact';

const schema = () => import('@/schemas/contact').then((file) => file.contactSchema);

const EMPTY: ContactInput = { name: '', phone: '', email: '', topic: 'part', message: '', website: '' };

export function ContactForm() {
  const { form, submit, message, done, pending, saved } = useActionForm({
    schema,
    defaultValues: EMPTY,
    action: sendContactMessage,
  });
  const error = form.formState.errors.message?.message;

  if (done)
    return (
      <div role="status" className="grid animate-pop-in justify-items-start gap-4">
        <span className="grid size-14 place-items-center rounded-pill border border-accent-ink text-accent-ink">
          <CheckDraw className="size-7" />
        </span>
        <h2 className="type-h3">Message sent</h2>
        <p className="text-muted type-body">
          We call or message you on the number you gave. In a hurry? Use WhatsApp.
        </p>
        <div className="flex flex-wrap gap-3">
          <WhatsAppButton href={whatsappLink()}>Open WhatsApp</WhatsAppButton>
          <Button type="button" variant="ghost" onClick={() => window.location.reload()}>
            Send another message
          </Button>
        </div>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField form={form} name="name" label="Your name" autoComplete="name" />
        <TextField
          form={form}
          name="phone"
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0333-1234567"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField form={form} name="email" label="Email (optional)" type="email" autoComplete="email" />
        <Field label="What is it about?" htmlFor="contact-topic">
          <select
            id="contact-topic"
            className={cn(controlClasses, 'h-12 px-4 type-body')}
            {...form.register('topic')}
          >
            {CONTACT_TOPICS.map((topic) => (
              <option key={topic.key} value={topic.key}>
                {topic.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Your message" htmlFor="contact-message" error={error}>
        <Textarea
          id="contact-message"
          rows={5}
          placeholder="Car, year and what you need"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? 'contact-message-note' : undefined}
          {...form.register('message')}
        />
      </Field>
      {/* People never see this field. Bots fill it in, and their message is dropped. */}
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...form.register('website')} />
      {message && <FormMessage>{message}</FormMessage>}
      <Button type="submit" size="lg" loading={pending} done={saved} className="sm:justify-self-start">
        Send message
      </Button>
    </form>
  );
}
