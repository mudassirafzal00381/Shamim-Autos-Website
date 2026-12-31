'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { Controller, type FieldArrayPath, useFieldArray, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { aboutAction } from '@/actions/admin-content';
import { PictureField } from '@/components/admin/PictureField';
import { Tag } from '@/components/admin/ui';
import { useUnsavedGuard } from '@/components/admin/useUnsavedGuard';
import { Button } from '@/components/ui/button';
import { controlClasses, Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { TextField } from '@/components/ui/text-field';
import { useActionForm } from '@/hooks/use-action-form';
import { aboutSchema, TRUST_ICONS } from '@/lib/content';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';

type AboutInput = z.input<typeof aboutSchema>;

const Group = ({ title, text, children }: { title: string; text?: string; children: ReactNode }) => (
  <fieldset className="grid gap-4 border-t border-line pt-6 first:border-0 first:pt-0">
    <legend className="sr-only">{title}</legend>
    <div className="grid gap-1">
      <h2 className="type-h4">{title}</h2>
      {text && <p className="text-muted type-small">{text}</p>}
    </div>
    {children}
  </fieldset>
);

const Entry = ({
  name,
  sample,
  onRemove,
  children,
}: {
  name: string;
  sample?: boolean;
  onRemove: () => void;
  children: ReactNode;
}) => (
  <div role="group" aria-label={name} className="grid gap-3 rounded-control border border-line p-3">
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 type-mono-label text-muted">
        {name} {sample && <Tag tone="info">Sample</Tag>}
      </span>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label={`Remove ${name.toLowerCase()}`}
        onClick={onRemove}
      >
        <Trash2 aria-hidden />
      </Button>
    </div>
    {children}
  </div>
);

const AddButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <Button type="button" size="sm" variant="secondary" className="justify-self-start" onClick={onClick}>
    <Plus aria-hidden /> {children}
  </Button>
);

export function AboutEditor({ initial }: { initial: AboutInput }) {
  const router = useRouter();
  const { form, submit, message, pending, saved } = useActionForm({
    schema: aboutSchema,
    defaultValues: initial,
    action: aboutAction,
    onDone: (current) => {
      current.reset(current.getValues());
      toast.success('About page saved.');
      router.refresh();
    },
  });
  useUnsavedGuard(form.formState.isDirty && !pending);
  const { control } = form;
  const sections = useFieldArray({ control, name: 'sections' as FieldArrayPath<AboutInput> });
  const timeline = useFieldArray({ control, name: 'timeline' as FieldArrayPath<AboutInput> });
  const values = useFieldArray({ control, name: 'values' as FieldArrayPath<AboutInput> });
  const team = useFieldArray({ control, name: 'team' as FieldArrayPath<AboutInput> });
  const samples = useWatch({ control, name: ['timeline', 'team'] });
  const errors = form.formState.errors;

  return (
    <form noValidate onSubmit={submit} className="grid gap-6">
      <Group title="Top of the page">
        <TextField form={form} name="headline" label="Headline" />
        <Field label="Introduction" htmlFor="about-intro" error={errors.intro?.message}>
          <Textarea id="about-intro" rows={3} className="min-h-24" {...form.register('intro')} />
        </Field>
        <Controller
          control={control}
          name="heroUrl"
          render={({ field, fieldState }) => (
            <PictureField
              label="Shop photo"
              hint="Behind the headline. Empty uses the first shop picture from the gallery."
              folder="content"
              wide
              value={field.value}
              onChange={(url) => field.onChange(url ?? '')}
              error={fieldState.error?.message}
            />
          )}
        />
      </Group>

      <Group title="Your story">
        {sections.fields.map((field, index) => (
          <Entry key={field.id} name={`Section ${index + 1}`} onRemove={() => sections.remove(index)}>
            <TextField form={form} name={`sections.${index}.title`} label="Heading" />
            <Field
              label="Text"
              htmlFor={`section-${index}`}
              hint="Leave an empty line between paragraphs."
              error={errors.sections?.[index]?.body?.message}
            >
              <Textarea
                id={`section-${index}`}
                rows={5}
                className="min-h-32"
                {...form.register(`sections.${index}.body`)}
              />
            </Field>
          </Entry>
        ))}
        {sections.fields.length < 8 && (
          <AddButton onClick={() => sections.append({ title: '', body: '' })}>Add a section</AddButton>
        )}
      </Group>

      <Group title="Timeline" text="Milestones in order, oldest first. With none, the section is hidden.">
        <TextField form={form} name="timelineTitle" label="Heading" />
        {timeline.fields.map((field, index) => (
          <Entry
            key={field.id}
            name={`Milestone ${index + 1}`}
            sample={samples[0]?.[index]?.sample}
            onRemove={() => timeline.remove(index)}
          >
            <div className="grid gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
              <TextField form={form} name={`timeline.${index}.year`} label="Year" />
              <TextField form={form} name={`timeline.${index}.title`} label="What happened" />
            </div>
            <TextField form={form} name={`timeline.${index}.text`} label="More detail" />
          </Entry>
        ))}
        {timeline.fields.length < 20 && (
          <AddButton onClick={() => timeline.append({ year: '', title: '', text: '' })}>
            Add a milestone
          </AddButton>
        )}
      </Group>

      <Group title="Values" text="Three or four short promises you keep. Up to 4.">
        <TextField form={form} name="valuesTitle" label="Heading" />
        {values.fields.map((field, index) => (
          <Entry key={field.id} name={`Value ${index + 1}`} onRemove={() => values.remove(index)}>
            <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <Field label="Icon" htmlFor={`value-icon-${index}`}>
                <select
                  id={`value-icon-${index}`}
                  className={cn(controlClasses, 'h-12 px-3 type-body')}
                  {...form.register(`values.${index}.icon`)}
                >
                  {Object.entries(TRUST_ICONS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <TextField form={form} name={`values.${index}.title`} label="Title" />
            </div>
            <TextField form={form} name={`values.${index}.text`} label="Text" />
          </Entry>
        ))}
        {values.fields.length < 4 && (
          <AddButton onClick={() => values.append({ icon: 'genuine', title: '', text: '' })}>
            Add a value
          </AddButton>
        )}
      </Group>

      <Group title="Team" text="With nobody listed, the section is hidden.">
        <TextField form={form} name="teamTitle" label="Heading" />
        {team.fields.map((field, index) => (
          <Entry
            key={field.id}
            name={`Person ${index + 1}`}
            sample={samples[1]?.[index]?.sample}
            onRemove={() => team.remove(index)}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField form={form} name={`team.${index}.name`} label="Name" />
              <TextField form={form} name={`team.${index}.role`} label="What they do" />
            </div>
            <Controller
              control={control}
              name={`team.${index}.photoUrl`}
              render={({ field: photo, fieldState }) => (
                <PictureField
                  label="Photo"
                  folder="content"
                  value={photo.value}
                  onChange={(url) => photo.onChange(url ?? '')}
                  error={fieldState.error?.message}
                />
              )}
            />
          </Entry>
        ))}
        {team.fields.length < 12 && (
          <AddButton onClick={() => team.append({ name: '', role: '', photoUrl: '' })}>
            Add a person
          </AddButton>
        )}
      </Group>

      <Group
        title="Photos, numbers and last words"
        text="The photo strip shows the parts and tools pictures from Content, Gallery. The numbers come from the home page counters."
      >
        <TextField form={form} name="photosTitle" label="Heading over the photos" />
        <TextField form={form} name="ctaTitle" label="Last heading" />
        <TextField form={form} name="ctaText" label="Last line" />
      </Group>

      {message && <FormMessage>{message}</FormMessage>}
      <div className="sticky bottom-0 -mx-4 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur sm:-mx-5 sm:px-5">
        <Button type="submit" loading={pending} done={saved} disabled={!form.formState.isDirty}>
          Save and publish
        </Button>
      </div>
    </form>
  );
}
