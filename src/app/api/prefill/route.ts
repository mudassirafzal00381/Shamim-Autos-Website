import { NextResponse } from 'next/server';
import { allowRequest } from '@/server/rate-limit';
import { bookingPrefill } from '@/server/services';

/** A signed-in customer's own details, for the booking and quote forms. Those pages are stored, so they ask here. */
export async function GET() {
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!(await allowRequest('account'))) return NextResponse.json({ prefill: null }, { status: 429, headers });
  return NextResponse.json({ prefill: await bookingPrefill() }, { headers });
}
