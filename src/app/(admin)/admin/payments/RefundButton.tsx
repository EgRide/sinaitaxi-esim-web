'use client';

// Refund one payment to the customer's card, after its payment check was rejected (or its eSIM could not be bought).
// The eSIM server refunds once however often it is asked, and refuses while Airalo may have issued the eSIM.
import { useActionState, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { refundPaymentAction, type PaymentActionState } from '@/lib/admin-payment-actions';
import type { ReviewKind } from '@/lib/admin';

const initial: PaymentActionState = {};

export function RefundButton({ kind, id, amount }: { kind: ReviewKind; id: string; amount: string }) {
  const [state, action, pending] = useActionState(refundPaymentAction, initial);
  const [sure, setSure] = useState(false);

  if (state.done) return <p role="status" className="text-sm font-medium text-emerald-700">{state.done}</p>;

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      {!sure ? (
        <button type="button" onClick={() => setSure(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-4 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30">
          <RotateCcw className="h-4 w-4" /> Refund {amount}
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-700">Refund {amount} to the customer&apos;s card? It can&apos;t be undone.</span>
          <button type="submit" disabled={pending}
            className="rounded-xl bg-ink-900 px-4 py-2 font-semibold text-white hover:bg-ink-800 disabled:opacity-60">
            {pending ? 'Refunding…' : 'Yes, refund'}
          </button>
          <button type="button" disabled={pending} onClick={() => setSure(false)}
            className="rounded-xl border border-ink-200 bg-white px-4 py-2 font-semibold text-ink-700 hover:bg-ink-50">
            Back
          </button>
        </div>
      )}
      {state.error ? <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p> : null}
    </form>
  );
}
