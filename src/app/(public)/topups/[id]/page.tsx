// Top-up receipt — polls /v1/topups/:id until status leaves
// "pending". Mirrors the order receipt page but simpler since
// there's no QR / install — the eSIM is already installed.
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { customerToken } from '@/lib/customer-auth';
import { Back, Wrap } from '@/site/parts';
import { PRIVATE } from '@/site/private';
import { TopupPoller } from './TopupPoller';

type Params = Promise<{ id: string }>;
type Search = Promise<{ t?: string; parent?: string }>;

export const metadata = { title: 'Top-up receipt', ...PRIVATE };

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
export default async function TopupReceipt({
  params,
  searchParams,
}: { params: Params; searchParams: Search }) {
  const { id } = await params;
  const { t, parent } = await searchParams;
  const bearer = t ? undefined : (await customerToken()) ?? undefined;
  let initial;
  try { initial = await api.topup(id, t, bearer); }
  catch { notFound(); }
  const back = `/orders/${initial.parentOrderId}${parent ? `?t=${encodeURIComponent(parent)}` : ''}`;
  return <Wrap className="flex flex-col gap-18 pt-20 pb-56"><Back href={back}>Back to your eSIM</Back><TopupPoller initial={initial} accessToken={t} back={back} /></Wrap>;
}
