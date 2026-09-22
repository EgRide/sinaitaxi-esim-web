// The signed-in customer's way into their own order.
//
// ─────────────────────────────────────────────────────────────
// WHY THIS EXISTS
//
// Every order-scoped route on the eSIM API is now gated: a caller
// proves ownership with a capability token from the receipt link, or
// with the session Sinai issued. A guest arriving from their email has
// the first. A signed-in customer clicking their own purchase in
// /account/esims has NEITHER — the session lives in an httpOnly
// cookie the browser will not show to page JavaScript, and the account
// list links to `/orders/:id` with nothing attached. Without this they
// are refused entry to their own eSIM.
//
// So the browser asks this route, on its own origin, and the cookie
// rides along automatically; the token is read here, on the server,
// and forwarded as a bearer. It never reaches the page bundle.
//
// ⚠️ AN ALLOWLIST, NOT A PROXY. Anything that forwards a session to
// another service becomes that service's front door, so only the
// read-only order routes a receipt page actually needs are reachable,
// and only GET. This is deliberately not a general escape hatch:
// adding a write here would hand the whole API a same-origin bypass
// of its own surface.
import { cookies } from 'next/headers';
import { CUSTOMER_TOKEN_COOKIE, customerApiBase } from '@/lib/customer-auth';

const ALLOWED: RegExp[] = [
  /^v1\/orders\/[A-Za-z0-9_-]{1,64}$/,
  /^v1\/orders\/[A-Za-z0-9_-]{1,64}\/install$/,
  /^v1\/orders\/[A-Za-z0-9_-]{1,64}\/usage$/,
  /^v1\/orders\/[A-Za-z0-9_-]{1,64}\/topups$/,
  /^v1\/topups\/[A-Za-z0-9_-]{1,64}$/,
];

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path } = await params;
  const joined = path.join('/');

  /* 404 rather than 403 on a path outside the surface: a refusal that
     distinguishes "not allowed" from "not a route" is a map of the
     API for anyone who asks. */
  if (!ALLOWED.some(r => r.test(joined))) {
    return Response.json({ message: 'Not found' }, { status: 404 });
  }

  const token = (await cookies()).get(CUSTOMER_TOKEN_COOKIE)?.value;
  if (!token) return Response.json({ message: 'Not signed in' }, { status: 401 });

  /* Only the query the API itself understands — `lang` for install
     instructions — is carried over. `t` is deliberately dropped: a
     caller with a capability token does not come through here. */
  const lang = new URL(req.url).searchParams.get('lang');
  const qs = lang ? `?lang=${encodeURIComponent(lang)}` : '';

  const upstream = await fetch(`${customerApiBase()}/${joined}${qs}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    cache: 'no-store',
  });
  const body = await upstream.text();
  return new Response(body, {
    status: upstream.status,
    headers: { 'content-type': upstream.headers.get('content-type') ?? 'application/json' },
  });
}
