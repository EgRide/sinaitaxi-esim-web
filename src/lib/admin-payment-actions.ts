'use server';

// The payment check's decisions, made from /admin/payments. Each one goes to the eSIM server, which records who decided
// (the signed-in admin) and why, and claims the payment once — a second click or a second admin is told what it is now.
//   approve → the eSIM is bought from Airalo (the payment is read back from Stripe first);
//   reject  → nothing is bought; the money goes back with the refund, a separate step.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminPost, type ReviewKind } from '@/lib/admin';

export type PaymentActionState = { error?: string; done?: string };

const kindOf = (v: FormDataEntryValue | null): ReviewKind | null => (v === 'order' || v === 'topup' ? v : null);
const idOf = (v: FormDataEntryValue | null): string | null => {
  const id = typeof v === 'string' ? v.trim() : '';
  return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : null;
};

export const decidePaymentAction = async (_prev: PaymentActionState, form: FormData): Promise<PaymentActionState> => {
  const kind = kindOf(form.get('kind'));
  const id = idOf(form.get('id'));
  const decision = form.get('decision');
  const reason = String(form.get('reason') ?? '').trim();
  if (!kind || !id || (decision !== 'approve' && decision !== 'reject')) return { error: 'This payment could not be read. Reload the page.' };
  if (reason.length < 3) return { error: 'Write a short reason first. It is saved with your name.' };
  if (reason.length > 500) return { error: 'Keep the reason under 500 characters.' };

  const res = await adminPost<{ outcome?: string; review?: string }>(
    `/v1/admin/payment-reviews/${kind}/${encodeURIComponent(id)}/${decision}`,
    { reason },
  );
  if (!res.ok) {
    if (res.status === 401) redirect('/admin/login');
    return { error: res.error };
  }
  revalidatePath('/admin/payments');
  revalidatePath('/admin');
  const outcome = decision === 'approve' ? (res.data.outcome ?? 'in_progress') : 'rejected';
  redirect(`/admin/payments?done=${decision}&outcome=${encodeURIComponent(outcome)}&kind=${kind}&id=${encodeURIComponent(id)}`);
};

export const refundPaymentAction = async (_prev: PaymentActionState, form: FormData): Promise<PaymentActionState> => {
  const kind = kindOf(form.get('kind'));
  const id = idOf(form.get('id'));
  if (!kind || !id) return { error: 'This payment could not be read. Reload the page.' };
  const path = kind === 'order' ? `/v1/admin/orders/${encodeURIComponent(id)}/refund` : `/v1/admin/topups/${encodeURIComponent(id)}/refund`;
  const res = await adminPost<{ status?: string; replayed?: boolean }>(path);
  if (!res.ok) {
    if (res.status === 401) redirect('/admin/login');
    return { error: res.error };
  }
  revalidatePath('/admin/payments');
  revalidatePath('/admin/orders');
  return { done: res.data.replayed ? 'This payment was already refunded.' : 'Refunded. The money goes back to the customer’s card.' };
};
