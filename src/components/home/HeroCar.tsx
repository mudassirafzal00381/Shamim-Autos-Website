'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { calmMotion, lap, play } from '@/lib/motion';
import { useHeroCar, useVehicle, vehicleKey } from '@/stores/vehicle';

/**
 * Holds the car of the first screen. When a car is chosen, in the finder below it or in "Your car", it squats,
 * speeds off to the right, comes round from behind and stops where it stood. Choosing the same car again, or
 * another one while it is on its way, starts nothing new.
 */
export function HeroCar({ children }: { children: ReactNode }) {
  const car = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let driven = vehicleKey(useVehicle.getState().vehicle);
    let away = false;

    const drive = async (chosen: string | null) => {
      if (!chosen || chosen === driven) return;
      driven = chosen;
      const node = car.current;
      if (!node || away || calmMotion()) return;
      away = true;
      const { left, right } = node.getBoundingClientRect();
      const { clientWidth } = document.documentElement;
      const trip = lap(clientWidth - left + 24, -right - 24);
      for (const line of node.querySelectorAll('[data-trail]')) void play(line, 'trail');
      await play(node, trip);
      away = false;
    };

    const offs = [
      useVehicle.subscribe(({ vehicle }) => void drive(vehicleKey(vehicle))),
      useHeroCar.subscribe(({ picked }) => void drive(picked)),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  return (
    <div ref={car} data-hero-car className="relative">
      {/* Speed lines behind the car. Seen only while it moves. */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 right-[96%] w-1/2">
        {['34%', '58%', '80%'].map((top, index) => (
          <span
            key={top}
            data-trail
            className="absolute right-0 block h-[3px] origin-right rounded-pill bg-linear-to-l from-neon to-transparent opacity-0"
            style={{ top, width: `${100 - index * 22}%` }}
          />
        ))}
      </span>
      {children}
    </div>
  );
}
