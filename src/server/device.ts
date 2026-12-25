import 'server-only';
import { headers } from 'next/headers';

/**
 * True for phones, by what the browser says about itself. Only for leaving out what a phone would hide anyway;
 * a wrong guess must still leave a page that works. Reading it makes a page dynamic.
 */
export async function isPhone() {
  const head = await headers();
  return head.get('sec-ch-ua-mobile') === '?1' || /iPhone|Android.+Mobile/.test(head.get('user-agent') ?? '');
}

/** True when the browser opens or reloads the page, false when somebody moves inside the shop. */
export const isPageLoad = async () => (await headers()).get('sec-fetch-dest') === 'document';
