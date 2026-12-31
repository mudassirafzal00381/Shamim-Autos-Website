'use client';

import { TriangleAlert } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, useTransition } from 'react';
import { Controller } from 'react-hook-form';
import { blogAction, deleteBlogAction, policyAction } from '@/actions/admin-content';
import { PictureField } from '@/components/admin/PictureField';
import { type PickableProduct, ProductPicker } from '@/components/admin/ProductPicker';
import { useUnsavedGuard } from '@/components/admin/useUnsavedGuard';
import { Button } from '@/components/ui/button';
import { HoldButton } from '@/components/ui/hold-button';
import { Switch } from '@/components/ui/choice';
import { controlClasses, Field, Textarea } from '@/components/ui/field';
import { FormMessage } from '@/components/ui/form-message';
import { Skeleton } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import { useActionForm } from '@/hooks/use-action-form';
import { BLOG_CATEGORIES, slugify } from '@/lib/content';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { type BlogInput, blogSchema, type PolicyInput, policySchema } from '@/schemas/admin-content';

const RichTextEditor = dynamic(() => import('../products/RichTextEditor'), {
  ssr: false,
  loading: () => <Skeleton className="h-60 w-full" />,
});

export function PolicyEditor({ slug, initial }: { slug: string; initial: PolicyInput }) {
  const router = useRouter();
  const bodyId = useId();
  const { form, submit, message, pending, saved } = useActionForm({
    schema: policySchema,
    defaultValues: initial,
    action: (values) => policyAction(slug, values),
    onDone: (current) => {
      current.reset(current.getValues());
      toast.success('Page saved.');
      router.refresh();
    },
  });
  useUnsavedGuard(form.formState.isDirty && !pending);
  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      {initial.needsReview && (
        <div className="flex items-start gap-3 rounded-control border border-warn-ink/50 p-4">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-warn-ink" />
          <div className="grid gap-1">
            <p className="font-medium text-warn-ink">Draft — please review</p>
            <p className="text-muted type-small">
              This is a first draft. Check every promise, day count and cost against how the shop really
              works, change what is wrong, then switch on “I have reviewed this page”.
            </p>
          </div>
        </div>
      )}
      <TextField form={form} name="title" label="Title" />
      <div className="grid gap-2">
        <span id={`${bodyId}-label`} className="font-medium type-small">
          Text
        </span>
        <Controller
          control={form.control}
          name="body"
          render={({ field }) => (
            <RichTextEditor
              id={bodyId}
              value={field.value}
              onChange={field.onChange}
              labelledBy={`${bodyId}-label`}
            />
          )}
        />
      </div>
      <Controller
        control={form.control}
        name="isPublished"
        render={({ field, fieldState }) => (
          <div className="grid gap-1">
            <Switch label="Published on the site" checked={field.value} onCheckedChange={field.onChange} />
            {fieldState.error && <p className="text-signal-text type-small">{fieldState.error.message}</p>}
          </div>
        )}
      />
      {initial.needsReview && (
        <Controller
          control={form.control}
          name="needsReview"
          render={({ field }) => (
            <Switch
              label="I have reviewed this page"
              checked={!field.value}
              onCheckedChange={(reviewed) => field.onChange(!reviewed)}
            />
          )}
        />
      )}
      {message && <FormMessage>{message}</FormMessage>}
      <Button
        type="submit"
        loading={pending}
        done={saved}
        disabled={!form.formState.isDirty}
        className="justify-self-start"
      >
        Save
      </Button>
    </form>
  );
}

export function BlogForm({
  postId,
  initial,
  products,
}: {
  postId: string | null;
  initial: BlogInput;
  products: PickableProduct[];
}) {
  const router = useRouter();
  const bodyId = useId();
  const [slugTouched, setSlugTouched] = useState(Boolean(postId));
  const [removing, startRemove] = useTransition();
  const { form, submit, message, pending, saved } = useActionForm({
    schema: blogSchema,
    defaultValues: initial,
    action: (values) => blogAction(postId, values),
    onDone: (current, result) => {
      current.reset(current.getValues());
      toast.success('Post saved.');
      if (!postId) router.push(`/admin/content/blog/${result.id}`);
      router.refresh();
    },
  });
  useUnsavedGuard(form.formState.isDirty && !pending && !removing);
  const title = form.watch('title');
  useEffect(() => {
    // A new item's address follows its title until staff edit the address themselves.
    if (!slugTouched) form.setValue('slug', slugify(title), { shouldDirty: true });
  }, [title, slugTouched, form]);
  const status = form.watch('status');

  const remove = () => {
    if (!postId) return;
    startRemove(async () => {
      const result = await deleteBlogAction(postId);
      if (!result.ok) return toast.error(result.message);
      form.reset(form.getValues());
      toast.success('Post deleted.');
      router.push('/admin/content/blog');
      router.refresh();
    });
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start"
    >
      <div className="grid gap-5">
        <TextField form={form} name="title" label="Title" />
        <TextField
          form={form}
          name="slug"
          label="Address"
          hint="The end of the post's link: /blog/…"
          spellCheck={false}
          onInput={() => setSlugTouched(true)}
        />
        <Field
          label="Summary"
          htmlFor="blog-excerpt"
          hint="Shown in the blog list and when the link is shared."
          error={form.formState.errors.excerpt?.message}
        >
          <Textarea id="blog-excerpt" rows={2} className="min-h-20" {...form.register('excerpt')} />
        </Field>
        <div className="grid gap-2">
          <span id={`${bodyId}-label`} className="font-medium type-small">
            Post
          </span>
          <Controller
            control={form.control}
            name="body"
            render={({ field }) => (
              <RichTextEditor
                id={bodyId}
                value={field.value}
                onChange={field.onChange}
                labelledBy={`${bodyId}-label`}
              />
            )}
          />
        </div>
        <Controller
          control={form.control}
          name="productIds"
          render={({ field }) => (
            <ProductPicker
              label="Products in this post"
              hint="Shown as a block inside the article. Up to 8."
              products={products}
              value={field.value}
              onChange={field.onChange}
              max={8}
            />
          )}
        />
      </div>

      <aside className="grid gap-5 xl:sticky xl:top-20">
        <Field label="Category" htmlFor="blog-category" error={form.formState.errors.category?.message}>
          <select
            id="blog-category"
            className={cn(controlClasses, 'h-12 px-3 type-body')}
            {...form.register('category')}
          >
            {BLOG_CATEGORIES.map((category) => (
              <option key={category.key} value={category.key}>
                {category.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status" htmlFor="blog-status">
          <select
            id="blog-status"
            className={cn(controlClasses, 'h-12 px-3 type-body')}
            {...form.register('status')}
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
        {status === 'PUBLISHED' && (
          <TextField
            form={form}
            name="publishedAt"
            type="datetime-local"
            label="Publish time (Pakistan)"
            hint="Empty publishes now. A time ahead schedules it."
          />
        )}
        <Controller
          control={form.control}
          name="coverUrl"
          render={({ field, fieldState }) => (
            <PictureField
              label="Cover picture"
              folder="content"
              wide
              value={field.value}
              onChange={(url) => field.onChange(url ?? '')}
              error={fieldState.error?.message}
            />
          )}
        />
        <TextField form={form} name="seoTitle" label="Search title" hint="Optional. Up to 70 characters." />
        <Field
          label="Search description"
          htmlFor="blog-seo"
          hint="Optional. Up to 170 characters."
          error={form.formState.errors.seoDescription?.message}
        >
          <Textarea id="blog-seo" rows={3} className="min-h-20" {...form.register('seoDescription')} />
        </Field>
        {message && <FormMessage>{message}</FormMessage>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={pending} done={saved}>
            {postId ? 'Save post' : 'Create post'}
          </Button>
          {postId && (
            <HoldButton
              variant="ghost"
              warning="Delete this post? This cannot be undone."
              onHold={remove}
              loading={removing}
            >
              Delete
            </HoldButton>
          )}
        </div>
      </aside>
    </form>
  );
}
