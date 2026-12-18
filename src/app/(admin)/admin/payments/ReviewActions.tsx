'use client';

// Approve or reject one held payment. Two steps on purpose: choosing shows what will happen, and only the second button
// sends it. Approving buys the eSIM from Airalo at once and cannot be undone.
import { useActionState, useState } from 'react';
import { ShieldCheck, ShieldX } from 'lucide-react';
import { decidePaymentAction, type PaymentActionState } from '@/lib/admin-payment-actions';
import type { ReviewKind } from '@/lib/admin';

const initial: PaymentActionState = {};

export function ReviewActions({ kind, id, amount }: { kind: ReviewKind; id: string; amount: string }) {
  const [state, action, pending] = useActionState(decidePaymentAction, initial);
  const [choice, setChoice] = useState<'approve' | 'reject' | null>(null);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="decision" value={choice ?? ''} />
      <label className="block">
        <span className="text-xs font-semibold text-ink-600">Your reason (saved with your name)</span>
        <textarea
          name="reason"
          required
          minLength={3}
          maxLength={500}
          rows={2}
          placeholder="e.g. Customer confirmed by WhatsApp; name matches the card"
          className="mt-1 w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </label>

      {choice === null ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setChoice('approve')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40">
            <ShieldCheck className="h-4 w-4" /> Approve
          </button>
          <button type="button" onClick={() => setChoice('reject')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30">
            <ShieldX className="h-4 w-4" /> Reject
          </button>
        </div>
      ) : (
        <div className={`rounded-2xl border p-3 text-sm ${choice === 'approve' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'}`}>
          <p>
            {choice === 'approve'
              ? `Approving buys this eSIM from Airalo now and sends it to the customer. It can't be undone.`
              : `Rejecting buys nothing. Next, refund the customer's ${amount}.`}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="submit" disabled={pending}
              className={`rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${choice === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}>
              {pending ? 'Sending…' : choice === 'approve' ? 'Approve and buy the eSIM' : 'Reject the payment'}
            </button>
            <button type="button" disabled={pending} onClick={() => setChoice(null)}
              className="rounded-xl border border-ink-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-50">
              Back
            </button>
          </div>
        </div>
      )}

      {state.error ? <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p> : null}
    </form>
  );
}
