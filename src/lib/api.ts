// Single source of truth for talking to the eSIM API on Railway.
//
// Same shape lives in:
//   • Next.js server components (running in Node on Vercel / locally)
//   • Next.js client components (running in the browser)
//   • Future: the React Native app
//
// We re-declare the response types here rather than importing
// from the API package so the website stays decoupled from the
// API repo's internal types. When the contract changes, update
// here AND the API together.

import type { OrderStatus } from './orderPhase';

export interface Country {
  code: string;
  name: string;
  packageCount: number;
  /** Cheapest retail price across all packages serving this country. */
  fromPrice: number;
  currency: string;
}

export interface CustomerPackage {
  id: string;
  slug: string;
  type: 'local' | 'regional' | 'global';
  currency: string;
  retailPrice: number;
  data: string;
  validity: number;
  voice?: number | null;
  text?: number | null;
  countries: { code: string; name: string }[];
  title: string;
  shortInfo?: string | null;
  planType?: string | null;
  hasFairUsagePolicy?: boolean;
  fairUsagePolicy?: string | null;
  activationPolicy?: string | null;
  operatorName?: string | null;
  isRoaming?: boolean | null;
  operatorInfo?: string[];
  otherInfo?: string | null;
  imageUrl?: string | null;
}

export interface CheckoutResponse {
  orderId: string;
  clientSecret: string;
  /** ⚠️ Returned once. It is the only way back into this order. */
  accessToken?: string;
  /** True when the API recognised the key and returned the order it already made. */
  replayed?: boolean;
}

export interface OrderDetail {
  id: string;
  /**
   * `cancelled` — set by the 59-min expiry sweep when the customer
   * never completed payment. The Stripe PaymentIntent is voided at
   * the same time so the card isn't held.
   */
  status: OrderStatus;
  /** `checking` while the payment check holds the payment for a person (status reads `paid`). See lib/orderPhase.ts. */
  stage?: 'checking' | null;
  email: string;
  quantity: number;
  currency: string;
  retailPrice: number;
  /** ISO timestamp — used by the post-checkout page to tell active
   *  checkout (show "Confirming payment…") from history view (show
   *  "Loading your eSIM…"). */
  createdAt: string;
  fulfilledAt: string | null;
  /** When `status === 'pending'` and the PaymentIntent is still in
   *  a payable state, this is the clientSecret Stripe Elements
   *  needs to resume the checkout. Null in every other status. */
  stripeClientSecret: string | null;
  package: CustomerPackage;
  airalo: unknown;
}

export interface InstallationSteps {
  steps: Record<string, string>;
  qr_code_url?: string;
  qr_code_data?: string;
  smdp_address_and_activation_code?: string;
  apn_type?: string;
  apn_value?: string | null;
  is_roaming?: boolean | null;
}
export interface DeviceInstructions {
  model: string | null;
  version: string | null;
  installation_via_qr_code: InstallationSteps;
  installation_manual: InstallationSteps;
  network_setup: InstallationSteps;
}
// Returned by `/v1/orders/:id/install`. The API normalises Airalo's
// post-purchase payload into a richer shape than what Airalo returns
// directly: in addition to forwarding their localised step list, we
// server-render the activation QR ourselves (base64 PNG inlined in
// `qrCode`), surface the raw LPA activation string for manual install,
// and extract the iOS 17.4+ universal-link install URL when present.
export interface InstallInstructions {
  iccid: string;
  language: string;
  /**
   * `data:image/png;base64,…` server-rendered from the LPA activation
   * string. Null if the order snapshot didn't carry a usable LPA — fall
   * back to `qrCodeUrl` then to FallbackSteps.
   */
  qrCode: string | null;
  /** Airalo-hosted PNG URL. Backup for `qrCode` if our LPA parse missed. */
  qrCodeUrl: string | null;
  /** Raw LPA activation string e.g. `LPA:1$smdp.example.com$abcdef`. */
  lpa: string | null;
  smdpAddress: string | null;
  matchingId: string | null;
  /** iOS 17.4+ one-tap install link. Tap on iPhone to install with zero scans. */
  appleInstallUrl: string | null;
  /**
   * Airalo's localised instructions payload, forwarded as-is. Shape
   * matches `getSimInstructions` from the SDK; absent if Airalo errored.
   */
  instructions: {
    data?: {
      instructions: {
        language: string;
        ios: DeviceInstructions[];
        android: DeviceInstructions[];
      };
    };
  } | null;
}

export interface UsageSnapshot {
  iccid: string;
  data: {
    data?: {
      remaining: number;
      total: number;
      expired_at: string;
      is_unlimited: boolean;
      status: string;
      remaining_voice?: number;
      remaining_text?: number;
      total_voice?: number;
      total_text?: number;
    };
  };
}

export interface TopupPackage {
  id: string;
  type: string;
  currency: string;
  retailPrice: number;
  data: string;
  validity: number;
  isUnlimited: boolean;
  title: string;
  shortInfo: string | null;
}

export interface TopupCheckoutResponse {
  topupId: string;
  clientSecret: string;
  /** ⚠️ Returned once. It is the only way back into this top-up. */
  accessToken?: string;
  replayed?: boolean;
}

export interface CompatibleDevice {
  os: string;
  brand: string;
  name: string;
}

export interface TopupDetail {
  id: string;
  parentOrderId: string;
  iccid: string;
  email: string;
  status: OrderStatus;
  stage?: 'checking' | null;
  currency: string;
  retailPrice: number;
  fulfilledAt: string | null;
  package: TopupPackage;
}

const base = (): string => {
  const url = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!url) throw new Error('NEXT_PUBLIC_API_BASE_URL not configured');
  return url.replace(/\/$/, '');
};

const get = async <T,>(path: string): Promise<T> => {
  const res = await fetch(`${base()}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    // Vercel's data cache holds the response for 30s before
    // re-fetching from Railway. Matches the backend's own
    // /v1/countries cache TTL — admin /settings changes
    // propagate to the public site within 30s.
    next: { revalidate: 30 },
  });
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
  const body = (await res.json()) as { data: T };
  return body.data;
};

const post = async <T,>(path: string, payload: unknown): Promise<T> => {
  const res = await fetch(`${base()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).message ?? ''; } catch { /* ignore */ }
    throw new Error(detail || `POST ${path} → ${res.status}`);
  }
  return res.json() as Promise<T>;
};

/**
 * The capability that opens ONE order, carried in the link.
 *
 * ⚠️ AN ORDER ID STOPPED BEING A PASSWORD. Every order-scoped route on
 * the API is now gated: a caller proves ownership either with a signed-in
 * Sinai session or with one of these scoped, expiring tokens, and a
 * request without one is answered 404 exactly as a request for an order
 * that does not exist. This site has no accounts, so the token IS how
 * its customers reach their own eSIM — it arrives in the receipt link
 * and in the confirmation email, and every page here passes it on.
 */
const key = (t?: string): string => (t ? `?t=${encodeURIComponent(t)}` : '');

/**
 * Where an order-scoped read should go.
 *
 * ⚠️ TWO DOORS, AND THE SIGNED-IN ONE IS NOT THE API. With a `?t=` the
 * request goes straight to the eSIM service, which is how a guest with
 * a receipt link reaches their order. Without one the caller may still
 * be a signed-in customer — but their session is in an httpOnly cookie
 * that page JavaScript cannot read, so the request goes to this site's
 * own `/api/session/...` instead, where the cookie rides along and the
 * server attaches the bearer. Before this, a customer clicking their
 * own purchase in /account/esims was answered 404.
 */
const orderFetch = (
  path: string,
  t?: string,
  /** Server callers only: the session read out of the httpOnly cookie. */
  bearer?: string,
  extraQuery = '',
): Promise<Response> => {
  const q = extraQuery ? `?${extraQuery}` : '';
  if (t) {
    return fetch(`${base()}/${path}${q ? `${q}&` : '?'}t=${encodeURIComponent(t)}`, { cache: 'no-store' });
  }
  if (bearer) {
    return fetch(`${base()}/${path}${q}`, {
      headers: { Authorization: `Bearer ${bearer}` },
      cache: 'no-store',
    });
  }
  /* ⚠️ RELATIVE ON PURPOSE, AND BROWSER-ONLY. A same-origin request
     carries the httpOnly cookie that page JavaScript cannot read; a
     server render has no browser to carry it and must pass `bearer`
     instead, which is why this is the last branch and not the first. */
  return fetch(`/api/session/${path}${q}`, { cache: 'no-store' });
};

/**
 * One key per purchase attempt, stable across retries of that attempt.
 *
 * ⚠️ WITHOUT IT THE API NOW REFUSES THE CHECKOUT, and with it a
 * declined card followed by "try again" resumes the order that already
 * exists instead of buying a second one. Held for the visit and
 * cleared once the purchase is made.
 */
const CART_KEY = 'sinaitaxi.esimCartToken';

const cartToken = (): string => {
  if (typeof window === 'undefined') return '';
  const existing = window.sessionStorage.getItem(CART_KEY);
  if (existing) return existing;
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const token = `esc_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  window.sessionStorage.setItem(CART_KEY, token);
  return token;
};

export const clearCartToken = (): void => {
  if (typeof window !== 'undefined') window.sessionStorage.removeItem(CART_KEY);
};

/** FNV-1a — short and stable; no dependency for something this small. */
const fold = (input: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

/** Changing what is bought is a new purchase; retrying a submit is not. */
export const purchaseKey = (parts: Array<string | number | undefined>): string =>
  `${cartToken()}_${fold(parts.map((x) => x ?? '').join('|'))}`;

export const api = {
  countries: (): Promise<Country[]> => get<Country[]>('/v1/countries'),
  packages: (code: string): Promise<CustomerPackage[]> =>
    get<CustomerPackage[]>(`/v1/countries/${encodeURIComponent(code)}/packages`),
  checkout: (payload: { packageId: string; email: string; quantity?: number; selectedCountryCode?: string; idempotencyKey?: string }) =>
    post<CheckoutResponse>('/v1/checkout', {
      ...payload,
      /* ⚠️ `customerId` is gone on purpose. The API stopped accepting a
         caller-declared owner — it derives one from the verified
         session — so sending it was at best noise and at worst an
         order dropped into somebody else's history. */
      idempotencyKey: payload.idempotencyKey
        ?? purchaseKey([payload.email, payload.packageId, payload.quantity ?? 1, payload.selectedCountryCode]),
    }),
  // Stale-sensitive endpoints — receipts poll until fulfilled,
  // usage updates in real time, so we never cache them.
  order: async (id: string, t?: string, bearer?: string): Promise<OrderDetail> => {
    const res = await orderFetch(`v1/orders/${encodeURIComponent(id)}`, t, bearer);
    if (!res.ok) throw new Error(`GET /v1/orders/${id} → ${res.status}`);
    return res.json() as Promise<OrderDetail>;
  },
  installInstructions: async (id: string, lang = 'en', t?: string, bearer?: string): Promise<InstallInstructions | null> => {
    const res = await orderFetch(`v1/orders/${encodeURIComponent(id)}/install`, t, bearer, `lang=${encodeURIComponent(lang)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GET /v1/orders/${id}/install → ${res.status}`);
    return res.json() as Promise<InstallInstructions>;
  },
  usage: async (id: string, t?: string, bearer?: string): Promise<UsageSnapshot | null> => {
    const res = await orderFetch(`v1/orders/${encodeURIComponent(id)}/usage`, t, bearer);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GET /v1/orders/${id}/usage → ${res.status}`);
    return res.json() as Promise<UsageSnapshot>;
  },
  topupPackages: async (orderId: string, t?: string, bearer?: string): Promise<{ iccid: string; currency: string; data: TopupPackage[] } | null> => {
    const res = await orderFetch(`v1/orders/${encodeURIComponent(orderId)}/topups`, t, bearer);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GET /v1/orders/${orderId}/topups → ${res.status}`);
    return res.json();
  },
  /**
   * ⚠️ THE PARENT ORDER'S KEY TRAVELS WITH IT. Buying more data is a
   * transaction against somebody's eSIM, and the API now requires the
   * caller to hold `resume` over the parent order before it will so
   * much as ask Airalo what that SIM can take.
   */
  topupCheckout: (payload: { orderId: string; packageId: string; idempotencyKey?: string }, t?: string) =>
    post<TopupCheckoutResponse>(`/v1/topup-checkout${key(t)}`, {
      ...payload,
      idempotencyKey: payload.idempotencyKey ?? purchaseKey(['topup', payload.orderId, payload.packageId]),
    }),
  compatibleDevices: (): Promise<CompatibleDevice[]> =>
    get<CompatibleDevice[]>('/v1/compatible-devices'),
  topup: async (id: string, t?: string, bearer?: string): Promise<TopupDetail> => {
    const res = await orderFetch(`v1/topups/${encodeURIComponent(id)}`, t, bearer);
    if (!res.ok) throw new Error(`GET /v1/topups/${id} → ${res.status}`);
    return res.json() as Promise<TopupDetail>;
  },
};
