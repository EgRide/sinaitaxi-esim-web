// Inline checkout within an expanded package card. Two stages:
//   1. EMAIL  — collect email, hit /v1/checkout, receive Stripe
//               PaymentIntent client secret.
//   2. PAYING — render Stripe Elements PaymentElement, confirm,
//               then redirect to /orders/{id} for the fulfilment
//               poller.
'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, Lock, LogIn } from 'lucide-react';
import { api, clearCartToken, type CustomerPackage } from '@/lib/api';
import { cn } from '@/lib/cn';
import { fmtPrice } from '@/lib/price';

export interface CheckoutUser {
  id: string;
  email: string;
  fullName?: string | null;
}

interface Props {
  pkg: CustomerPackage;
  /** Signed-in customer. `null` triggers the "Sign in to buy" gate. */
  user: CheckoutUser | null;
  /** Path to come back to after login (`/destinations/[code]`). */
  loginNext: string;
  /** ISO 3166 alpha-2 of the country page the customer is browsing.
   *  Forwarded to /v1/checkout so the order remembers the chosen
   *  destination — drives the flag rendered on My eSIMs even for
   *  regional and global packages that span many countries. */
  selectedCountryCode: string;
}

let _stripe: Promise<Stripe | null> | null = null;
const stripePromise = (): Promise<Stripe | null> => {
  if (_stripe) return _stripe;
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) { _stripe = Promise.resolve(null); return _stripe; }
  _stripe = loadStripe(key);
  return _stripe;
};

export const CheckoutForm: React.FC<Props> = ({ pkg, user, loginNext, selectedCountryCode }) => {
  const [orderId, setOrderId] = useState<string | null>(null);
  /**
   * ⚠️ RETURNED ONCE, AND IT IS THE ONLY WAY BACK INTO THIS ORDER.
   * An order id stopped being enough to open its own receipt, so
   * every link this flow builds has to carry the capability the API
   * minted for this buyer.
   */
  const [accessToken, setAccessToken] = useState<string | undefined>(undefined);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Customer must tick the policy box before we let them spend
  // money. We pass `agreed` into the Stripe step so the same
  // gate applies on the Pay button too — agreement is a single
  // checkout-wide checkbox the customer ticks once.
  const [agreed, setAgreed] = useState(false);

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
      setOrderId(res.orderId);
      setAccessToken(res.accessToken);
      /* Every line is reserved; the next purchase is a new one. */
      clearCartToken();
      setClientSecret(res.clientSecret);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const elementsOptions = useMemo(
    () => clientSecret
      ? { clientSecret, appearance: { theme: 'stripe' as const, variables: { colorPrimary: '#1E5EFF', borderRadius: '12px' } } }
      : undefined,
    [clientSecret],
  );

  if (clientSecret && orderId) {
    return (
      <Elements stripe={stripePromise()} options={elementsOptions}>
        <PaymentStep orderId={orderId} pkg={pkg} />
      </Elements>
    );
  }

  // Not signed in → show login gate instead of the email form.
  if (!user) {
    return (
      <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid place-items-center w-10 h-10 rounded-2xl bg-white border border-brand-200 flex-shrink-0">
            <LogIn className="h-4 w-4 text-brand-600" />
          </span>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-ink-900">Sign in to buy this eSIM</h3>
            <p className="text-sm text-ink-600 mt-1">
              Same account as the Sinai Taxi mobile app. Sign in so we can
              email you the QR code, save it under <strong>My eSIMs</strong>,
              and let you top it up later.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/login?next=${encodeURIComponent(loginNext)}`}
                className="btn-primary !py-2.5 !px-4 !text-sm">
                <LogIn className="h-4 w-4" />
                Sign in to continue
              </Link>
              <Link
                href={`/login?mode=signup&next=${encodeURIComponent(loginNext)}`}
                className="btn-secondary !py-2.5 !px-4 !text-sm">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onStart} className="space-y-3">
      <div className="rounded-2xl border border-ink-100 bg-ink-50/40 px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wide text-ink-500">
            Signed in as
          </div>
          <div className="font-semibold text-ink-900 truncate">
            {user.fullName || user.email}
          </div>
        </div>
        <Link
          href={`/login?next=${encodeURIComponent(loginNext)}`}
          className="text-xs font-semibold text-ink-500 hover:text-ink-900 whitespace-nowrap">
          Switch account
        </Link>
      </div>

      <PolicyAgreement agreed={agreed} onChange={setAgreed} />

      <button
        type="submit"
        disabled={busy || !agreed}
        className={cn('btn-primary !w-full !py-3.5 disabled:bg-ink-300 disabled:cursor-not-allowed')}>
        {busy ? 'Preparing…' : (
          <>
            Continue · {fmtPrice(pkg.retailPrice, pkg.currency)}
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      {error ? (
        <p className="text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      ) : null}

      <p className="inline-flex items-center gap-1.5 text-xs text-ink-500">
        <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
        Stripe-secured · We never store card details
      </p>
    </form>
  );
};

// Single source of truth for the policy checkbox copy. Used in
// both checkout flows (destinations + top-ups) — keep the wording
// here so the legal text stays consistent across the funnel.
export const PolicyAgreement: React.FC<{ agreed: boolean; onChange: (v: boolean) => void }> = ({ agreed, onChange }) => (
  <label className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-white px-4 py-3 cursor-pointer hover:border-ink-200 transition">
    <input
      type="checkbox"
      checked={agreed}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500 focus:ring-2 cursor-pointer flex-shrink-0"
    />
    <span className="text-xs leading-relaxed text-ink-700">
      I have read and agree to the{' '}
      <Link
        href="/terms"
        target="_blank"
        className="font-semibold text-brand-600 hover:text-brand-700 underline-offset-2 hover:underline">
        Terms of Service
      </Link>
      {' '}and{' '}
      <Link
        href="/refund-policy"
        target="_blank"
        className="font-semibold text-brand-600 hover:text-brand-700 underline-offset-2 hover:underline">
        Refund Policy
      </Link>
      . I understand that <strong>installed eSIMs and unused data are non-refundable</strong>,
      and that refunds apply only to provisioning failures or unresolved technical faults.
    </span>
  </label>
);

/** Where a paid order lands, carrying the key that opens it. */
const receiptHref = (orderId: string, accessToken?: string): string =>
  `/orders/${orderId}${accessToken ? `?t=${encodeURIComponent(accessToken)}` : ''}`;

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

  return (
    <form onSubmit={onPay} className="flex flex-col gap-4">
      <PaymentElement />
      {error ? (
        <p className="text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      ) : null}
      <button
        type="submit"
        disabled={!stripe || submitting}
        className={cn('btn-primary disabled:bg-ink-300')}>
        {submitting ? 'Processing…' : (
          <>
            <Lock className="h-4 w-4" />
            Pay {fmtPrice(pkg.retailPrice, pkg.currency)}
          </>
        )}
      </button>
    </form>
  );
};
