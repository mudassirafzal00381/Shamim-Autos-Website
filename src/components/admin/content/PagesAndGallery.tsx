'use client';

import Image from '@/components/ui/image';
import { useRouter } from 'next/navigation';
import { Controller } from 'react-hook-form';
import { deleteGalleryAction, galleryAction, pagesAction } from '@/actions/admin-content';
import { PictureField } from '@/components/admin/PictureField';
import { Tag } from '@/components/admin/ui';
import { useUnsavedGuard } from '@/components/admin/useUnsavedGuard';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/choice';
import { controlClasses, Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { TextField } from '@/components/ui/text-field';
import { useActionForm } from '@/hooks/use-action-form';
import {
  GALLERY_AREAS,
  optionLabel,
  PAGE_HEADINGS,
  type PageHeadingKey,
  type PagesInput,
  pagesSchema,
} from '@/lib/content';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { type GalleryInput, gallerySchema } from '@/schemas/admin-content';
import { FormButtons, InlineList } from './InlineList';

/* ---------- Page headings ---------- */

export function PagesEditor({ initial }: { initial: PagesInput }) {
  const router = useRouter();
  const { form, submit, message, pending, saved } = useActionForm({
    schema: pagesSchema,
    defaultValues: initial,
    action: pagesAction,
    onDone: (current) => {
      current.reset(current.getValues());
      toast.success('Page headings saved.');
      router.refresh();
    },
  });
  useUnsavedGuard(form.formState.isDirty && !pending);
  return (
    <form noValidate onSubmit={submit} className="grid gap-6">
      {(Object.keys(PAGE_HEADINGS) as PageHeadingKey[]).map((key) => (
        <fieldset key={key} className="grid gap-4 border-t border-line pt-6 first:border-0 first:pt-0">
          <legend className="contents">
            <span className="type-h4">{PAGE_HEADINGS[key].label}</span>
          </legend>
          <TextField form={form} name={`${key}.title`} label="Heading" />
          <Field
            label="Introduction"
            htmlFor={`page-${key}`}
            error={form.formState.errors[key]?.text?.message}
          >
            <Textarea
              id={`page-${key}`}
              rows={2}
              className="min-h-20"
              {...form.register(`${key}.text` as const)}
            />
          </Field>
        </fieldset>
      ))}
      {message && <FormMessage>{message}</FormMessage>}
      <Button
        type="submit"
        loading={pending}
        done={saved}
        disabled={!form.formState.isDirty}
        className="justify-self-start"
      >
        Save and publish
      </Button>
    </form>
  );
}

/* ---------- Gallery ---------- */

export type GalleryRow = {
  id: string;
  area: string;
  caption: string;
  imageUrl: string;
  videoUrl: string | null;
  isPublished: boolean;
  isDemo: boolean;
  sortOrder: number;
};

export function GalleryList({ items }: { items: GalleryRow[] }) {
  return (
    <InlineList
      items={items}
      name={(item) => `the picture "${item.caption}"`}
      addLabel="Add a picture or video"
      empty="No pictures yet. Start with the shop front, the shelves and a few finished cars."
      summary={(item) => (
        <span className="flex items-center gap-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-control bg-raised">
            <Image src={item.imageUrl} alt="" fill sizes="56px" className="object-cover" />
          </span>
          <span className="grid gap-1">
            <span className="font-medium">{item.caption}</span>
            <span className="flex flex-wrap items-center gap-2">
              <Tag>{optionLabel(GALLERY_AREAS, item.area)}</Tag>
              {item.videoUrl && <Tag tone="info">Video</Tag>}
              {!item.isPublished && <Tag>Hidden</Tag>}
              {item.isDemo && <Tag tone="info">Sample</Tag>}
            </span>
          </span>
        </span>
      )}
      remove={{
        action: deleteGalleryAction,
        confirm: (item) => `Delete "${item.caption}"?`,
        done: 'Picture deleted.',
      }}
      form={(item, close) => (
        <GalleryForm
          id={item?.id ?? null}
          close={close}
          initial={{
            area: item?.area ?? 'workshop',
            caption: item?.caption ?? '',
            imageUrl: item?.imageUrl ?? '',
            videoUrl: item?.videoUrl ?? '',
            isPublished: item?.isPublished ?? true,
            sortOrder: String(item?.sortOrder ?? items.length),
          }}
        />
      )}
    />
  );
}

function GalleryForm({
  id,
  initial,
  close,
}: {
  id: string | null;
  initial: GalleryInput;
  close: () => void;
}) {
  const router = useRouter();
  const { form, submit, message, pending } = useActionForm({
    schema: gallerySchema,
    defaultValues: initial,
    action: (values) => galleryAction(id, values),
    onDone: () => {
      toast.success('Gallery saved.');
      close();
      router.refresh();
    },
  });
  const key = id ?? 'new';
  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <Controller
        control={form.control}
        name="imageUrl"
        render={({ field, fieldState }) => (
          <PictureField
            label="Picture"
            hint="For a video, this is the still shown before it plays."
            folder="content"
            wide
            value={field.value}
            onChange={(url) => field.onChange(url ?? '')}
            error={fieldState.error?.message}
          />
        )}
      />
      <TextField
        form={form}
        name="caption"
        label="Caption"
        hint="Say what it shows. Screen readers and search engines use it too."
      />
      <TextField
        form={form}
        name="videoUrl"
        label="Video address"
        hint="Optional. Upload a short MP4 to Cloudinary and paste its address."
        placeholder="https://res.cloudinary.com/…/shop.mp4"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Where" htmlFor={`area-${key}`}>
          <select
            id={`area-${key}`}
            className={cn(controlClasses, 'h-12 px-3 type-body')}
            {...form.register('area')}
          >
            {GALLERY_AREAS.map((area) => (
              <option key={area.key} value={area.key}>
                {area.label}
              </option>
            ))}
          </select>
        </Field>
        <TextField form={form} name="sortOrder" inputMode="numeric" label="Order" hint="Lower first." />
      </div>
      <Controller
        control={form.control}
        name="isPublished"
        render={({ field }) => (
          <Switch label="Show on the site" checked={field.value} onCheckedChange={field.onChange} />
        )}
      />
      {message && <FormMessage>{message}</FormMessage>}
      <FormButtons pending={pending} onCancel={close} />
    </form>
  );
}
