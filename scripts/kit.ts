// Shared by the checks: the build made for the fake service, a running copy of it, and what a page says about itself.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { FAKE_BASE } from './fake/esim';

export const root = join(import.meta.dirname, '..');
/** The checks build into their own folder, so a build for the real site or a running dev server is never touched. */
export const DIST = '.next-check';
/** Only these reach a child: nothing from this machine's own settings or a .env file's values can get in. */
const clean = (more: Record<string, string>) => ({ PATH: process.env.PATH, HOME: process.env.HOME, NEXT_TELEMETRY_DISABLED: '1', NEXT_DIST_DIR: DIST, NEXT_PUBLIC_API_BASE_URL: FAKE_BASE, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'pk_test_fake', ...more }) as unknown as NodeJS.ProcessEnv;
const stamp = join(root, DIST, 'made-for');
/** Not `spawnSync`: the fake service lives in this same process and must be able to answer while the build runs. */
export const build = async (more: Record<string, string> = {}) => {
  noSettings();
  const p = spawn(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'build'], { cwd: root, env: clean({ NODE_ENV: 'production', ...more }), stdio: 'inherit' });
  const status = await new Promise<number>((r) => p.on('exit', (c) => r(c ?? 1))); if (status) process.exit(status); writeFileSync(stamp, FAKE_BASE);
};
/** ⚠️ The service's address is fixed when the site is built. A build made for another address is refused here: a check must never reach the real one. */
const noSettings = () => { for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) if (existsSync(join(root, f))) { console.error(`${f} is in this folder. The checks do not run next to real settings.`); process.exit(1); } };
export const mustBeFake = () => { noSettings(); if (!existsSync(stamp) || readFileSync(stamp, 'utf8') !== FAKE_BASE) { console.error('Run `npm run check:build` first: the checks use a build made for the fake service.'); process.exit(1); } };
export const free = () => new Promise<number>((r) => { const s = createServer().listen(0, '127.0.0.1', () => { const p = (s.address() as { port: number }).port; s.close(() => r(p)); }); });
export const run = async (more: Record<string, string> = {}, dir = root) => {
  const port = await free(); const site = `http://127.0.0.1:${port}`;
  const p = spawn(process.execPath, [join(dir, 'node_modules/next/dist/bin/next'), 'start', '-p', String(port), '-H', '127.0.0.1'], { cwd: dir, env: clean({ NODE_ENV: 'production', ...more }), stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stderr!.on('data', (d) => { log += d; });
  for (let i = 0; i < 100; i++) { try { await fetch(`${site}/robots.txt`); return { site, stop: () => p.kill(), log: () => log }; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  p.kill(); throw new Error(`The site did not start.\n${log}`);
};

export const un = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
export const attr = (tag: string, n: string) => { const m = new RegExp(`\\s${n}="([^"]*)"`, 'i').exec(tag); return m ? un(m[1]!) : null; };
export const metaOf = (h: string, n: string) => { const t = [...h.matchAll(/<meta\s[^>]*>/g)].map((x) => x[0]).find((x) => attr(x, 'name') === n || attr(x, 'property') === n); return t ? attr(t, 'content') : null; };
export const linkOf = (h: string, rel: string, type?: string) => { const t = [...h.matchAll(/<link\s[^>]*>/g)].map((x) => x[0]).find((x) => attr(x, 'rel') === rel && (!type || attr(x, 'type') === type)); return t ? attr(t, 'href') : null; };
export const wordsOf = (h: string) => un(h.replace(/<(script|style|template|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
export const nodes = (h: string): any[] => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => { const d = JSON.parse(m[1]!); return d['@graph'] ?? [d].flat(); });

export interface Said { /** 0: the connection was dropped without an answer. */ status: number; to: string | null; title: string; description: string | null; canonical: string | null; robots: string | null; header: string | null; ogImage: boolean; h1: string[]; ld: string[] }
export const read = async (site: string, path: string, cookie?: string): Promise<Said> => {
  /* One connection per question: a kept one may be closed by the server just as the next question is sent. */
  const r = await fetch(site + path, { redirect: 'manual', headers: { connection: 'close', ...(cookie ? { cookie } : {}) } }).catch(() => null); if (!r) return { status: 0, to: null, title: '', description: null, canonical: null, robots: null, header: null, ogImage: false, h1: [], ld: [] }; const h = await r.text();
  return { status: r.status, to: r.headers.get('location')?.replace(site, '') ?? null, title: un(/<title>(.*?)<\/title>/.exec(h)?.[1] ?? ''), description: metaOf(h, 'description'), canonical: linkOf(h, 'canonical'), robots: metaOf(h, 'robots'), header: r.headers.get('x-robots-tag'), ogImage: Boolean(metaOf(h, 'og:image')), h1: [...h.matchAll(/<h1[\s>][\s\S]*?<\/h1>/g)].map((m) => wordsOf(m[0]).trim()), ld: nodes(h).map((x) => String(x['@type'])) };
};
/** Every address of the site before the new look, with what a visitor needs to open it. */
export const ROUTES: Array<{ path: string; as?: 'customer' | 'admin' }> = [
  ...['/', '/?q=japan', '/destinations/eg', '/destinations/EG', '/destinations/jp', '/destinations/at', '/destinations/zz', '/destinations/nowhere', '/how-it-works', '/why-us', '/install-esim', '/privacy', '/terms', '/refund-policy', '/login', '/login?mode=signup&next=%2Fdestinations%2Feg', '/login?email=a%40b.co', '/forgot-password', '/reset-password', '/reset-password?code=abc', '/account', '/account/esims', '/account/settings', '/orders/ord_ready', '/orders/ord_ready?t=key-ord_ready', '/orders/ord_ready/topup?t=key-ord_ready', '/topups/top_ready?t=key-top_ready', '/admin', '/admin/login', '/admin/orders', '/admin/payments', '/admin/settings', '/api/session/v1/orders/ord_ready', '/api/session/v1/checkout', '/robots.txt', '/sitemap.xml', '/llms.txt', '/opengraph-image', '/nothing-here'].map((path) => ({ path })),
  ...['/login', '/account', '/account/esims', '/account/settings', '/orders/ord_ready', '/orders/ord_ready/topup', '/topups/top_ready', '/api/session/v1/orders/ord_ready'].map((path) => ({ path, as: 'customer' as const })),
  ...['/admin', '/admin/orders', '/admin/payments', '/admin/settings', '/admin/login'].map((path) => ({ path, as: 'admin' as const })),
];
