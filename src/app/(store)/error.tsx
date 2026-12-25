'use client';

import { RoadScene } from '@/components/content/RoadScene';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { whatsappLink } from '@/config/site';
import { ENGINE_STALLED } from '@/lib/error-copy';

export default function StoreError({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      <RoadScene mode="stalled" {...ENGINE_STALLED}>
        <Button onClick={reset}>Try again</Button>
        <WhatsAppButton href={whatsappLink()}>Ask on WhatsApp</WhatsAppButton>
      </RoadScene>
    </div>
  );
}
