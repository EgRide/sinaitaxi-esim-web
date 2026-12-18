import { CheckCircle2, Clock, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';

// Every status the eSIM server gives an order or top-up. ⚠️ An unknown one still renders, in its own words: a status
// added on the server must never break the Orders page.
const AMBER = 'bg-amber-50 text-amber-700 border-amber-200';
const RED = 'bg-red-50 text-red-700 border-red-200';
const GREY = 'bg-ink-50 text-ink-600 border-ink-200';

const MAP: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  fulfilled: { label: 'Fulfilled', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  pending: { label: 'Pending', cls: AMBER, icon: <Clock className="h-3.5 w-3.5" /> },
  paid: { label: 'Paid', cls: AMBER, icon: <Clock className="h-3.5 w-3.5" /> },
  processing: { label: 'Buying eSIM', cls: AMBER, icon: <Clock className="h-3.5 w-3.5" /> },
  under_review: { label: 'Payment check', cls: 'bg-orange-50 text-orange-700 border-orange-200', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
  review_rejected: { label: 'Rejected, refund due', cls: RED, icon: <ShieldAlert className="h-3.5 w-3.5" /> },
  fulfillment_failed: { label: 'Failed', cls: RED, icon: <XCircle className="h-3.5 w-3.5" /> },
  refund_requested: { label: 'Refund requested', cls: AMBER, icon: <RotateCcw className="h-3.5 w-3.5" /> },
  refunded: { label: 'Refunded', cls: GREY, icon: <RotateCcw className="h-3.5 w-3.5" /> },
  cancelled: { label: 'Cancelled', cls: GREY, icon: <XCircle className="h-3.5 w-3.5" /> },
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const m = MAP[status] ?? { label: status.replace(/_/g, ' '), cls: GREY, icon: null };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${m.cls}`}>
      {m.icon}{m.label}
    </span>
  );
};
