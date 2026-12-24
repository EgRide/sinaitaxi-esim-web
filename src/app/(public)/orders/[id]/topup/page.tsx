// Top-up picker. Server-fetches the list of compatible top-up
// packages for the order's eSIM and renders them as a selection.
// The actual checkout (Stripe Elements + payment) lives in the
// client-side TopupPicker component.
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { customerToken } from '@/lib/customer-auth';
import { HELP } from '@/site/info';
import { Back, Wrap } from '@/site/parts';
import { PRIVATE } from '@/site/private';
import { Btn, Empty, P } from '@/ui/kit';
import { TopupPicker } from './TopupPicker';

type Params = Promise<{ id: string }>;
type Search = Promise<{ t?: string }>;

export const metadata = { title: 'Top up your eSIM', ...PRIVATE };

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
  const back = `/orders/${id}${t ? `?t=${encodeURIComponent(t)}` : ''}`;
  if (order.status !== 'fulfilled') {
    // Can't top up an eSIM that hasn't been provisioned yet.
    return <Wrap className="flex flex-col gap-18 pt-20 pb-56"><Back href={back}>Back to your order</Back><Empty level={1} icon="smartphone" title="Not ready for top-up yet" action={<Btn kind="line" href={back}>Back to your order</Btn>}>Your eSIM hasn’t been activated. Once it’s installed and in use, this page will show the compatible top-up packages.</Empty></Wrap>;
  }
  const countries = order.package.countries ?? [];
  return <Wrap className="flex flex-col gap-18 pt-20 pb-56"><Back href={back}>Back to your order</Back><div className="flex flex-col gap-8"><h1 className="f-48 ph:!text-[36px]">Top up your eSIM</h1><P className="t-17">Same eSIM, more data. No reinstall needed.</P></div>
    {!topups || topups.data.length === 0 ? <Empty icon="card-sim" title="No packages right now" action={<Btn kind="line" href={HELP} target="_blank">Contact support</Btn>}>No top-up packages are available for this eSIM right now. Please check back later or contact support.</Empty>
      : <TopupPicker orderId={id} accessToken={t} packages={topups.data} plan={{ country: countries.length === 1 ? countries[0]!.name : countries.length ? `${countries.length} countries` : 'Travel data', data: order.package.data, validity: order.package.validity, network: order.package.operatorName ?? null }} />}</Wrap>;
}
