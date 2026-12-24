// Inline checkout within an opened plan. Two stages:
//   1. START  — the signed-in customer agrees and continues: /v1/checkout answers with a Stripe client secret.
//   2. PAYING — PaymentStep (below), shown by PackageList in place of the plans, then /orders/{id}.
'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements } from '@stripe/react-stripe-js';
import { said } from '@/buy/errors';
import { PayBox, PolicyAgreement, Sum, cardLook } from '@/buy/pay';
import { api, type CustomerPackage } from '@/lib/api';
import { switchAccountAction } from '@/lib/customer-switch';
import { fmtPrice } from '@/lib/price';
import { Lock, SimCard } from '@/site/parts';
import { Dialog, Problem } from '@/ui/client';
import { Avatar, Btn, Card, H3, Icon, P } from '@/ui/kit';

export interface CheckoutUser {
  id: string;
  email: string;
  fullName?: string | null;
}
/** An order that waits for its payment. */
export interface Started { orderId: string; accessToken?: string; clientSecret: string }

interface Props {
  pkg: CustomerPackage;
  /** Signed-in customer. `null` triggers the "Sign in to buy" gate. */
  user: CheckoutUser | null;
  /** Path to come back to after login (`/destinations/[code]`). */
  loginNext: string;
  /** ISO 3166 alpha-2 of the country page the customer is browsing. Forwarded to /v1/checkout so the order
   *  remembers the chosen destination, even for regional and global plans that span many countries. */
  selectedCountryCode: string;
  onStarted: (s: Started) => void;
  onRefused: (message: string) => void;
}

let _stripe: Promise<Stripe | null> | null = null;
const stripePromise = (): Promise<Stripe | null> => {
  if (_stripe) return _stripe;
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) { _stripe = Promise.resolve(null); return _stripe; }
  _stripe = loadStripe(key);
  return _stripe;
};

export const CheckoutForm: React.FC<Props> = ({ pkg, user, loginNext, selectedCountryCode, onStarted, onRefused }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Customer must tick the policy box before we let them spend money.
  const [agreed, setAgreed] = useState(false);
  const [switching, setSwitching] = useState(false);

  const onStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!agreed) {
      setError('Please accept the Terms of Service and Refund Policy to continue.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await api.checkout({
        packageId: pkg.id,
        email: user.email,
        /* ⚠️ `customerId` is gone. The API stopped taking the buyer's
           word for whose order this is — it derives the owner from the
           verified session — and a signed-in customer still finds this
           purchase because their history matches on address too. */
        selectedCountryCode,
      });
      /**
       * ⚠️ THE KEY IS RETURNED ONCE, AND IT IS THE ONLY WAY BACK INTO THIS ORDER.
       * An order id stopped being enough to open its own receipt, so every link
       * this flow builds has to carry the capability the API minted for this buyer.
       */
      onStarted({ orderId: res.orderId, accessToken: res.accessToken, clientSecret: res.clientSecret });
    } catch (err) {
      const m = said(err); setError(m); onRefused(m);
    } finally {
      setBusy(false);
    }
  };

  // Not signed in → show login gate instead of the form.
  if (!user) {
    return <div className="flex flex-col gap-14"><H3 z={24}>Sign in to buy this eSIM</H3><P>Same account as the Sinai Taxi mobile app. Sign in so we can email you the link to your QR code, save it under <strong className="text-fg">My eSIMs</strong>, and let you top it up later.</P>
      <Btn href={`/login?next=${encodeURIComponent(loginNext)}`} h={54} after="arrow-right" full>Sign in to continue</Btn><Btn href={`/login?mode=signup&next=${encodeURIComponent(loginNext)}`} kind="line" h={54} full>Create an account</Btn></div>;
  }

  return <>
    <form onSubmit={onStart} className="flex flex-col gap-16">
      <div className="flex flex-wrap items-center gap-12 r-18 bg-surface p-12"><Avatar name={user.fullName || user.email} s={40} tone="blue" /><span className="flex min-w-0 flex-1 flex-col gap-2"><span className="t-13 text-muted">Signed in as</span><span className="overflow-hidden t-14 font-semibold text-ellipsis">{user.email}</span></span><Btn kind="ghost" onClick={() => setSwitching(true)}>Switch account</Btn></div>
      <PolicyAgreement agreed={agreed} onChange={(v) => { setAgreed(v); if (v) setError(null); }} />
      <Btn type="submit" h={54} full busy={busy} disabled={busy || !agreed} icon={busy ? 'refresh-cw' : undefined} after={busy ? undefined : 'arrow-right'}>{busy ? 'Preparing…' : `Continue, ${fmtPrice(pkg.retailPrice, pkg.currency)}`}</Btn>
      <Problem error={error} /><Lock />
    </form>
    <Dialog open={switching} onClose={() => setSwitching(false)} title="Switch account?" foot={<><Btn kind="line" onClick={() => setSwitching(false)}>Stay signed in</Btn><form action={switchAccountAction} className="flex ph:flex-col"><input type="hidden" name="next" value={loginNext} /><Btn type="submit">Sign out and switch</Btn></form></>}><P>You are signed in as {user.email}. We’ll sign you out and bring you back to this plan after you sign in again.</P></Dialog>
  </>;
};

/** Where a paid order lands, carrying the key that opens it. */
const receiptHref = (orderId: string, accessToken?: string): string =>
  `/orders/${orderId}${accessToken ? `?t=${encodeURIComponent(accessToken)}` : ''}`;

export const PayPage = ({ started, pkg, country, onBack }: { started: Started; pkg: CustomerPackage; country: string; onBack: () => void }) => {
  const options = useMemo(() => ({ clientSecret: started.clientSecret, appearance: cardLook() }), [started.clientSecret]);
  return <div className="flex flex-col gap-12"><button type="button" onClick={onBack} className="flex min-h-44 items-center gap-6 self-start t-14 font-semibold text-ink hover:underline"><Icon name="arrow-left" size={16} />Change plan</button>
    <div className="grid grid-cols-[1.25fr_1fr] items-start gap-28 ph:grid-cols-1"><div className="flex flex-col gap-18"><h1 tabIndex={-1} ref={(n) => { n?.focus({ preventScroll: true }); }} className="f-44 outline-none ph:!text-[34px]">Pay for your eSIM</h1><Card pad={26}><Elements key={started.clientSecret} stripe={stripePromise()} options={options}><PaymentStep orderId={started.orderId} accessToken={started.accessToken} pkg={pkg} /></Elements></Card></div>
      <aside aria-label="Your plan" className="flex flex-col gap-16"><SimCard country={country} data={pkg.data} days={`${pkg.validity} days`} z={40} /><Sum rows={[[`${pkg.data}, ${pkg.validity} days`, fmtPrice(pkg.retailPrice, pkg.currency)], ...(pkg.operatorName ? [['Network', pkg.operatorName] as [string, string]] : [])]} total={pkg.retailPrice} currency={pkg.currency} /></aside></div></div>;
};

const PaymentStep: React.FC<{ orderId: string; accessToken?: string; pkg: CustomerPackage }> = ({ orderId, accessToken, pkg }) => {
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
      /* ⚠️ THE KEY SURVIVES THE ROUND TRIP THROUGH STRIPE. Without it
         the customer lands on a receipt that cannot read the order
         they have just paid for. Stripe appends its own parameters
         with `&`, so the query string is preserved. */
      confirmParams: { return_url: `${window.location.origin}${receiptHref(orderId, accessToken)}` },
      redirect: 'if_required',
    });
    setSubmitting(false);
    if (result.error) {
      setError(result.error.message ?? 'Payment failed.');
      return;
    }
    router.push(receiptHref(orderId, accessToken));
  };

  return <PayBox onPay={onPay} submitting={submitting} off={!stripe} error={error} label={`Pay ${fmtPrice(pkg.retailPrice, pkg.currency)}`} />;
};
