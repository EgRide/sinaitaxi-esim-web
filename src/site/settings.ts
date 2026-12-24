import 'server-only';

import { LIVE } from './live-address';
export { LIVE };
/** ⚠️ With no settings at all this is the live site: open to search engines, as it always was. Only a copy has to say that it is one. */
export const settings = {
  get site() { return (process.env.SITE_URL?.trim() || LIVE).replace(/\/+$/, ''); },
  get indexing() { return process.env.SITE_INDEXING?.trim() !== 'off' && process.env.VERCEL_ENV !== 'preview' && process.env.VERCEL_ENV !== 'development' && this.site === LIVE; },
  /** Search engines are told about changes only when both are set: nothing leaves a test copy. */
  get indexNow() { return process.env.INDEXNOW_ENDPOINT?.trim() || null; },
  get indexNowKey() { const k = process.env.INDEXNOW_KEY?.trim() ?? ''; return /^[A-Za-z0-9-]{8,128}$/.test(k) ? k : null; },
  get revalidateSecret() { return process.env.REVALIDATE_SECRET?.trim() || null; },
};
