// Payments the payment check held. Nothing is bought until an admin approves one here; a rejected one buys nothing and
// is refunded. The eSIM server decides each once and records who decided and why (its /v1/admin/payment-reviews routes).
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { adminApi, type PaymentReview, type PaymentReviewDetails, type ReviewKind } from '@/lib/admin';
import { StatusBadge } from '../StatusBadge';
import { fmtDateTime, fmtMoney, fmtRelative } from '../format';
import { ReviewActions } from './ReviewActions';
import { RefundButton } from './RefundButton';
import { approvedText, reasonLabel } from './labels';

export const metadata = { title: 'Payments to check · Team' };
export const dynamic = 'force-dynamic';

/** What the eSIM server refunds from here: a rejected payment, or an order whose eSIM could not be bought. */
const REFUNDABLE: Record<ReviewKind, string[]> = { order: ['review_rejected', 'fulfillment_failed'], topup: ['review_rejected'] };

const isKind = (v: string | undefined): v is ReviewKind => v === 'order' || v === 'topup';
const isId = (v: string | undefined): v is string => !!v && /^[A-Za-z0-9_-]{1,64}$/.test(v);
const who = (by: string | null): string => (by ?? 'unknown').replace(/^sinaitaxi-admin:/, '');
const amountOf = (r: PaymentReview): string => (r.subject ? fmtMoney(r.subject.amount, r.subject.currency) : 'the payment');

type Search = { state?: string; done?: string; outcome?: string; kind?: string; id?: string };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const state: 'open' | 'decided' = sp.state === 'decided' ? 'decided' : 'open';
  const res = await adminApi.paymentReviews(state);
  if (!res) redirect('/admin/login');

  /* The open ones are few: what Stripe said about each is shown beside it, so nobody decides blind. */
  const details = new Map<string, PaymentReviewDetails>();
  if (state === 'open') {
    const all = await Promise.all(res.reviews.map((r) => adminApi.paymentReviewDetails(r.kind, r.id).catch(() => null)));
    for (const d of all) if (d) details.set(`${d.kind}:${d.id}`, d);
  }

  /* After a decision: what happened, and — for a rejection — the refund, right there. */
  let justRejected: PaymentReview | null = null;
  if (sp.done === 'reject' && isKind(sp.kind) && isId(sp.id)) {
    const decided = await adminApi.paymentReviews('decided').catch(() => null);
    justRejected = decided?.reviews.find((r) => r.kind === sp.kind && r.id === sp.id) ?? null;
  }

  return (
    <div className="px-4 sm:px-8 py-8 max-w-5xl mx-auto w-full">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Payments to check</h1>
        <p className="text-ink-500 text-sm mt-1 max-w-2xl">
          The payment check held these. Nothing is bought until you approve one. Rejecting buys nothing; then refund the customer.
        </p>
      </header>

      {sp.done === 'approve' && sp.outcome ? (
        <div role="status" className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${sp.outcome === 'fulfilled' || sp.outcome === 'in_progress'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
          <strong className="font-semibold">Approved.</strong> {approvedText(sp.outcome)}
        </div>
      ) : null}
      {sp.done === 'reject' ? (
        <div role="status" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 space-y-3">
          <p><strong className="font-semibold">Rejected.</strong> Nothing was bought. Refund the customer now:</p>
          {justRejected && REFUNDABLE[justRejected.kind].includes(justRejected.subject?.status ?? '') ? (
            <RefundButton kind={justRejected.kind} id={justRejected.id} amount={amountOf(justRejected)} />
          ) : (
            <p>Find it under <Link href="/admin/payments?state=decided" className="font-semibold underline">Decided</Link>.</p>
          )}
        </div>
      ) : null}

      <nav className="mb-6 inline-flex rounded-2xl bg-white border border-ink-100 p-1 text-sm font-semibold" aria-label="Payments">
        {([['open', 'Waiting'], ['decided', 'Decided']] as const).map(([key, label]) => (
          <Link key={key} href={key === 'open' ? '/admin/payments' : '/admin/payments?state=decided'}
            aria-current={state === key ? 'page' : undefined}
            className={`px-4 py-1.5 rounded-xl transition ${state === key ? 'bg-ink-900 text-white' : 'text-ink-600 hover:text-ink-900'}`}>
            {label}{key === 'open' && state === 'open' ? ` (${res.reviews.length})` : ''}
          </Link>
        ))}
      </nav>

      {res.reviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-ink-100 shadow-soft px-6 py-16 text-center text-sm text-ink-500">
          {state === 'open' ? 'No payments are waiting for a check.' : 'No payment has been decided yet.'}
        </div>
      ) : (
        <div className="space-y-4">
          {res.reviews.map((r) => (
            <ReviewCard key={`${r.kind}:${r.id}`} r={r} d={details.get(`${r.kind}:${r.id}`) ?? null} />
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewCard({ r, d }: { r: PaymentReview; d: PaymentReviewDetails | null }) {
  const s = r.subject;
  const amount = amountOf(r);
  const countriesDiffer = d?.cardCountry && d.billingCountry && d.cardCountry !== d.billingCountry;
  return (
    <article className="bg-white rounded-3xl border border-ink-100 shadow-soft p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold tracking-tight">{amount}</div>
          <div className="text-sm text-ink-600 mt-0.5">
            {[s?.plan, s?.country, r.kind === 'topup' ? 'Top-up' : null].filter(Boolean).join(' · ') || 'eSIM'}
          </div>
          <div className="text-sm font-medium text-ink-900 mt-1 break-all">{s?.email ?? '—'}</div>
        </div>
        <div className="text-right text-xs text-ink-500 space-y-1">
          <div title={fmtDateTime(r.heldAt)}>Held {fmtRelative(r.heldAt)}</div>
          {s ? <StatusBadge status={s.status} /> : null}
        </div>
      </div>

      {r.reasons.length ? (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Why it was held">
          {r.reasons.map((code) => (
            <li key={code} className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-800">
              {reasonLabel(code)}
            </li>
          ))}
        </ul>
      ) : null}

      {d ? (
        <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-sm">
          <div><dt className="text-xs text-ink-500">Card country</dt><dd className={`font-semibold ${countriesDiffer ? 'text-red-700' : ''}`}>{d.cardCountry ?? '—'}</dd></div>
          <div><dt className="text-xs text-ink-500">Billing country</dt><dd className={`font-semibold ${countriesDiffer ? 'text-red-700' : ''}`}>{d.billingCountry ?? '—'}</dd></div>
          <div><dt className="text-xs text-ink-500">Connected from</dt><dd className="font-semibold">{d.clientCountry ?? '—'}{d.clientIp ? <span className="block font-mono text-xs font-normal text-ink-500 break-all">{d.clientIp}</span> : null}</dd></div>
          <div><dt className="text-xs text-ink-500">Stripe</dt><dd>
            {d.paymentIntentId ? (
              <a href={`https://dashboard.stripe.com/payments/${encodeURIComponent(d.paymentIntentId)}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline">
                Open payment <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : '—'}
          </dd></div>
        </dl>
      ) : null}

      <div className="mt-5 border-t border-ink-100 pt-4">
        {r.review === 'open' ? (
          <ReviewActions kind={r.kind} id={r.id} amount={amount} />
        ) : (
          <div className="space-y-3 text-sm">
            <p className="text-ink-700">
              <strong className={r.review === 'approved' ? 'text-emerald-700' : 'text-red-700'}>
                {r.review === 'approved' ? 'Approved' : 'Rejected'}
              </strong>
              {' by '}{who(r.decidedBy)}{r.decidedAt ? `, ${fmtDateTime(r.decidedAt)}` : ''}
              {r.decisionNote ? <span className="block text-ink-500 mt-0.5">“{r.decisionNote}”</span> : null}
            </p>
            {s && REFUNDABLE[r.kind].includes(s.status) ? <RefundButton kind={r.kind} id={r.id} amount={amount} /> : null}
          </div>
        )}
      </div>
    </article>
  );
}
