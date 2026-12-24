'use client';

// Polls /v1/orders/:id every 3s until status leaves "pending".
// Renders five layouts depending on status:
//   • pending (fresh)     — spinner + "Confirming payment…"
//   • pending (>30min, has client secret) — Resume Payment with Stripe Elements
//   • pending (>30min, no secret) — "Loading your eSIM…" history view
//   • cancelled           — "This order expired" with CTA to start fresh
//   • fulfilled           — QR + the network's own install steps + usage
//   • fulfillment_failed  — error panel with support contact
import clsx from 'clsx';
import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements } from '@stripe/react-stripe-js';
import { PayBox, cardLook } from '@/buy/pay';
import { api, clearCartToken, type OrderDetail, type InstallInstructions, type UsageSnapshot, type DeviceInstructions } from '@/lib/api';
import { orderPhase, pollEveryMs } from '@/lib/orderPhase';
import { fmtPrice } from '@/lib/price';
import { COMPANY, MAIL, wa } from '@/site/info';
import { EndCard, Nums, SimCard } from '@/site/parts';
import { day } from '@/site/words';
import { Seg } from '@/ui/form';
import { Badge, Btn, Card, Icon, KV, P } from '@/ui/kit';

const Mail = () => <a className="font-semibold text-ink underline" href={MAIL}>{COMPANY.email}</a>;
const where = (o: OrderDetail) => (o.package.countries?.length === 1 ? o.package.countries[0]!.name : o.package.countries?.length ? `${o.package.countries.length} countries` : 'Travel data');
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

export const OrderPoller: React.FC<{ initial: OrderDetail; accessToken?: string }> = ({
  initial,
  accessToken,
}) => {
  const [order, setOrder] = useState(initial);

  /**
   * ⚠️ THE ATTEMPT ENDS HERE, NOT AT THE CHECKOUT FORM. Clearing the
   * cart token the moment an order row existed looked tidy and
   * defeated the whole point: a declined card sends the customer back
   * through the plans, and with the token already gone the next
   * submit minted a fresh key and bought the data a second time —
   * exactly the retry loop the key exists to collapse. The attempt is
   * over when the order leaves `pending`, whichever way it left.
   */
  useEffect(() => {
    if (order.status === 'pending') return;
    clearCartToken();
  }, [order.status]);

  /* ⚠️ Keep asking until the eSIM is ready or the order has settled — not only while `pending`. After the payment the
     order is `paid`, then `processing`, for a few seconds; stopping there showed "ready" with no QR (lib/orderPhase.ts). */
  const phase = orderPhase(order);
  const every = pollEveryMs(phase);
  useEffect(() => {
    if (every === null) return;
    let cancelled = false;
    const id = setInterval(async () => {
      try {
        /* Same key the server render used — without it every poll
           after the first paint answers 404. */
        const next = await api.order(order.id, accessToken);
        if (cancelled) return;
        setOrder(next);
      } catch {
        // Swallow — keep retrying. Spurious failures during
        // poll shouldn't break the UI.
      }
    }, every);
    return () => { cancelled = true; clearInterval(id); };
  }, [order.id, every, accessToken]);

  if (phase === 'failed') return <Failed order={order} />;
  if (phase === 'cancelled') return <Expired order={order} />;
  if (phase === 'preparing') return <Preparing order={order} />;
  if (phase === 'checking') return <Checking order={order} />;
  if (phase === 'refunding' || phase === 'refunded') return <Refunded order={order} done={phase === 'refunded'} />;
  if (phase === 'other') return <Unclear order={order} />;
  // Pending — three sub-states keyed on what Stripe says about
  // the PaymentIntent. We treat the client secret as the source
  // of truth, not order age:
  //   1. Stripe still hands us a clientSecret — the intent is in
  //      a payable state. Render Resume Payment immediately,
  //      regardless of order age. Whether the customer just came
  //      from My eSIMs to finish an abandoned purchase or refreshed
  //      mid-checkout, this is what they need to see.
  //   2. No clientSecret, fresh order (<5 min) — payment likely
  //      succeeded and the webhook is in flight. "Confirming your
  //      payment…" is the right copy here.
  //   3. No clientSecret, stale order — payment succeeded but
  //      the webhook fulfilment got stuck. Show the neutral
  //      "Loading your eSIM…" view and keep polling.
  if (phase === 'awaiting_payment') {
    if (order.stripeClientSecret) {
      return <ResumePayment order={order} clientSecret={order.stripeClientSecret} accessToken={accessToken} />;
    }
    const ageMs = Date.now() - Date.parse(order.createdAt ?? '');
    const stale = Number.isFinite(ageMs) && ageMs > 5 * 60_000;
    return stale ? <ResumingHistory /> : <Pending />;
  }
  /* ⚠️ The link's key goes on to the QR, install and usage requests too: without it a guest's QR answered 404 and the
     page said "QR unavailable" right after paying (18 Dec 2026). */
  return <Fulfilled order={order} accessToken={accessToken} />;
};

// Paid; the eSIM is being bought. Usually a few seconds.
const Preparing: React.FC<{ order: OrderDetail }> = ({ order }) => <EndCard live spin icon="card-sim" tone="green" title="Payment received. Getting your eSIM ready…">This usually takes a few seconds. You can leave this page open: we’ll also email <strong className="text-fg">{order.email}</strong> as soon as it’s ready.</EndCard>;
// The payment check held the payment for a person to look at. Nothing is bought until it is approved; a payment that
// is not approved is refunded in full.
const Checking: React.FC<{ order: OrderDetail }> = ({ order }) => <EndCard live icon="shield-check" tone="blue" title="We’re checking your payment" reference={order.id}>Some payments get a quick check by our team before the eSIM is sent. Once it’s approved, your eSIM appears here and we email it to <strong className="text-fg">{order.email}</strong>. If we can’t approve it, the full amount goes back to your card.</EndCard>;
const Refunded: React.FC<{ order: OrderDetail; done: boolean }> = ({ order, done }) => <EndCard icon={done ? 'check' : 'undo-2'} tone={done ? 'green' : 'blue'} title={done ? 'This order was refunded' : 'Your refund is on its way'} reference={order.id}>The money goes back to the card you paid with. How long it takes to show depends on your bank. Questions: <Mail />.</EndCard>;
// A status this page does not know yet. Never shown as ready.
const Unclear: React.FC<{ order: OrderDetail }> = ({ order }) => <EndCard icon="search" tone="grey" title="We’re looking at this order" reference={order.id}>Your eSIM isn’t ready to show here. Email <Mail /> with the reference below and we’ll help.</EndCard>;
const Pending = () => <EndCard live spin icon="refresh-cw" tone="blue" title="Confirming your payment…">Your eSIM will appear here in a few seconds. You can leave this page open. We’ll also email you as soon as it’s ready.</EndCard>;
// Shown when the customer comes back to a `pending` order from My eSIMs and the payment can not be read right now.
const ResumingHistory = () => <EndCard live spin icon="refresh-cw" tone="blue" title="Loading your eSIM…">If this purchase didn’t complete earlier, you’ll be able to resume payment in a moment. No charge has been made twice.</EndCard>;
const Failed: React.FC<{ order: OrderDetail }> = ({ order }) => <EndCard icon="triangle-alert" tone="danger" title="Something went wrong" reference={order.id} action={<Btn kind="line" icon="whatsapp" href={wa(`I need help with eSIM order ${order.id}`)} target="_blank">Contact support</Btn>}>Your payment was received but we couldn’t activate the eSIM with our provider. Our team has been notified and we’ll contact you at <strong className="text-fg">{order.email}</strong> with the activation details, or a full refund.</EndCard>;
// Shown when the 59-minute expiry sweep has flipped the order to `cancelled` because the customer never finished
// paying. Stripe has been told to cancel the PaymentIntent at the same time, so the card isn't held.
const Expired: React.FC<{ order: OrderDetail }> = ({ order }) => <EndCard icon="hourglass" tone="warn" title="This order expired" reference={order.id} action={<><Btn href="/#all">Browse destinations</Btn><Btn kind="line" href="/account/esims">Back to My eSIMs</Btn></>}>We couldn’t complete the payment within the 60-minute hold window, so the order was cancelled automatically. No charge was made.</EndCard>;

// Lazy-init Stripe client. The same pattern as CheckoutForm.
let _stripe: Promise<Stripe | null> | null = null;
const stripePromise = (): Promise<Stripe | null> => {
  if (_stripe) return _stripe;
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) { _stripe = Promise.resolve(null); return _stripe; }
  _stripe = loadStripe(key);
  return _stripe;
};

// Resume Payment — re-mounts Stripe Elements with the original clientSecret so the customer can finish a checkout they
// abandoned earlier. The same PaymentIntent: no new order is made, and the webhook still delivers this one.
const ResumePayment: React.FC<{ order: OrderDetail; clientSecret: string; accessToken?: string }> = ({
  order,
  clientSecret,
  accessToken,
}) => {
  const options = useMemo(() => ({ clientSecret, appearance: cardLook() }), [clientSecret]);
  return <div className="grid grid-cols-[1.2fr_1fr] items-start gap-28 ph:grid-cols-1"><div className="flex flex-col gap-18"><div className="flex flex-col gap-8"><Badge tone="warn" icon="hourglass" className="self-start">Payment pending</Badge><h1 className="f-44 ph:!text-[34px]">Finish your purchase</h1><P className="t-16">We saved your order. You have less than an hour from when you started to complete payment. After that the order is cancelled automatically. <strong className="text-fg">No charge has been made yet.</strong></P></div>
    <Card pad={26}><Elements stripe={stripePromise()} options={options}><ResumePaymentForm order={order} accessToken={accessToken} /></Elements></Card></div>
    <aside aria-label="Your plan" className="flex flex-col gap-14"><SimCard country={where(order)} data={order.package.data} days={days(order.package.validity)} z={46} top={<Badge tone="warn" icon="hourglass">Payment pending</Badge>} foot={<span className="flex items-end justify-between"><span>Total</span><span className="f-26 leading-none text-onn">{fmtPrice(order.retailPrice, order.currency)}</span></span>} /><P>Want to start over? <Link href="/#all" className="-my-12 inline-block py-12 font-semibold text-ink underline">Browse other plans</Link></P></aside></div>;
};

const ResumePaymentForm: React.FC<{ order: OrderDetail; accessToken?: string }> = ({ order, accessToken }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setError(null);
    setSubmitting(true);
    const result = await stripe.confirmPayment({
      elements,
      // Land back on the same /orders/:id page; the poller will
      // detect status===fulfilled within seconds and swap to the
      // Fulfilled view automatically.
      /* ⚠️ THE KEY SURVIVES THE ROUND TRIP THROUGH STRIPE, or the
         customer is returned to a receipt that cannot read the order
         they have just paid for. Stripe appends its own parameters
         with `&`, so an existing query string is preserved. */
      confirmParams: {
        return_url: `${window.location.origin}/orders/${order.id}${
          accessToken ? `?t=${encodeURIComponent(accessToken)}` : ''
        }`,
      },
      redirect: 'if_required',
    });
    setSubmitting(false);
    if (result.error) {
      setError(result.error.message ?? 'Payment failed.');
      return;
    }
    // Force a refresh so the poller re-runs and we don't have to
    // wait for the 3s interval.
    window.location.reload();
  };

  return <PayBox onPay={onPay} submitting={submitting} off={!stripe} error={error} label={`Pay ${fmtPrice(order.retailPrice, order.currency)}`}><P className="t-14">Same order: finishing this completes the original purchase.</P></PayBox>;
};

const Fulfilled: React.FC<{ order: OrderDetail; accessToken?: string }> = ({ order, accessToken }) => {
  const [platform, setPlatform] = useState<Platform>('ios');
  /* After the first paint: the server does not know the phone. */
  useEffect(() => { setPlatform(detectPlatform()); }, []);
  const [instructions, setInstructions] = useState<InstallInstructions | null>(null);
  const [asked, setAsked] = useState<'loading' | 'done'>('loading');
  const [usage, setUsage] = useState<UsageSnapshot | null>(null);

  const fetchUsage = async () => {
    try {
      const next = await api.usage(order.id, accessToken);
      setUsage(next);
    } catch { /* ignore — keep last good snapshot */ }
  };
  const loadInstall = async () => {
    setAsked('loading');
    try { setInstructions(await api.installInstructions(order.id, 'en', accessToken)); } catch { /* the page offers "Try again" */ } finally { setAsked('done'); }
  };
  useEffect(() => {
    // Fetch once on mount — instructions don't change.
    void loadInstall();
    // Usage refreshes on each tab focus + initial mount.
    void fetchUsage();
    const onFocus = () => { void fetchUsage(); };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.id, accessToken]);

  const iccid = instructions?.iccid ?? null; const p = order.package;
  const device = instructions?.instructions?.data?.instructions?.[platform]?.[0];
  /* The network's own code first, then the one our server read from the order. */
  const code = device?.installation_via_qr_code?.smdp_address_and_activation_code ?? instructions?.lpa ?? null;
  const qr = instructions?.qrCode ?? instructions?.qrCodeUrl ?? null;
  return <>
    <section className="flex items-center gap-18 r-28 bg-leaf p-24 text-onleaf ph:flex-col ph:items-start ph:gap-12 ph:p-18"><span aria-hidden="true" className="flex size-56 flex-none items-center justify-center rounded-full bg-surface text-green"><Icon name="check" size={28} w={2.6} /></span><div className="flex min-w-0 flex-1 flex-col gap-4"><h1 className="f-34 ph:!text-[28px]">Your eSIM is ready</h1><p className="t-15 font-medium break-words">Receipt and activation instructions sent to <strong>{order.email}</strong>.</p></div></section>
    <div className="grid grid-cols-[1.12fr_1fr] items-start gap-20 ph:grid-cols-1"><div className="flex min-w-0 flex-col gap-18">
      <SimCard country={where(order)} data={p.data} days={days(p.validity)} z={p.data.length > 7 ? 44 : 60} cut={56} top={<Badge tone="onnavy" icon="check">Activated</Badge>} right={asked === 'loading' ? <span role="status" aria-label="Loading the QR code" className="block size-232 flex-none animate-pulse r-16 bg-nline ph:mx-auto" /> : qr ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={qr} alt="eSIM QR code" width={232} height={232} className="block size-232 flex-none r-16 bg-white object-contain p-14 ph:mx-auto" /> : <span className="flex size-232 flex-none flex-col items-center justify-center gap-8 r-20 bg-navy2 p-20 text-center ph:mx-auto"><Icon name="qr-code" size={34} /><span className="t-15 font-semibold">QR unavailable</span><span className="t-13 text-nm">{code ? 'Use the activation code below, or contact support.' : 'Try again, or contact support.'}</span>{!code && <Btn kind="white" onClick={() => void loadInstall()}>Try again</Btn>}</span>}
        foot={<div className="flex flex-col gap-14"><span className="flex items-start gap-10 leading-[1.5]"><Icon name="wifi" size={18} className="mt-1 text-nleaf" /><span>Scan with your phone’s camera, then follow the prompt. Make sure the device is on Wi-Fi first.</span></span>{platform === 'ios' && instructions?.appleInstallUrl && <a href={instructions.appleInstallUrl} className="flex min-h-52 items-center justify-center gap-10 rounded-full bg-surface t-16 font-semibold text-fg print:hidden"><Icon name="smartphone" size={20} />Install on this iPhone</a>}{code && <ActivationCode code={code} />}{iccid && <span className="flex flex-wrap justify-between gap-10"><span>ICCID</span><span className="mono-13 text-onn">…{iccid.slice(-10)}</span></span>}</div>} />
      {usage?.data?.data ? <UsageCard usage={usage} onRefresh={fetchUsage} /> : null}
      {iccid ? <section className="flex items-center justify-between gap-18 r-28 bg-leaf p-24 text-onleaf print:hidden ph:flex-col ph:items-stretch"><div className="flex flex-col gap-4"><span className="t-14 font-semibold">Running low?</span><h2 className="f-26">Top up this eSIM</h2><span className="t-15 font-medium">Add more data without reinstalling.</span></div><Btn kind="navy" h={54} after="arrow-right" href={`/orders/${order.id}/topup${accessToken ? `?t=${encodeURIComponent(accessToken)}` : ''}`}>Top up</Btn></section> : null}</div>
    <div className="flex min-w-0 flex-col gap-18"><InstallCard device={device} platform={platform} setPlatform={setPlatform} />
      <Card pad={24}><h2 className="mb-10 f-22">Order details</h2><KV items={[['Order reference', <span key="r" className="mono-13 break-all">{order.id}</span>], ['Destination', where(order)], ['Plan', `${p.data}, ${days(p.validity)}`], p.operatorName ? ['Network', p.operatorName] : null, ['Fair use', p.hasFairUsagePolicy && p.fairUsagePolicy ? p.fairUsagePolicy : 'No limit on this plan'], ['Activation', p.activationPolicy === 'purchase' ? 'When the eSIM is bought' : p.activationPolicy && p.activationPolicy !== 'first-usage' ? p.activationPolicy : 'When data is first used'], ['Bought', day(order.createdAt)], ['Total paid', fmtPrice(order.retailPrice, order.currency)]]} /><Btn kind="line" icon="printer" className="mt-10 self-start print:hidden" onClick={() => window.print()}>Print receipt</Btn></Card>
      <Card pad={24} className="gap-12 print:hidden"><h2 className="f-22">Something wrong?</h2><P>Tell us what happened, with your order reference, and we’ll look at it. What can be refunded is in the <Link href="/refund-policy" className="font-semibold text-ink underline">Refund Policy</Link>.</P><div className="flex flex-wrap gap-10"><Btn kind="leaf" icon="whatsapp" href={wa(`I need help with eSIM order ${order.id}`)} target="_blank">Chat on WhatsApp</Btn><Btn kind="line" icon="mail" href={`${MAIL}?subject=${encodeURIComponent(`eSIM order ${order.id}`)}`}>Email us</Btn></div></Card></div></div></>;
};

// ── Live usage ────────────────────────────────────────────────
const UsageCard: React.FC<{
  usage: UsageSnapshot;
  onRefresh: () => Promise<void> | void;
}> = ({ usage, onRefresh }) => {
  const u = usage.data.data;
  const [refreshing, setRefreshing] = useState(false);
  if (!u) return null;
  const usedMb = u.total - u.remaining;
  const pct = u.total > 0 ? Math.min(100, Math.round((usedMb / u.total) * 100)) : 0;
  const daysLeft = u.expired_at ? Math.max(0, Math.ceil((new Date(u.expired_at).getTime() - Date.now()) / 86400000)) : null;

  const click = async () => {
    setRefreshing(true);
    try { await onRefresh(); } finally { setRefreshing(false); }
  };
  const word = u.status.replace(/_/g, ' ').toLowerCase().replace(/^./, (x) => x.toUpperCase());
  return <Card pad={24} className="gap-14"><div className="flex items-center justify-between gap-10"><h2 className="f-22">Live usage</h2><Badge tone={u.status === 'ACTIVE' ? 'green' : 'grey'} dot>{word}</Badge></div>
    <div className="flex items-end justify-between gap-12"><span className="flex flex-col gap-2"><span className="t-14 font-medium text-muted">Data left</span><span className="f-40 leading-none">{u.is_unlimited ? 'Unlimited' : fmtMb(u.remaining)}</span></span>{!u.is_unlimited && <span className="t-14 font-medium text-muted">of {fmtMb(u.total)}</span>}</div>
    {!u.is_unlimited && u.total > 0 ? <div role="img" aria-label={`${pct}% used`} className="h-10 overflow-hidden rounded-full bg-fill"><span className={clsx('block h-full rounded-full', pct < 75 ? 'bg-green' : pct < 90 ? 'bg-warn' : 'bg-danger')} style={{ width: `${pct}%` }} /></div> : null}
    <div className="flex flex-wrap items-center justify-between gap-12 border-t border-line pt-12"><span className="flex flex-col gap-2"><span className="t-13 font-medium text-muted">Expires</span><span className="t-15 font-semibold">{daysLeft != null ? `In ${days(daysLeft)}, ${day(u.expired_at)}` : 'Not known yet'}</span></span><Btn kind="soft" icon="refresh-cw" busy={refreshing} onClick={() => void click()} className="print:hidden">Refresh usage</Btn></div></Card>;
};

// ── Steps ─────────────────────────────────────────────────────
// Three ways (QR, manual, network setup) for two kinds of phone. The network's own steps when they came with the order;
// general ones when they did not, so there is always a path to activate.
type Method = 'qr' | 'manual' | 'apn';
type Platform = 'ios' | 'android';
const METHODS: Array<{ value: Method; label: string }> = [{ value: 'qr', label: 'QR install' }, { value: 'manual', label: 'Manual' }, { value: 'apn', label: 'Network setup' }];

const InstallCard = ({ device, platform, setPlatform }: { device: DeviceInstructions | undefined; platform: Platform; setPlatform: (p: Platform) => void }) => {
  const [method, setMethod] = useState<Method>('qr'); const steps = device ? stepsFor(device, method) : undefined; const net = device?.network_setup;
  const list: ReactNode[] = steps && Object.keys(steps).length > 0 ? Object.entries(steps).sort(([a], [b]) => Number(a) - Number(b)).map(([, t]) => t) : FALLBACK_STEPS[platform][method];
  return <Card pad={24} className="gap-18"><div className="flex flex-wrap items-center justify-between gap-14"><h2 className="f-26">Install your eSIM</h2><Seg<Platform> label="Your phone" value={platform} onChange={setPlatform} items={[{ value: 'ios', label: 'iPhone' }, { value: 'android', label: 'Android' }]} className="ph:w-full" /></div>
    <div role="group" aria-label="How to install" className="flex gap-4 border-b border-line">{METHODS.map((m) => <button key={m.value} type="button" aria-pressed={m.value === method} onClick={() => setMethod(m.value)} className={clsx('-mb-1 flex min-h-44 items-center border-b-3 px-12 t-14 font-semibold whitespace-nowrap', m.value === method ? 'border-primary text-ink' : 'border-transparent text-muted hover:text-fg')}>{m.label}</button>)}</div>
    <Nums items={list} />
    {method === 'apn' && net?.apn_value ? <div className="flex flex-wrap gap-24 r-18 bg-fill p-16"><span className="flex flex-col gap-2"><span className="t-13 font-medium text-muted">APN</span><span className="mono-16 break-all">{net.apn_value}</span></span>{net.apn_type && <span className="flex flex-col gap-2"><span className="t-13 font-medium text-muted">Type</span><span className="t-15 font-semibold">{net.apn_type}</span></span>}</div> : null}</Card>;
};

const ActivationCode: React.FC<{ code: string }> = ({ code }) => {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked — user can still long-press to copy */
    }
  };
  return <details className="group r-20 bg-white/7 px-16"><summary className="flex min-h-52 cursor-pointer items-center justify-between gap-12 t-15 font-semibold text-onn">Activation code, for manual install<Icon name="chevron-down" size={18} className="transition-transform group-open:rotate-180" /></summary><div className="flex items-center justify-between gap-12 pb-16 ph:flex-col ph:items-stretch"><span className="mono-13 min-w-0 leading-[1.5] break-all text-onn select-all">{code}</span><Btn kind={copied ? 'leaf' : 'white'} icon={copied ? 'check' : 'copy'} onClick={() => void onCopy()} className="print:hidden"><span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span></Btn></div></details>;
};

// Used when the network's own steps are missing, or empty for the chosen way: a customer never sees an empty pane.
const FALLBACK_STEPS: Record<Platform, Record<Method, string[]>> = {
  ios: {
    qr: ["Open Settings, then Cellular (or Mobile Data).", "Tap Add eSIM, then Use QR Code.", "Scan the QR code on this page with your phone’s camera.", "Label the new plan, for example Travel eSIM.", "After landing, enable Data Roaming on this plan."],
    manual: ["Open Settings, then Cellular, Add eSIM and Enter Details Manually.", "Copy the activation code on this page.", "Paste it as the SM-DP+ address and activation code.", "Confirm the plan details, then label it.", "Enable Data Roaming when you arrive."],
    apn: ["Open Settings, then Cellular, and choose the travel eSIM line.", "Tap Cellular Data Network.", "Enter the APN value shown below in the APN field.", "Toggle the line on and enable Data Roaming."],
  },
  android: {
    qr: ["Open Settings, then Network and Internet, then SIMs (or Mobile Network).", "Tap Add eSIM, or Download a SIM instead.", "Scan the QR code on this page with your phone’s camera.", "Confirm the plan and give it a label.", "Enable Roaming on the new plan after you land."],
    manual: ["Open Settings, then Network and Internet, SIMs and Add eSIM.", "Choose Enter manually. The label varies by manufacturer.", "Paste the activation code shown on this page.", "Confirm and label the plan.", "Enable Roaming on this line when abroad."],
    apn: ["Open Settings, then Network and Internet, SIMs, and choose the travel eSIM.", "Tap Access Point Names, then + to add a new APN.", "Use the APN value shown below and leave other fields blank.", "Save, then set the new APN as active."],
  },
};

// ── Helpers ───────────────────────────────────────────────────
const stepsFor = (
  device: DeviceInstructions,
  method: 'qr' | 'manual' | 'apn',
): Record<string, string> | undefined => {
  if (method === 'qr') return device.installation_via_qr_code?.steps;
  if (method === 'manual') return device.installation_manual?.steps;
  return device.network_setup?.steps;
};

const detectPlatform = (): 'ios' | 'android' => {
  if (typeof navigator === 'undefined') return 'ios';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android')) return 'android';
  return 'ios';
};

const fmtMb = (mb: number): string => {
  if (mb >= 1024) return `${(mb / 1024).toFixed(mb >= 10240 ? 0 : 1)} GB`;
  return `${Math.round(mb)} MB`;
};

