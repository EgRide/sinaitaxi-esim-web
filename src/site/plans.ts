import 'server-only';
import { api, type CustomerPackage } from '@/lib/api';

/** The plans of one country. `null` = the service says there are none; `undefined` = it did not answer. ⚠️ Never mix the two: a short outage must not take a country out of a search engine. */
export const plansFor = async (code: string): Promise<CustomerPackage[] | null | undefined> => {
  if (!/^[A-Z]{2}$/.test(code)) return null;
  try { const l = (await api.packages(code)).filter((p) => !/-topup(-|$)/i.test(p.id)); /* ⚠️ A top-up only adds data to an eSIM the customer has; the service's list held each as a twin of a real plan. */ return l.length ? l : null; } catch (e) { return /→ (400|404)$/.test((e as Error).message) ? null : undefined; }
};
export const lowest = (l: CustomerPackage[]) => { const p = l.map((x) => x.retailPrice).filter((x) => x > 0); return p.length ? Math.min(...p) : null; };
