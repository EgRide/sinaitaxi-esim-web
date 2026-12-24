import 'server-only';
import { cache } from 'react';
import { api, type Country } from '@/lib/api';

/** Every place on sale now; an empty list when the service does not answer (`down`). Kept for 30 seconds by lib/api.ts. */
export const liveCountries = cache(async (): Promise<{ list: Country[]; down: boolean }> => { try { return { list: (await api.countries()).filter((c) => /^[A-Za-z]{2}$/.test(c.code)) /* ⚠️ The service also lists areas (GB-SCT, PT-MA …) but sells by two-letter country: they have no page. */, down: false }; } catch { return { list: [], down: true }; } });
export const count = async () => (await liveCountries()).list.length;
