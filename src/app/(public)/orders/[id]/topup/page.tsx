// Top-up picker. Server-fetches the list of compatible top-up
// packages for the order's eSIM and renders them as a selection.
// The actual checkout (Stripe Elements + payment) lives in the
// client-side TopupPicker component.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Zap } from 'lucide-react';
import { api } from '@/lib/api';
import { customerToken } from '@/lib/customer-auth';
import { TopupPicker } from './TopupPicker';

type Params = Promise<{ id: string }>;
type Search = Promise<{ t?: string }>;

export const metadata = { title: 'Top up your eSIM' };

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
export default async function TopupPage({
  params,
  searchParams,
}: { params: Params; searchParams: Search }) {
  const { id } = await params;
  const { t } = await searchParams;
  const bearer = t ? undefined : (await customerToken()) ?? undefined;

  const [order, topups] = await Promise.all([
    api.order(id, t, bearer).catch(() => null),
    api.topupPackages(id, t, bearer).catch(() => null),
  ]);

  if (!order) notFound();
  if (order.status !== 'fulfilled') {
    // Can't top up an eSIM that hasn't been provisioned yet.
    return (
      <section className="mx-auto max-w-2xl px-6 py-16">
        <Link href={`/orders/${id}${t ? `?t=${encodeURIComponent(t)}` : ''}`} className="inline-flex items-center gap-2 text-sm text-ink-600 hover:text-ink-900">
          <ArrowLeft className="h-4 w-4" /> Back to your order
        </Link>
        <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-6">
          <h1 className="text-xl font-bold text-amber-900">Not ready for top-up yet</h1>
          <p className="text-sm text-amber-800 mt-2">
            Your eSIM hasn't been activated. Once it's installed and
            in use, this page will show the compatible top-up
            packages.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-10">
      <Link href={`/orders/${id}${t ? `?t=${encodeURIComponent(t)}` : ''}`} className="inline-flex items-center gap-2 text-sm text-ink-600 hover:text-ink-900">
        <ArrowLeft className="h-4 w-4" /> Back to your order
      </Link>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid place-items-center w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow text-white">
          <Zap className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Top up your eSIM</h1>
          <p className="text-sm text-ink-500">
            Same eSIM, more data — no reinstall needed.
          </p>
        </div>
      </div>

      {!topups || topups.data.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-ink-100 bg-white p-8 text-center">
          <p className="text-sm text-ink-600">
            No top-up packages are available for this eSIM right now.
            Please check back later or contact support.
          </p>
        </div>
      ) : (
        <TopupPicker orderId={id} accessToken={t} packages={topups.data} />
      )}
    </section>
  );
}
