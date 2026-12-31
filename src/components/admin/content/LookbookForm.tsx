'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { Controller } from 'react-hook-form';
import { deleteLookbookAction, lookbookAction } from '@/actions/admin-content';
import { PictureField } from '@/components/admin/PictureField';
import { type PickableProduct, ProductPicker } from '@/components/admin/ProductPicker';
import { useUnsavedGuard } from '@/components/admin/useUnsavedGuard';
import { Button } from '@/components/ui/button';
import { HoldButton } from '@/components/ui/hold-button';
import { controlClasses, Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { TextField } from '@/components/ui/text-field';
import { useActionForm } from '@/hooks/use-action-form';
import { LOOK_CATEGORIES, slugify } from '@/lib/content';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { type LookbookInput, lookbookSchema } from '@/schemas/admin-content';

export function LookbookForm({
  itemId,
  initial,
  products,
}: {
  itemId: string | null;
  initial: LookbookInput;
  products: PickableProduct[];
}) {
  const router = useRouter();
  const [slugTouched, setSlugTouched] = useState(Boolean(itemId));
  const [removing, startRemove] = useTransition();
  const { form, submit, message, pending, saved } = useActionForm({
    schema: lookbookSchema,
    defaultValues: initial,
    action: (values) => lookbookAction(itemId, values),
    onDone: (current, result) => {
      current.reset(current.getValues());
      toast.success('Look saved.');
      if (!itemId) router.push(`/admin/content/lookbook/${result.id}`);
      router.refresh();
    },
  });
  useUnsavedGuard(form.formState.isDirty && !pending && !removing);
  const title = form.watch('title');
  useEffect(() => {
    // A new item's address follows its title until staff edit the address themselves.
    if (!slugTouched) form.setValue('slug', slugify(title), { shouldDirty: true });
  }, [title, slugTouched, form]);
  const media = form.watch('mediaUrls');

  const remove = () => {
    if (!itemId) return;
    startRemove(async () => {
      const result = await deleteLookbookAction(itemId);
      if (!result.ok) return toast.error(result.message);
      form.reset(form.getValues());
      toast.success('Look deleted.');
      router.push('/admin/content/lookbook');
      router.refresh();
    });
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField form={form} name="title" label="Title" placeholder="Civic X full ambient kit" />
        <TextField
          form={form}
          name="slug"
          label="Address"
          hint="The end of the link: /lookbook/…"
          spellCheck={false}
          onInput={() => setSlugTouched(true)}
        />
        <TextField form={form} name="vehicle" label="Car" placeholder="Honda Civic 2020" />
        <Field label="Category" htmlFor="look-category" error={form.formState.errors.category?.message}>
          <select
            id="look-category"
            className={cn(controlClasses, 'h-12 px-3 type-body')}
            {...form.register('category')}
          >
            {LOOK_CATEGORIES.map((category) => (
              <option key={category.key} value={category.key}>
                {category.label}
              </option>
            ))}
          </select>
        </Field>
        <TextField form={form} name="sortOrder" inputMode="numeric" label="Order" hint="Lower first." />
      </div>
      <Field
        label="What was done"
        htmlFor="look-description"
        error={form.formState.errors.description?.message}
      >
        <Textarea id="look-description" rows={4} className="min-h-28" {...form.register('description')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="coverUrl"
          render={({ field, fieldState }) => (
            <PictureField
              label="Main picture (after)"
              folder="content"
              wide
              value={field.value}
              onChange={(url) => field.onChange(url ?? '')}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={form.control}
          name="beforeUrl"
          render={({ field, fieldState }) => (
            <PictureField
              label="Before picture"
              hint="Optional. Shows a before and after slider."
              folder="content"
              wide
              value={field.value}
              onChange={(url) => field.onChange(url ?? '')}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>
      <div className="grid gap-3">
        <span className="font-medium type-small">More pictures</span>
        <div className="grid gap-4 sm:grid-cols-2">
          {media.map((url, index) => (
            <PictureField
              key={`${index}-${url}`}
              label={`Picture ${index + 1}`}
              folder="content"
              value={url}
              onChange={(next) =>
                form.setValue(
                  'mediaUrls',
                  next
                    ? media.map((item, at) => (at === index ? next : item))
                    : media.filter((_, at) => at !== index),
                  { shouldDirty: true },
                )
              }
            />
          ))}
        </div>
        {media.length < 12 && (
          <PictureField
            label="Add a picture"
            folder="content"
            value=""
            onChange={(url) => url && form.setValue('mediaUrls', [...media, url], { shouldDirty: true })}
          />
        )}
      </div>
      <Controller
        control={form.control}
        name="productIds"
        render={({ field }) => (
          <ProductPicker
            label="Shop this look"
            hint="Products used on this car. Up to 12."
            products={products}
            value={field.value}
            onChange={field.onChange}
            max={12}
          />
        )}
      />
      <Field label="Status" htmlFor="look-status">
        <select
          id="look-status"
          className={cn(controlClasses, 'h-12 px-3 type-body sm:max-w-xs')}
          {...form.register('status')}
        >
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </Field>
      {message && <FormMessage>{message}</FormMessage>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={pending} done={saved}>
          {itemId ? 'Save look' : 'Create look'}
        </Button>
        {itemId && (
          <HoldButton
            variant="ghost"
            warning="Delete this look? This cannot be undone."
            onHold={remove}
            loading={removing}
          >
            Delete
          </HoldButton>
        )}
      </div>
    </form>
  );
}
