import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

// Catches every address that is not a page, so "Wrong turn." shows with the shop's header and footer.

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function UnknownPage() {
  notFound();
}
