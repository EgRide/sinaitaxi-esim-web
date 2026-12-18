// What an eSIM order or top-up means to the customer right now, from the server's `status` and `stage`.
//
// ⚠️ The eSIM server reports more than pending / fulfilled / failed: `paid` and `processing` while it buys the eSIM,
// `paid` with `stage: 'checking'` while the payment check holds the payment for a person, then `refund_requested`,
// `refunded` or `cancelled`. Pages that treated every status other than `pending` as "ready" stopped checking and
// showed a ready eSIM with no QR code the moment a payment went through (18 Dec 2026).

export type OrderStatus =
  | 'pending' | 'paid' | 'processing' | 'fulfilled' | 'fulfillment_failed'
  | 'refund_requested' | 'refunded' | 'cancelled'
  // A status a newer server adds still type-checks, and reads as `other` below.
  | (string & {});

export type OrderPhase =
  | 'awaiting_payment' | 'preparing' | 'checking' | 'ready' | 'failed'
  | 'refunding' | 'refunded' | 'cancelled' | 'other';

export const orderPhase = (s: { status: OrderStatus; stage?: string | null }): OrderPhase => {
  if (s.stage === 'checking') return 'checking';
  switch (s.status) {
    case 'pending': return 'awaiting_payment';
    case 'paid':
    case 'processing': return 'preparing';
    case 'fulfilled': return 'ready';
    case 'fulfillment_failed': return 'failed';
    case 'refund_requested': return 'refunding';
    case 'refunded': return 'refunded';
    case 'cancelled': return 'cancelled';
    default: return 'other';
  }
};

/** How often to ask the server again, or null when the answer will not change by itself soon. A payment being
 *  checked waits for a person, so it is asked about less often. */
export const pollEveryMs = (p: OrderPhase): number | null =>
  p === 'awaiting_payment' || p === 'preparing' ? 3000 : p === 'checking' ? 15000 : null;
