'use client';

import { useEffect, useState } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { isSignedIn } from '@/lib/signed-in';
import { vehicleLabel } from '@/lib/vehicle';
import type { BookingPrefill } from '@/server/services';
import { useVehicle } from '@/stores/vehicle';

type Details = { name: string; phone: string; email: string; vehicle: string };

/**
 * Fills in what we already know: the saved car, and a signed-in customer's details. Never touches a field the
 * customer has started. Returns the cars in their garage, to choose from.
 */
export function useBookingPrefill<In extends FieldValues & Details, Out>(
  form: UseFormReturn<In, unknown, Out>,
): string[] {
  const [garage, setGarage] = useState<string[]>([]);

  useEffect(() => {
    const { getValues, setValue } = form as unknown as UseFormReturn<Details>;
    const fill = (details: Partial<Details>) => {
      for (const name of ['name', 'phone', 'email', 'vehicle'] as const)
        if (details[name] && !getValues(name)) setValue(name, details[name]);
    };
    const car = useVehicle.getState().vehicle;
    const saved = car ? { vehicle: vehicleLabel(car) } : {};
    if (!isSignedIn()) return fill(saved);

    const controller = new AbortController();
    fetch('/api/prefill', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { prefill: null }))
      .then(({ prefill }: { prefill: BookingPrefill | null }) => {
        if (prefill) {
          setGarage(prefill.garage);
          fill(prefill);
        }
        fill(saved);
      })
      // Typing the details in works just as well.
      .catch(() => !controller.signal.aborted && fill(saved));
    return () => controller.abort();
  }, [form]);

  return garage;
}
