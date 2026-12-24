// Post-checkout — order status. Server-fetches once, then the
// client component polls every 3s until the order moves out of
// "pending" (Stripe webhook → Airalo order placement on the
// API). Once fulfilled, we render the QR code + activation
// instructions from Airalo's order response.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { customerToken } from '@/lib/customer-auth';
import { Wrap } from '@/site/parts';
import { PRIVATE } from '@/site/private';
import { OrderPoller } from './OrderPoller';

export const metadata: Metadata = { title: 'Your eSIM order', ...PRIVATE };

type Params = Promise<{ id: string }>;
type Search = Promise<{ t?: string }>;

/**
 * ⚠️ AN ORDER ID IS NO LONGER ENOUGH TO OPEN THIS PAGE, and that is the
 * point — it used to be, for anyone who had it.
 *
 * There are exactly two ways in, and this page supports both:
 *   `?t=`     the capability minted at checkout and repeated in the
 *             confirmation email — scoped to one order, expiring. This
 *             is how a guest, who has no account, reaches their eSIM.
 *   session   a signed-in customer arriving from /account/esims has no
 *             `?t=` and needs none: their session is read from the
 *             httpOnly cookie here on the server and forwarded as a
 *             bearer, and the client poller reaches it through this
 *             site's own /api/session route.
 *
 * ⚠️ `?t=` IS A CREDENTIAL IN A URL, which browser history and the
 * API's request log will keep. Trading it for a cookie on first load
 * is the right end state and is written up as remaining work.
 */
export default async function OrderPage({
  params,
  searchParams,
}: { params: Params; searchParams: Search }) {
  const { id } = await params;
  const { t } = await searchParams;
  /* No capability in the link means the reader may still be a
     signed-in customer; their session is only readable here. */
  const bearer = t ? undefined : (await customerToken()) ?? undefined;
  let initial: Awaited<ReturnType<typeof api.order>>;
  try {
    initial = await api.order(id, t, bearer);
  } catch {
    notFound();
  }
  return (
    <Wrap className="flex flex-col gap-20 pt-28 pb-56">
      <OrderPoller initial={initial} accessToken={t} />
    </Wrap>
  );
}
