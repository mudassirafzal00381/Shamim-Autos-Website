'use client';

import { useHydrated } from '@/hooks/use-hydrated';
import { getFitment } from '@/lib/fitment';
import type { ProductCard } from '@/lib/product';
import { useVehicle } from '@/stores/vehicle';
import { FitBadge } from './FitBadge';

type Fits = Pick<ProductCard, 'isUniversal' | 'fitRows'>;

/** Does it fit the car saved in this browser? Null while there is no car, or on the server. */
function useCardFit({ isUniversal, fitRows }: Fits) {
  const saved = useVehicle((state) => state.vehicle);
  const vehicle = useHydrated() ? saved : null;
  return vehicle && fitRows ? getFitment({ isUniversal, compatibility: fitRows }, vehicle) : null;
}

/** The fit badge on stored pages, which cannot know the visitor's car. */
export function LiveFitBadge(props: Fits) {
  return <FitBadge fitment={useCardFit(props)} />;
}

/** One place in a product row. Leaves out what is listed only for other cars. */
export function RailItem({ children, ...fits }: Fits & { children: React.ReactNode }) {
  if (useCardFit(fits) === 'no') return null;
  return <li className="grid w-[70vw] max-w-72 shrink-0 snap-start sm:w-auto sm:max-w-none">{children}</li>;
}
