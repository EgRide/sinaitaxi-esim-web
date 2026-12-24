import 'server-only';
import { liveCountries } from './live';
import { countryPath } from './pages';
import { settings } from './settings';

let known: Set<string> | null = null;
/** Tells IndexNow about these pages. Sends nothing unless this is the live site with both its key and the address to send to. */
const tellSearch = async (paths: string[]): Promise<number> => {
  const { indexNow, indexNowKey: key, site } = settings;
  if (!settings.indexing || !key || !indexNow || !paths.length) return 0;
  const r = await fetch(indexNow, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/indexnow-key.txt`, urlList: paths.map((p) => `${site}${p}`) }), signal: AbortSignal.timeout(8000) }).catch(() => null);
  return r?.ok ? paths.length : 0;
};
/** Something on sale changed: the pages named, and the countries that appeared or went away since the last time, are told to search engines. Prices themselves are never older than 30 seconds (lib/api.ts). */
export const shopChanged = async (named: string[] = []) => {
  const { list, down } = await liveCountries(); const before = known; const now = new Set(list.map((c) => countryPath(c.code)));
  if (!down) known = now;
  const moved = !down && before ? [...now].filter((p) => !before.has(p)).concat([...before].filter((p) => !now.has(p))) : [];
  return { told: await tellSearch([...new Set([...named, ...moved, ...(moved.length ? ['/'] : [])])]) };
};
