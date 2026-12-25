import { createHash, randomBytes } from 'node:crypto';
import { type NextRequest, NextResponse } from 'next/server';
import { adminPolicy } from '@/config/security';
import { PREFERENCES_SCRIPT } from '@/lib/preferences';

// Only for the admin: gives every visit its own code for inline scripts, so a script that somebody manages to
// put into an order note or a message cannot run. Next reads the code from the request's policy and puts it on
// its own scripts. Who may open a page is checked by the page itself (`requireAdmin`), not here.

const preferencesHash = `sha256-${createHash('sha256').update(PREFERENCES_SCRIPT).digest('base64')}`;

export function proxy(request: NextRequest) {
  const value = adminPolicy(randomBytes(16).toString('base64'), preferencesHash);
  const headers = new Headers(request.headers);
  headers.set('Content-Security-Policy', value);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', value);
  return response;
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
