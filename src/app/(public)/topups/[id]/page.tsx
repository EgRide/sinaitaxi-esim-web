// Top-up receipt — polls /v1/topups/:id until status leaves
// "pending". Mirrors the order receipt page but simpler since
// there's no QR / install — the eSIM is already installed.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { customerToken } from '@/lib/customer-auth';
import { TopupPoller } from './TopupPoller';

type Params = Promise<{ id: string }>;
type Search = Promise<{ t?: string; parent?: string }>;

export const metadata = { title: 'Top-up receipt' };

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
  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      <Link
        href={`/orders/${initial.parentOrderId}${parent ? `?t=${encodeURIComponent(parent)}` : ''}`}
        className="inline-flex items-center gap-2 text-sm text-ink-600 hover:text-ink-900">
        <ArrowLeft className="h-4 w-4" /> Back to your eSIM
      </Link>
      <div className="mt-6">
        <TopupPoller initial={initial} accessToken={t} />
      </div>
    </section>
  );
}
