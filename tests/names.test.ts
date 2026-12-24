import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';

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
test('payment, order and sign-in code is the same as before the new look', () => {
  /* 42fc06d is the last version before it. New files stand beside these, they do not change them. */
  const changed = execFileSync('git', ['diff', '--name-only', '42fc06d', '--', 'src/lib', 'src/data', 'src/app/api/session', 'src/middleware.ts'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  /* admin-actions.ts: only the path of the cookie that “Sign out” deletes. */
  assert.deepEqual(changed.filter((f) => !/(customer-switch|topup-actions|admin-actions)\.ts$/.test(f)), []);
  const lines = execFileSync('git', ['diff', '-U0', '42fc06d', '--', 'src/lib/admin-actions.ts'], { cwd: root, encoding: 'utf8' }).split('\n').filter((l) => /^[-+](?![-+])/.test(l) && !/\/\*/.test(l)); assert.deepEqual(lines, ['-  cookieStore.delete(ADMIN_COOKIE);', "+  cookieStore.delete({ name: ADMIN_COOKIE, path: '/admin' });"]);
});
