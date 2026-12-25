// Google Analytics 4 and the Meta Pixel behind one function. Events wait in a queue until the IDs are known,
// and go nowhere when none are set. The scripts themselves are loaded by components/layout/Analytics.

export type TrackedItem = {
  sku: string;
  name: string;
  /** Paisa for one, like every price in the site. */
  price: number;
  quantity?: number;
  variant?: string | null;
  brand?: string | null;
  category?: string | null;
};

export type AnalyticsEvents = {
  view_item: { items: TrackedItem[] };
  add_to_cart: { items: TrackedItem[] };
  begin_checkout: { items: TrackedItem[]; coupon?: string };
  purchase: { items: TrackedItem[]; number: string; total: number; shipping: number; coupon?: string };
  booking_submitted: { service: string };
  whatsapp_click: { page: string; label: string };
};
type EventName = keyof AnalyticsEvents;

const rupees = (paisa: number) => paisa / 100;
const worth = (items: TrackedItem[]) =>
  rupees(items.reduce((sum, item) => sum + item.price * (item.quantity ?? 1), 0));

const META_NAMES: Record<EventName, string> = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
  booking_submitted: 'Schedule',
  whatsapp_click: 'Contact',
};

/** The event as each service wants it. No names, phone numbers or addresses ever go in. */
export function describeEvent<K extends EventName>(name: K, data: AnalyticsEvents[K]) {
  if (!('items' in data)) return { ga: { ...data }, metaName: META_NAMES[name], meta: {} };
  const { items } = data;
  const order = 'number' in data ? (data as AnalyticsEvents['purchase']) : null;
  const value = order ? rupees(order.total - order.shipping) : worth(items);
  return {
    ga: {
      currency: 'PKR',
      value,
      ...('coupon' in data && data.coupon && { coupon: data.coupon }),
      ...(order && { transaction_id: order.number, shipping: rupees(order.shipping) }),
      items: items.map((item) => ({
        item_id: item.sku,
        item_name: item.name,
        price: rupees(item.price),
        quantity: item.quantity ?? 1,
        ...(item.variant && { item_variant: item.variant }),
        ...(item.brand && { item_brand: item.brand }),
        ...(item.category && { item_category: item.category }),
      })),
    },
    metaName: META_NAMES[name],
    meta: {
      currency: 'PKR',
      value,
      content_type: 'product',
      content_ids: items.map((item) => item.sku),
      contents: items.map((item) => ({ id: item.sku, quantity: item.quantity ?? 1 })),
      num_items: items.reduce((sum, item) => sum + (item.quantity ?? 1), 0),
      ...(items.length === 1 && { content_name: items[0]!.name }),
    },
  };
}

/** Pages whose address holds a private key or a customer's details. Nothing is measured on them. */
export const isPrivatePath = (path: string) => /^\/(order|bookings|reset-password)(\/|$)/.test(path);

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};
type TagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: Fbq;
  _fbq?: Fbq;
};

type Ids = { ga: string | null; pixel: string | null };
let ids: Ids | null = null;
let waiting: (() => void)[] = [];

/**
 * Sets up both queues. False when nothing is to be measured: no IDs, or the visit began on a private page.
 * Such a page is always opened with a full page load, so its address never reaches the services.
 */
export function startAnalytics(next: Ids): boolean {
  if (ids) return Boolean(ids.ga || ids.pixel);
  ids = isPrivatePath(window.location.pathname) ? { ga: null, pixel: null } : next;
  const tags = window as TagWindow;
  if (ids.ga) {
    tags.dataLayer ??= [];
    tags.gtag = function gtag() {
      // Google's script needs the arguments object itself, not an array.
      // eslint-disable-next-line prefer-rest-params
      tags.dataLayer!.push(arguments);
    };
    tags.gtag('js', new Date());
    tags.gtag('config', ids.ga);
  }
  if (ids.pixel) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    }) as Fbq;
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    tags.fbq ??= fbq;
    tags._fbq ??= fbq;
    // Only the events below: the pixel would otherwise also read buttons and form fields.
    tags.fbq('set', 'autoConfig', false, ids.pixel);
    tags.fbq('init', ids.pixel);
    tags.fbq('track', 'PageView');
  }
  const queued = waiting;
  waiting = [];
  if (ids.ga || ids.pixel) queued.forEach((send) => send());
  return Boolean(ids.ga || ids.pixel);
}

function send<K extends EventName>(name: K, data: AnalyticsEvents[K], done?: () => void) {
  const tags = window as TagWindow;
  const { ga, meta, metaName } = describeEvent(name, data);
  if (ids?.pixel) {
    const order = 'number' in data ? { eventID: data.number } : undefined;
    tags.fbq?.('track', metaName, meta, ...(order ? [order] : []));
  }
  if (ids?.ga) tags.gtag?.('event', name, { ...ga, ...(done && { event_callback: done }) });
  else done?.();
}

export function track<K extends EventName>(name: K, data: AnalyticsEvents[K]) {
  if (typeof window === 'undefined' || isPrivatePath(window.location.pathname)) return;
  if (ids) send(name, data);
  else if (waiting.length < 30) waiting.push(() => send(name, data));
}

/** For an event right before leaving the page: waits until it is sent, but never longer than a moment. */
export function trackBeforeLeaving<K extends EventName>(name: K, data: AnalyticsEvents[K]) {
  if (!ids?.ga && !ids?.pixel) return Promise.resolve();
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 600);
    send(name, data, ids?.ga ? resolve : () => setTimeout(resolve, 150));
  });
}
