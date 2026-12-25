'use client';

import { RoadScene } from '@/components/content/RoadScene';
import { Button, WhatsAppButton } from '@/components/ui/button';
import { site, whatsappLink } from '@/config/site';
import { ENGINE_STALLED } from '@/lib/error-copy';
import '@/styles/globals.css';
import { fontVariables } from './fonts';

/** The last net: shows when the header, footer or layout itself failed, so it brings its own page. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en-PK" className={fontVariables}>
      <body>
        <title>{`Something went wrong | ${site.shortName}`}</title>
        <main role="alert">
          <RoadScene mode="stalled" {...ENGINE_STALLED}>
            <Button onClick={reset}>Try again</Button>
            <WhatsAppButton href={whatsappLink()}>Ask on WhatsApp</WhatsAppButton>
          </RoadScene>
        </main>
      </body>
    </html>
  );
}
