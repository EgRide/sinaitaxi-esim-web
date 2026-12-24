// Pictures of pages from a running copy, in a separate Chrome that may only talk to this computer: `tsx scripts/shots.ts <outdir> [name filter] [folder of an older version]`.
import { mkdirSync } from 'node:fs';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright-core';
import { ADMIN_TOKEN, EMAIL, FAKE_BASE, TOKEN, paid, start } from './fake/esim';
import { mustBeFake, run } from './kit';

const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const openChrome = () => chromium.launch({ executablePath: CHROME, headless: true });
/** Stands in for the card company's own script: a box where the card form would be, and an answer to "pay". */
export const CARD_STUB = `window.Stripe=function(){var ready=[];return{_registerWrapper(){},registerAppInfo(){},elements(o){window.__cardOptions=o;return{create(){return{mount(n){n.innerHTML='<div data-card style="height:180px;border:1px dashed #7c879f;border-radius:18px;padding:16px">Card form (stand-in)</div>';setTimeout(function(){ready.forEach(function(f){f()})},30)},on(e,f){if(e==='ready')ready.push(f)},off(){},once(){},update(){},destroy(){},unmount(){}}},getElement(){return null},submit(){return Promise.resolve({})},update(){},on(){},off(){}}},confirmPayment(a){window.__paid=a;if(window.__decline)return Promise.resolve({error:{type:'card_error',message:'Your card was declined.'}});return fetch('${FAKE_BASE}/__paid?s='+encodeURIComponent(window.__cardOptions.clientSecret)).then(function(){return{paymentIntent:{status:'succeeded'}}})},confirmCardPayment(){},createToken(){},createPaymentMethod(){}}};`;
/** ⚠️ Every request that does not go to this computer is stopped and written down. */
export const context = async (b: Browser, site: string, o: { width: number; dark?: boolean; as?: 'customer' | 'admin'; js?: boolean; still?: boolean; stripe?: boolean }) => {
  const outside: string[] = [];
  const c = await b.newContext({ viewport: { width: o.width, height: o.width < 700 ? 844 : 900 }, colorScheme: o.dark ? 'dark' : 'light', javaScriptEnabled: o.js !== false, reducedMotion: o.still === false ? 'no-preference' : 'reduce', isMobile: o.width < 700, hasTouch: o.width < 700 });
  await c.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/__paid') { paid(u.searchParams.get('s') ?? ''); return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: '{}' }); }
    if (u.hostname === '127.0.0.1' || u.protocol === 'data:' || u.protocol === 'blob:') return r.continue();
    outside.push(u.href);
    if (o.stripe !== false && u.hostname === 'js.stripe.com' && r.request().resourceType() === 'script') return r.fulfill({ status: 200, contentType: 'text/javascript', body: CARD_STUB });
    return r.abort();
  });
  if (o.as) await c.addCookies([{ name: o.as === 'admin' ? 'admin_token' : 'customer_token', value: o.as === 'admin' ? ADMIN_TOKEN : TOKEN, url: site }, ...(o.as === 'customer' ? [{ name: 'customer_user', value: encodeURIComponent(JSON.stringify({ id: '6', firstName: 'Sara', lastName: 'Khalil', fullName: 'Sara Khalil', email: EMAIL, phoneNumber: '+44 7700 900142', countryCode: '77' })), url: site }] : [])]);
  return { c, outside };
};
const PAGES: Array<[name: string, path: string, as?: 'customer' | 'admin', act?: (p: Page) => Promise<unknown>]> = [
  ['home', '/'], ['country', '/destinations/eg'], ['how', '/how-it-works'], ['why', '/why-us'], ['install', '/install-esim'], ['privacy', '/privacy'], ['refund', '/refund-policy'], ['terms', '/terms'],
  ['login', '/login'], ['signup', '/login?mode=signup'], ['forgot', '/forgot-password'], ['reset', '/reset-password?code=abc'], ['reset-nocode', '/reset-password'], ['notfound', '/nothing-here'],
  ['order-ready', '/orders/ord_ready?t=key-ord_ready'], ['order-resume', '/orders/ord_resume?t=key-ord_resume'], ...['confirming', 'old', 'preparing', 'checking', 'failed', 'refunding', 'refunded', 'cancelled', 'new_status', 'noqr', 'low', 'out', 'unl'].map((s) => [`order-${s}`, `/orders/ord_${s}?t=key-ord_${s}`] as [string, string]),
  ['topup', '/orders/ord_ready/topup?t=key-ord_ready'], ['topup-none', '/orders/ord_out/topup?t=key-ord_out'], ['topup-early', '/orders/ord_preparing/topup?t=key-ord_preparing'], ...['ready', 'pending', 'checking', 'failed', 'refunded', 'refunding', 'cancelled', 'other'].map((s) => [`topped-${s}`, `/topups/top_${s}?t=key-top_${s}`] as [string, string]),
  ['account', '/account', 'customer'], ['esims', '/account/esims', 'customer'], ['settings', '/account/settings', 'customer'], ['home-in', '/', 'customer'], ['country-in', '/destinations/eg', 'customer'],
  ['admin-login', '/admin/login'], ['admin', '/admin', 'admin'], ['admin-orders', '/admin/orders', 'admin'], ['admin-payments', '/admin/payments', 'admin'], ['admin-settings', '/admin/settings', 'admin'],
];
const shoot = async (c: BrowserContext, url: string, file: string, act?: (p: Page) => Promise<unknown>) => {
  const p = await c.newPage(); const said: string[] = []; p.on('pageerror', (e) => said.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|404|Failed to load resource/.test(m.text())) said.push(m.text().slice(0, 300)); });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(900); await act?.(p);
  await p.evaluate('window.scrollTo(0,document.body.scrollHeight)'); await p.waitForTimeout(150); await p.evaluate('window.scrollTo(0,0)'); await p.waitForTimeout(100);
  await p.screenshot({ path: file, fullPage: true });
  const wide = await p.evaluate('document.documentElement.scrollWidth-window.innerWidth'); if (Number(wide) > 0) said.push(`${wide}px too wide`);
  if (said.length) console.log(file.split('/').pop(), said); await p.close();
};
const main = async () => {
  const [out = '', only = '', old] = process.argv.slice(2); mkdirSync(out, { recursive: true }); const re = new RegExp(only || '.');
  if (!old) mustBeFake(); const fake = await start(); const s = await run(old ? { NEXT_DIST_DIR: '.next' } : { NEXT_PUBLIC_HOURLY_URL: 'https://hourly.example.com', NEXT_PUBLIC_ACTIVITIES_URL: 'https://activities.example.com', SITE_URL: 'http://127.0.0.1' }, old); const b = await openChrome();
  try {
    for (const [w, dark] of [[1440, false], [390, false], [1440, true], [390, true]] as const) for (const [name, path, as, act] of PAGES) {
      const id = `${name}-${w}${dark ? '-dark' : ''}`; if (!re.test(id)) continue;
      const { c } = await context(b, s.site, { width: w, dark, as }); await shoot(c, s.site + path, `${out}/${id}.png`, act); await c.close();
    }
  } finally { await b.close(); s.stop(); await fake.close(); if (s.log()) console.log(s.log().slice(0, 2000)); }
};
if (/shots\.ts$/.test(process.argv[1] ?? '')) void main().catch((e) => { console.error(e); process.exit(1); });
