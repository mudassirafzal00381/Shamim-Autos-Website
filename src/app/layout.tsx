import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { site } from '@/config/site';
import { PREFERENCES_SCRIPT } from '@/lib/preferences';
import '@/styles/globals.css';
import { fontVariables } from './fonts';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Car parts and styling in Pakistan`, template: `%s | ${site.shortName}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_PK' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#050607', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PK" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
