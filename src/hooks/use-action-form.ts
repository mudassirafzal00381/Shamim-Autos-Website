'use client';

import { type BaseSyntheticEvent, useCallback, useEffect, useState } from 'react';
import {
  type DefaultValues,
  type FieldValues,
  type Resolver,
  useForm,
  type UseFormReturn,
} from 'react-hook-form';
import type { z } from 'zod';
import { useFlash } from './use-flash';
import { showErrors } from '@/lib/motion';
import { type ActionResult, OFFLINE, showFieldErrors } from '@/lib/action-result';

type SchemaSource<In, Out> = z.ZodType<Out, In> | (() => Promise<z.ZodType<Out, In>>);

/** The checking library is fetched with the schema, not with the page. */
const prepare = async <In extends FieldValues, Out>(source: SchemaSource<In, Out>) => {
  const [{ zodResolver }, schema] = await Promise.all([
    import('@hookform/resolvers/zod'),
    typeof source === 'function' ? source() : source,
  ]);
  return zodResolver(schema) as Resolver<In, unknown, Out>;
};

const lazyResolver = <In extends FieldValues, Out>(source: SchemaSource<In, Out>) => {
  const resolver: Resolver<In, unknown, Out> = async (values, context, options) =>
    (await prepare(source))(values, context, options);
  return resolver;
};

type Options<In extends FieldValues, Out, R extends object> = {
  /** Give a function that imports the schema when the form is low on a busy page: it loads on first focus. */
  schema: SchemaSource<In, Out>;
  defaultValues: DefaultValues<In>;
  /** The server action. It checks the same schema again. */
  action: (values: In) => Promise<ActionResult<R>>;
  /** Gets what the action answered, such as the number of what it saved. The form is busy until it ends. */
  onDone?: (form: UseFormReturn<In, unknown, Out>, result: R) => void | Promise<void>;
};

/**
 * React Hook Form with a schema and a server action: field errors, one message, and loading and done states.
 * `done` stays true; `saved` is true for a moment after each success, for the tick on the button.
 */
export function useActionForm<In extends FieldValues, Out, R extends object = object>({
  schema,
  defaultValues,
  action,
  onDone,
}: Options<In, Out, R>) {
  const [resolver] = useState(() => lazyResolver(schema));
  const form = useForm<In, unknown, Out>({
    resolver,
    mode: 'onTouched',
    defaultValues,
    // It would go to the field that was registered first; `showErrors` goes to the first one on the page.
    shouldFocusError: false,
  });

  // Ready by the time the first field is left.
  useEffect(() => {
    const load = () => void prepare(schema).catch(() => undefined);
    document.addEventListener('focusin', load, { once: true });
    return () => document.removeEventListener('focusin', load);
  }, [schema]);
  const [message, setMessage] = useState<string>();
  const [done, setDone] = useState(false);
  const [saved, flashSaved] = useFlash();

  const check = form.handleSubmit(async () => {
    setMessage(undefined);
    setDone(false);
    try {
      const result = await action(form.getValues());
      if (result.ok) {
        setDone(true);
        flashSaved();
        await onDone?.(form, result);
        return;
      }
      setMessage(result.message);
      showFieldErrors(result, form.setError);
      showErrors();
    } catch {
      setMessage(OFFLINE);
    }
  }, showErrors);
  // Without a connection the checks themselves may not load.
  const submit = (event?: BaseSyntheticEvent) => check(event).catch(() => setMessage(OFFLINE));

  const clearMessage = useCallback(() => setMessage(undefined), []);

  return { form, submit, message, clearMessage, done, saved, pending: form.formState.isSubmitting };
}
