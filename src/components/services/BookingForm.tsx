'use client';

import { CalendarCheck, Check } from 'lucide-react';
import { trackBeforeLeaving } from '@/lib/analytics';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { bookServiceAction } from '@/actions/bookings';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/choice';
import { controlClasses, Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { TextField } from '@/components/ui/text-field';
import { useActionForm } from '@/hooks/use-action-form';
import { useBookingPrefill } from '@/hooks/use-booking-prefill';
import { splitAddons } from '@/lib/addons';
import { formatBookingTime } from '@/lib/booking-text';
import { formatPaisa } from '@/lib/money';
import { cn } from '@/lib/utils';
import { useBookingPick } from '@/stores/booking';
import { SlotPicker } from './SlotPicker';

export type BookingOptions = {
  service: 'oil-change' | 'decoration';
  packages: {
    id: string;
    name: string;
    description: string | null;
    includes: string[];
    pricePaisa: number | null;
  }[];
  oilBrands: string[];
  addons: { id: string; name: string; pricePaisa: number | null }[];
  offerings: { id: string; name: string }[];
};

const schema = () => import('@/schemas/services').then((file) => file.bookingSchema);
const select = cn(controlClasses, 'h-12 appearance-none px-4 type-body');

export function BookingForm({ service, packages, oilBrands, addons, offerings }: BookingOptions) {
  const [reload, setReload] = useState(0);
  const isOil = service === 'oil-change';

  const { form, submit, message, clearMessage, pending } = useActionForm({
    schema,
    defaultValues: {
      service,
      name: '',
      phone: '',
      email: '',
      vehicle: '',
      packageId: isOil
        ? (packages.find((item) => item.name === 'Standard')?.id ?? packages[0]?.id ?? '')
        : '',
      oilPreference: '',
      addonIds: [],
      offeringId: '',
      products: '',
      startsAt: '',
      notes: '',
    },
    action: async (values) => {
      const result = await bookServiceAction(values);
      // Someone took the time first: show the times again.
      if (!result.ok && result.fields?.startsAt) setReload((count) => count + 1);
      return result;
    },
    // The form stays busy until the new page opens, so a second tap cannot book twice. A full page load: the
    // private key in the address must never reach the statistics scripts.
    onDone: async (_, { reference, key }) => {
      await trackBeforeLeaving('booking_submitted', { service });
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- see above
      window.location.assign(`/bookings/${reference}?key=${key}&new=1`);
      await new Promise((resolve) => setTimeout(resolve, 8000));
    },
  });

  const garage = useBookingPrefill(form);

  // From a product page's "Book installation" link.
  useEffect(() => {
    const product = new URLSearchParams(window.location.search).get('product');
    if (product && !isOil && !form.getValues('products')) form.setValue('products', product.slice(0, 200));
  }, [form, isOil]);

  // A package card, the Oil Finder or a service row above filled in part of the form.
  const count = useBookingPick((state) => state.count);
  useEffect(() => {
    if (!count) return;
    const { packageId, offeringId, vehicle } = useBookingPick.getState();
    if (packageId) form.setValue('packageId', packageId, { shouldValidate: true });
    if (offeringId) form.setValue('offeringId', offeringId, { shouldValidate: true });
    if (vehicle) form.setValue('vehicle', vehicle, { shouldValidate: true });
  }, [count, form]);

  const [startsAt, packageId, addonIds] = useWatch({
    control: form.control,
    name: ['startsAt', 'packageId', 'addonIds'],
  });
  const chosen = packages.find((item) => item.id === packageId);
  const { included, offered } = splitAddons(addons, chosen?.includes ?? []);
  // An extra the newly chosen package already covers must not be paid for twice.
  const extra = included.find((addon) => addonIds.includes(addon.id))?.id;
  useEffect(() => {
    if (extra)
      form.setValue(
        'addonIds',
        form.getValues('addonIds').filter((id) => id !== extra),
      );
  }, [extra, form]);
  const prices = [chosen, ...offered.filter((addon) => addonIds.includes(addon.id))].map(
    (item) => item?.pricePaisa ?? null,
  );
  const total = prices.includes(null) ? null : prices.reduce<number>((sum, price) => sum + price!, 0);
  const setSlot = useCallback(
    (value: string) => {
      form.setValue('startsAt', value, { shouldValidate: Boolean(value) });
      // "Someone just booked that time" is over once another time is chosen.
      if (value) clearMessage();
    },
    [form, clearMessage],
  );
  const error = (name: Parameters<typeof form.getFieldState>[0]) =>
    form.getFieldState(name, form.formState).error?.message;

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-8"
      aria-label={isOil ? 'Book an oil change' : 'Book an installation'}
    >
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
          hint="We call or WhatsApp you on this number."
        />
        <TextField
          form={form}
          name="vehicle"
          label="Your car"
          placeholder="Toyota Corolla 2019"
          list={garage.length ? 'garage-cars' : undefined}
          hint={garage.length ? 'Pick from your garage or type another car.' : undefined}
        />
        {garage.length > 0 && (
          <datalist id="garage-cars">
            {garage.map((car) => (
              <option key={car} value={car} />
            ))}
          </datalist>
        )}
        <TextField
          form={form}
          name="email"
          label="Email (optional)"
          type="email"
          autoComplete="email"
          hint="For your confirmation and a reminder the day before."
        />
      </div>

      {isOil && packages.length > 0 && (
        <fieldset className="grid gap-3">
          <legend className="mb-2 font-medium type-small">Package</legend>
          <Controller
            control={form.control}
            name="packageId"
            render={({ field }) => (
              <div className="grid gap-2 sm:grid-cols-3">
                {packages.map((item) => (
                  <label
                    key={item.id}
                    className={cn(
                      'flex min-h-14 cursor-pointer items-center gap-3 rounded-control border px-4 py-3 transition-[border-color,box-shadow] duration-fast has-focus-visible:shadow-glow-sm',
                      field.value === item.id
                        ? 'border-neon shadow-glow-sm'
                        : 'border-control hover:border-fg',
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name={field.name}
                        value={item.id}
                        checked={field.value === item.id}
                        onChange={() => field.onChange(item.id)}
                        className="size-5 shrink-0 accent-[var(--color-neon)]"
                      />
                      <span className="grid">
                        <span className="flex flex-wrap gap-x-3 font-semibold type-body">
                          {item.name}
                          <span className="tabular-nums">
                            {item.pricePaisa === null ? 'Ask us' : formatPaisa(item.pricePaisa)}
                          </span>
                        </span>
                        {item.description && (
                          <span className="text-muted type-small">{item.description}</span>
                        )}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          />
          {error('packageId') && (
            <p role="alert" className="text-danger-ink type-small">
              {error('packageId')}
            </p>
          )}
        </fieldset>
      )}

      {isOil && (
        <Field
          label="Oil preference (optional)"
          htmlFor="field-oilPreference"
          hint="We use your brand when it is in stock."
        >
          <select id="field-oilPreference" className={select} {...form.register('oilPreference')}>
            <option value="">No preference, recommend one</option>
            {oilBrands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </Field>
      )}

      {!isOil && offerings.length > 0 && (
        <Field label="What should we fit or do?" htmlFor="field-offeringId" error={error('offeringId')}>
          <select
            id="field-offeringId"
            className={select}
            aria-invalid={Boolean(error('offeringId')) || undefined}
            aria-describedby={error('offeringId') ? 'field-offeringId-note' : undefined}
            {...form.register('offeringId')}
          >
            <option value="" disabled>
              Choose a service
            </option>
            {offerings.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
      )}

      {addons.length > 0 && (
        <fieldset className="grid gap-1">
          <legend className="mb-2 font-medium type-small">Add-ons (optional)</legend>
          <Controller
            control={form.control}
            name="addonIds"
            render={({ field }) => (
              <div className="grid gap-x-6 sm:grid-cols-2">
                {included.map((addon) => (
                  <p key={addon.id} className="flex min-h-11 items-center gap-3 text-muted type-body">
                    <Check className="mx-1 size-4 shrink-0 text-accent-ink" strokeWidth={3} aria-hidden />
                    {addon.name}, included in {chosen?.name}
                  </p>
                ))}
                {offered.map((addon) => (
                  <Checkbox
                    key={addon.id}
                    label={`${addon.name}${addon.pricePaisa === null ? '' : `, ${formatPaisa(addon.pricePaisa)}`}`}
                    checked={field.value.includes(addon.id)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked ? [...field.value, addon.id] : field.value.filter((id) => id !== addon.id),
                      )
                    }
                  />
                ))}
              </div>
            )}
          />
        </fieldset>
      )}

      {!isOil && (
        <Field
          label="Products bought or to buy (optional)"
          htmlFor="field-products"
          hint="For example, seat covers you bought here, or an LED kit you want ready."
          error={error('products')}
        >
          <Textarea id="field-products" rows={3} className="min-h-24" {...form.register('products')} />
        </Field>
      )}

      <SlotPicker
        service={service}
        value={startsAt}
        onChange={setSlot}
        error={error('startsAt')}
        reload={reload}
      />

      <Field label="Notes (optional)" htmlFor="field-notes" error={error('notes')}>
        <Textarea
          id="field-notes"
          rows={3}
          className="min-h-24"
          placeholder="Anything we should know before you arrive"
          {...form.register('notes')}
        />
      </Field>

      <div className="grid gap-4">
        {(startsAt || total !== null) && (
          <dl
            aria-live="polite"
            className="grid gap-2 rounded-card border border-line bg-raised p-4 type-body [&>div]:flex [&>div]:flex-wrap [&>div]:justify-between [&>div]:gap-x-4"
          >
            <div>
              <dt className="text-muted">Your time</dt>
              <dd className="font-medium">
                {startsAt ? formatBookingTime(new Date(startsAt)) : 'Choose a time above'}
              </dd>
            </div>
            {total !== null && (
              <div>
                <dt className="text-muted">To pay at the shop</dt>
                <dd className="font-bold tabular-nums">{formatPaisa(total)}</dd>
              </div>
            )}
          </dl>
        )}
        {message && <FormMessage>{message}</FormMessage>}
        <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto sm:justify-self-start">
          <CalendarCheck aria-hidden />
          {isOil ? 'Book oil change' : 'Book installation'}
        </Button>
        <p className="text-muted type-small">Pay when the work is done. Move or cancel online.</p>
      </div>
    </form>
  );
}
