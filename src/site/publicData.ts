import 'server-only';
import { liveCountries } from './live';
import { countryPath } from './pages';
import { plansFor } from './plans';
import { settings } from './settings';
import { countryName } from './words';

// What anyone, a program included, may read: destinations and plans. Built field by field, so nothing new inside the service can leak.
export const openJson = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'access-control-allow-origin': '*', 'cache-control': status === 200 ? 'public, max-age=60, s-maxage=300' : 'no-store', 'x-robots-tag': 'noindex' } });
export const openError = (code: string, message: string, status: number) => openJson({ error: { code, message } }, status);
/* A simple brake for one running copy; it protects the eSIM service, not a secret. */
let from = 0; let asked = 0;
export const busy = () => { const now = Date.now(); if (now - from > 60_000) { from = now; asked = 0; } return ++asked > 300; };
export const publicDestinations = async () => { const { list, down } = await liveCountries(); return down ? null : { service: 'Travel eSIM', count: list.length, read_at: new Date().toISOString(), destinations: list.map((c) => ({ code: c.code, name: c.name, plans: c.packageCount, from: c.fromPrice, currency: c.currency, page: `${settings.site}${countryPath(c.code)}` })) }; };
export type PlansAnswer = { ok: true; data: object } | { ok: false; status: number; message: string };
export const publicPlans = async (asked_: string): Promise<PlansAnswer> => {
  const code = asked_.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return { ok: false, status: 400, message: 'country: a two-letter country code, for example EG.' };
  const l = await plansFor(code);
  if (!l) return l === null ? { ok: false, status: 404, message: 'We sell no plan for this country.' } : { ok: false, status: 503, message: 'The plans did not load. Try again in a moment.' };
  return { ok: true, data: { country: { code, name: countryName(code) }, read_at: new Date().toISOString(), plans: l.map((p) => ({ data: p.data, days: p.validity, price: p.retailPrice, currency: p.currency, network: p.operatorName ?? null, voice_minutes: p.voice ?? null, texts: p.text ?? null, works_in: p.countries.length, fair_use: p.hasFairUsagePolicy ? p.fairUsagePolicy ?? null : null })), note: 'One payment in euros. Prices can change until you pay. An account is needed to buy.', buy_at: `${settings.site}${countryPath(code)}` } };
};
