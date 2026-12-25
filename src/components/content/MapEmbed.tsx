'use client';

import { MapPin, Navigation } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

/** Google's map loads only when asked for: it is heavy, and it sets cookies of its own. */
export function MapEmbed({
  place,
  address,
  mapUrl,
}: {
  place: string;
  address: string;
  mapUrl: string | null;
}) {
  const [shown, setShown] = useState(false);
  const query = encodeURIComponent(place);
  return (
    <div className="grid gap-4">
      <div className="surface-dark relative isolate h-80 overflow-hidden rounded-card border border-line bg-carbon texture-grid sm:h-96">
        {shown ? (
          <iframe
            src={`https://www.google.com/maps?q=${query}&output=embed`}
            title={`Map: ${address}`}
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full animate-fade-in border-0"
          />
        ) : (
          <div className="grid h-full place-content-center justify-items-center gap-4 p-6 text-center">
            <MapPin aria-hidden className="size-10 text-neon" />
            <p className="max-w-sm type-h4">{address}</p>
            <Button type="button" variant="secondary" onClick={() => setShown(true)}>
              Show the map
            </Button>
            <p className="text-muted type-small">Loads from Google Maps.</p>
          </div>
        )}
      </div>
      <Button asChild variant="ghost" size="sm" className="justify-self-start">
        <a
          href={mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${query}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation aria-hidden /> Get directions
        </a>
      </Button>
    </div>
  );
}
