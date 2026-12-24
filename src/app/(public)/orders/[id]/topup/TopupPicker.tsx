'use client';

// Top-up flow: pick a package → confirm → Stripe Elements modal.
// The Stripe Elements provider is created once we have a
// clientSecret from the /v1/topup-checkout endpoint.
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements } from '@stripe/react-stripe-js';
import clsx from 'clsx';
import { said } from '@/buy/errors';
import { PayBox, PolicyAgreement, cardLook } from '@/buy/pay';
import { api, purchaseKey, type TopupPackage } from '@/lib/api';
import { fmtPrice } from '@/lib/price';
import { topupCheckoutAction } from '@/lib/topup-actions';
import { Lock, MiniSim, SimCard } from '@/site/parts';
import { Problem } from '@/ui/client';
import { Btn, Card, H3 } from '@/ui/kit';

interface Props {
  orderId: string;
  packages: TopupPackage[];
  /**
   * ⚠️ THE PARENT ORDER'S KEY. Topping up is a transaction against
   * somebody's eSIM, and the API now requires the caller to hold
   * `resume` over the parent before it will price one — so without
   * this the picker cannot buy anything.
   */
  accessToken?: string;
  /** The eSIM this data goes to. */
  plan: { country: string; data: string; validity: number; network: string | null };
}
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
const dataOf = (p: TopupPackage) => (p.isUnlimited ? 'Unlimited' : p.data);

let _stripeP: Promise<Stripe | null> | null = null;
const stripeP = () => {
  if (!_stripeP) {
    const k = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!k) throw new Error('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY not set');
    _stripeP = loadStripe(k);
  }
  return _stripeP;
};

export const TopupPicker: React.FC<Props> = ({ orderId, packages, accessToken, plan }) => {
  // Order by price ascending — feels right for upsell context.
  const sorted = useMemo(
    () => [...packages].sort((a, b) => a.retailPrice - b.retailPrice),
    [packages],
  );
  /* The first one on the screen, which is the cheapest. */
  const [selectedId, setSelectedId] = useState<string | null>(sorted[0]?.id ?? null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [topupId, setTopupId] = useState<string | null>(null);
  /** Returned once by the checkout; the receipt cannot open without it. */
  const [topupToken, setTopupToken] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Same agreement gate as the main checkout — the customer must
  // accept Terms + Refund Policy before we hit /v1/topup-checkout.
  const [agreed, setAgreed] = useState(false);

  const onChoose = async () => {
    if (!selectedId) return;
    if (!agreed) {
      setError('Please accept the Terms of Service and Refund Policy to continue.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      /* ⚠️ No key in the link means a signed-in customer: their session can only be read on the server, so the request
         goes through topupCheckoutAction. Straight from the browser the service refuses it. */
      const res = accessToken ? await api.topupCheckout({ orderId, packageId: selectedId }, accessToken) : await topupCheckoutAction({ orderId, packageId: selectedId, idempotencyKey: purchaseKey(['topup', orderId, selectedId]) });
      if ('error' in res) { setError(res.error); return; }
      setClientSecret(res.clientSecret);
      setTopupId(res.topupId);
      /* Returned once; it is the only way into the top-up receipt. */
      setTopupToken(res.accessToken);
    } catch (err) {
      setError(said(err));
    } finally {
      setBusy(false);
    }
  };

  const chosen = sorted.find((p) => p.id === selectedId); const options = useMemo(() => (clientSecret ? { clientSecret, appearance: cardLook() } : undefined), [clientSecret]);
  const sim = <SimCard country={plan.country} data={plan.data} days={days(plan.validity)} z={40} foot={plan.network ?? 'Your eSIM'} />;
  const grid = 'grid grid-cols-[1.25fr_1fr] items-start gap-28 ph:grid-cols-1';

  if (clientSecret && topupId && chosen) {
    return <div className={grid}><Card pad={26} className="gap-16"><div className="flex items-center justify-between gap-12"><H3 z={24}>{dataOf(chosen)}, {days(chosen.validity)}</H3><Btn kind="line" onClick={() => { setClientSecret(null); setTopupId(null); }}>Change package</Btn></div>
      <Elements key={clientSecret} stripe={stripeP()} options={options}><PayStep topupId={topupId} topupToken={topupToken} parentToken={accessToken} /></Elements></Card>{sim}</div>;
  }

  return <div className={grid}><fieldset className="min-w-0"><legend className="sr-only">Top-up packages</legend><div className="flex flex-col gap-12">{sorted.map(pkg => { const on = selectedId === pkg.id; return (
    <label key={pkg.id} className={clsx('flex cursor-pointer items-center gap-16 r-26 border-2 p-14 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary', on ? 'border-primary bg-psoft' : 'border-line bg-surface hover:border-ctrl')}><input type="radio" name="topup" value={pkg.id} checked={on} onChange={() => setSelectedId(pkg.id)} className="sr-only" /><MiniSim a={pkg.isUnlimited ? 'Unlimited' : `+${pkg.data}`} b={days(pkg.validity)} tone={on ? 'primary' : pkg.isUnlimited ? 'gold' : 'blue'} w={104} /><span className="flex min-w-0 flex-1 flex-col gap-3"><span className="t-16 font-bold">{dataOf(pkg)}, {days(pkg.validity)}</span>{(pkg.shortInfo || plan.network) && <span className="t-14 text-muted">{pkg.shortInfo ?? plan.network}</span>}<span className="mt-4 f-24">{fmtPrice(pkg.retailPrice, pkg.currency)}</span></span><span aria-hidden="true" className={clsx('flex size-24 flex-none items-center justify-center rounded-full border-2', on ? 'border-primary' : 'border-ctrl')}>{on && <span className="size-12 rounded-full bg-primary" />}</span></label>); })}</div></fieldset>
    <div className="flex flex-col gap-16">{sim}<Card className="gap-16"><div className="flex items-end justify-between"><span className="t-16 font-bold">To pay</span><span className="f-30 leading-none">{chosen ? fmtPrice(chosen.retailPrice, chosen.currency) : ''}</span></div><PolicyAgreement agreed={agreed} onChange={(v) => { setAgreed(v); if (v) setError(null); }} />
      <Btn h={54} full onClick={() => void onChoose()} busy={busy} icon={busy ? 'refresh-cw' : undefined} after={busy ? undefined : 'arrow-right'} disabled={!selectedId || busy || !agreed}>{busy ? 'Preparing…' : 'Continue to payment'}</Btn><Problem error={error} /><Lock /></Card></div></div>;
};

/**
 * Where a paid top-up lands, carrying both keys it needs: its own to
 * open the receipt, and the parent's so the link back to the eSIM
 * still opens too.
 */
const receiptHref = (topupId: string, topupToken?: string, parentToken?: string): string => {
  const q = new URLSearchParams();
  if (topupToken) q.set('t', topupToken);
  if (parentToken) q.set('parent', parentToken);
  const qs = q.toString();
  return `/topups/${topupId}${qs ? `?${qs}` : ''}`;
};

const PayStep: React.FC<{
  topupId: string;
  /** The top-up's own key — the receipt page will not open without it. */
  topupToken?: string;
  /** The parent's key, so "back to your eSIM" still works from there. */
  parentToken?: string;
}> = ({ topupId, topupToken, parentToken }) => {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setError(null);
    setSubmitting(true);
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}${receiptHref(topupId, topupToken, parentToken)}` },
      redirect: 'if_required',
    });
    setSubmitting(false);
    if (result.error) {
      setError(result.error.message ?? 'Payment failed.');
      return;
    }
    router.push(receiptHref(topupId, topupToken, parentToken));
  };

  return <PayBox onPay={onPay} submitting={submitting} off={!stripe} error={error} label="Pay now" />;
};
