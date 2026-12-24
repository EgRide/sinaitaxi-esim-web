import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { claimIn } from '../scripts/claims';
import { isOpen } from '../src/site/live-address';
import config from '../next.config';

const root = join(__dirname, '..');
const SKIP = new Set(['node_modules', '.next', '.next-check', 'fonts', '.git', '.vercel']);
const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => { if (SKIP.has(n)) return []; const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const all = walk(root).filter((p) => !/\.(png|woff2|ttf|ico|tsbuildinfo)$/.test(p) && !/(^|\/)\.env(\.(?!local\.example)[^/]*)?$/.test(p) && statSync(p).isFile());
const src = all.filter((p) => p.startsWith(join(root, 'src')));
const having = (files: string[], re: RegExp) => files.filter((p) => re.test(readFileSync(p, 'utf8'))).map((p) => relative(root, p));

test('no other company’s name, address or setting is anywhere in this folder', () => {
  const word = new RegExp(['tr' + 'vol', 'taxi' + 'qo'].join('|'), 'i');
  assert.deepEqual(all.filter((p) => word.test(relative(root, p)) || word.test(readFileSync(p, 'utf8'))).map((p) => relative(root, p)), []);
});
test('no fake service or fixture is used by the website', () => { assert.deepEqual(having(src, /scripts\/fake|fake-(customer|admin|password)/), []); });
test('no fixed number of destinations, no placeholder from the drawings, no old WhatsApp number', () => {
  assert.deepEqual(having(src, /\b2\d\d\+|over 2\d\d |10,000\+/), []); assert.deepEqual(having(src, /\[(NETWORK NAME|SOURCE NEEDED|n|X|APPROVED POLICY TEXT|ERROR CODE|ICCID)\]/), []); assert.deepEqual(having(src, /1908 ?380111/), []);
});
test('no invented rating or review in the structured data', () => { assert.deepEqual(having(src, /aggregateRating|reviewCount|ratingValue/), []); });
test('the logo is a picture, never the name typed as one word', () => { assert.deepEqual(having(src.filter((p) => /\.tsx$/.test(p)), />\s*Sinai\s*<span[^>]*>\s*Taxi|>SinaiTaxi</), []); });
test('the example settings hold names only', () => { for (const line of readFileSync(join(root, '.env.local.example'), 'utf8').split('\n')) if (/(KEY|SECRET|TOKEN|PASSWORD)/.test(line.split('=')[0] ?? '') && !line.startsWith('#')) assert.match(line, /=\s*$/, line); });
test('no claim that nobody can prove is in the website’s words', () => {
  /* Notes for programmers and the staff pages are not words of the site. */
  const words = (p: string) => readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|\s)\/\/.*$/gm, ' ');
  const site = [...src.filter((p) => !/src\/lib\/|\(admin/.test(p)), ...all.filter((p) => p.startsWith(join(root, 'public')) && /\.(txt|md|html|json|webmanifest)$/.test(p))];
  assert.deepEqual(site.flatMap((p) => { const c = claimIn(words(p)); return c ? [`${relative(root, p)}: ${c}`] : []; }), []);
  for (const x of ['Buy an eSIM for any country in 60 seconds.', '60s', 'Sixty seconds, one QR code', 'Install in about a minute', '80% less', '60% less', '99.9%', 'Network uptime', '"aggregateRating"', 'Rated 4.8/5', 'Trusted by 10,000+', '200+ destinations', 'iOS detects it in 1 to 2 seconds']) assert.ok(claimIn(x), `the check must see: ${x}`);
  for (const x of ['181 destinations', 'One QR code, four steps', 'Support 24/7', '100 min', '30+ days', '€4.50']) assert.equal(claimIn(x), null, x);
});
test('only the production of the live address is open to search engines', async () => {
  assert.equal(isOpen({ VERCEL_ENV: 'production' }), true); assert.equal(isOpen({}), true); assert.equal(isOpen({ VERCEL_ENV: 'production', SITE_URL: 'https://esim.sinaitaxi.com/' }), true);
  for (const e of [{ VERCEL_ENV: 'preview' }, { VERCEL_ENV: 'development' }, { VERCEL_ENV: 'staging' }, { VERCEL_ENV: 'preview', SITE_URL: 'https://esim.sinaitaxi.com' }, { VERCEL_ENV: 'production', SITE_URL: 'https://copy.example.com' }, { VERCEL_ENV: 'production', SITE_INDEXING: 'off' }]) assert.equal(isOpen(e), false, JSON.stringify(e));
  /* Every answer of a preview says so too, not only its pages. */
  const every = async () => (await config.headers!()).some((h) => h.source === '/:path*' && h.headers.some((x) => x.key === 'x-robots-tag' && x.value.startsWith('noindex')));
  const was = process.env.VERCEL_ENV; try { process.env.VERCEL_ENV = 'preview'; assert.equal(await every(), true); process.env.VERCEL_ENV = 'production'; assert.equal(await every(), false); } finally { if (was === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = was; }
});
test('payment, order and sign-in code is the same as on the live site', () => {
  /* 8da32a1 is the live version this look was last merged with. New files stand beside these, they do not change them. */
  const changed = execFileSync('git', ['diff', '--name-only', '8da32a1', '--', 'src/lib', 'src/data', 'src/app/api/session', 'src/middleware.ts'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.deepEqual(changed.filter((f) => !/(customer-switch|topup-actions)\.ts$/.test(f)), []);
});
