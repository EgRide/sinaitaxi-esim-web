'use server';
// A signed-in customer buys more data for their own eSIM. ⚠️ New with the new look: from My eSIMs the link carries no key, and the
// browser cannot read the session (httpOnly), so the service refused every such top-up. One call, with the session added here.
import type { TopupCheckoutResponse } from './api';
import { customerApiBase, customerToken } from './customer-auth';

export const topupCheckoutAction = async (p: { orderId: string; packageId: string; idempotencyKey: string }): Promise<TopupCheckoutResponse | { error: string }> => {
  const token = await customerToken();
  if (!token) return { error: 'Your session ended. Sign in again to top up.' };
  let res: Response;
  try {
    res = await fetch(`${customerApiBase()}/v1/topup-checkout`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ orderId: String(p.orderId), packageId: String(p.packageId), idempotencyKey: String(p.idempotencyKey) }) });
  } catch { return { error: 'We could not reach the eSIM service. No payment was taken. Check your connection and try again.' }; }
  const body = await res.json().catch(() => null);
  if (!res.ok) return { error: (body?.message as string | undefined) || 'That did not work. No payment was taken. Try again in a moment.' };
  return body as TopupCheckoutResponse;
};
