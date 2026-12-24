// Made once, from the version before the new look (commit 42fc06d), built for the fake service: `tsx scripts/before.ts <folder of that version>`.
// Its answer, tests/before.json, is what `npm run check:seo` compares every address with. Do not run it again on a newer version.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADMIN_TOKEN, EMAIL, TOKEN } from './fake/esim';
import { ROUTES, read, root, run, type Said } from './kit';
import { start } from './fake/esim';

export const COOKIE = {
  customer: `customer_token=${TOKEN}; customer_user=${encodeURIComponent(JSON.stringify({ id: '6', firstName: 'Sara', lastName: 'Khalil', fullName: 'Sara Khalil', email: EMAIL, phoneNumber: '+44 7700 900142', countryCode: '77' }))}`,
  admin: `admin_token=${ADMIN_TOKEN}`,
};
export const readAll = async (site: string) => { const out: Record<string, Said> = {}; for (const r of ROUTES) out[`${r.as ? `${r.as} ` : ''}${r.path}`] = await read(site, r.path, r.as && COOKIE[r.as]); return out; };
export const files = async (site: string) => Object.fromEntries(await Promise.all(['/robots.txt', '/sitemap.xml', '/llms.txt'].map(async (f) => [f, await (await fetch(site + f)).text()] as const)));
const main = async (dir: string) => {
  const fake = await start(); const old = await run({ NEXT_DIST_DIR: '.next' }, dir);
  try { writeFileSync(join(root, 'tests/before.json'), `${JSON.stringify({ pages: await readAll(old.site), files: await files(old.site) }, null, 1)}\n`); } finally { console.error(old.log().slice(0, 1500)); old.stop(); await fake.close(); }
};
if (/before\.ts$/.test(process.argv[1] ?? '') && process.argv[2]) void main(process.argv[2]);
