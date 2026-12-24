// A stand-in for the eSIM service, for tests, screenshots and `npm run check:seo`. ⚠️ Never part of the website, and it
// talks to nobody: no supplier, no card company. Run it with `npm run fake`.
import { createServer, type IncomingMessage } from 'node:http';
import { pathToFileURL } from 'node:url';
import qrcode from 'qrcode-generator';

/** Fixed, because the website keeps the service's address from the moment it is built. */
export const FAKE_PORT = 4377;
export const FAKE_BASE = `http://127.0.0.1:${FAKE_PORT}`;
export const EMAIL = 'sara.khalil@example.com';
export const PASSWORD = 'fake-password-1';
export const TOKEN = 'fake-customer-session';
export const ADMIN_TOKEN = 'fake-admin-session';

/* 180 places on purpose: a page that says "200+" did not ask the service. */
const CODES = ('AL AT BA BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LT LU LV MD ME MK MT NL NO PL PT RO RS SE SI SK UA XK '
  + 'AM AZ BD BH BN CN GE HK ID IL IN IQ JO JP KG KH KR KW KZ LA LK MN MO MV MY NP OM PH PK PS QA SA SG TH TJ TL TR TW UZ VN YE '
  + 'AR BB BO BR BS BZ CA CL CO CR DM DO EC GD GT GY HN HT JM KN KY LC MX NI PA PE PR PY SR SV TT US UY VC VE '
  + 'AO BF BJ BW CD CF CG CI CM CV DJ DZ EG ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RW SC SD SL SN SZ TD TG TN TZ UG ZA ZM ZW '
  + 'AU CK FJ FM KI NC NR NZ PF PG PW SB TO TV VU WS').split(' ');
const names = new Intl.DisplayNames(['en'], { type: 'region' });
export const COUNTRIES = CODES.map((code, i) => ({ code, name: names.of(code) ?? code, packageCount: code === 'AT' ? 1 : 10, fromPrice: 4.5 + (i % 5) * 0.5, currency: 'EUR' })).sort((a, b) => a.name.localeCompare(b.name));

const packages = (code: string) => {
  const c = COUNTRIES.find((x) => x.code === code.toUpperCase());
  if (!c) return [];
  const p = (id: string, data: string, validity: number, price: number, more: object = {}) => ({
    id: `${code.toLowerCase()}-${id}`, slug: `${code.toLowerCase()}-${id}`, type: 'local', currency: 'EUR', retailPrice: price, data, validity, voice: null, text: null,
    countries: [{ code: c.code, name: c.name }], title: `${data} - ${validity} Days`, shortInfo: null, planType: 'data', hasFairUsagePolicy: false, fairUsagePolicy: null,
    activationPolicy: 'first-usage', operatorName: 'Example Mobile', isRoaming: false, operatorInfo: ['Data-only eSIM', 'Works with the example network'], otherInfo: null, imageUrl: null, ...more,
  });
  const unl = { isRoaming: true, hasFairUsagePolicy: true, fairUsagePolicy: 'Full speed up to 3 GB a day, then 1 Mbps until the next day.' };
  const std = [
    p('1gb-7', '1 GB', 7, c.fromPrice), p('3gb-30', '3 GB', 30, 7.6),
    p('5gb-30', '5 GB', 30, 9.8, { voice: 20, text: 20, planType: 'data-voice-text' }),
    p('10gb-30', '10 GB', 30, 11.96, { type: 'regional', countries: COUNTRIES.slice(0, 39).map(({ code: k, name }) => ({ code: k, name })).concat({ code: c.code, name: c.name }) }),
    p('20gb-30', '20 GB', 30, 19.8, { type: 'global', countries: COUNTRIES.slice(0, 120).map(({ code: k, name }) => ({ code: k, name })).concat({ code: c.code, name: c.name }), otherInfo: 'An identity check may be needed before the first use.' }),
  ];
  if (code.toUpperCase() === 'AT') return std.slice(0, 1);
  const all = [p('unl-30', 'Unlimited', 30, 69, unl), p('unl-15', 'Unlimited', 15, 42.8, unl), p('unl-10', 'Unlimited', 10, 31.1, unl), p('unl-7', 'Unlimited', 7, 24, unl), p('unl-5', 'Unlimited', 5, 18.4, unl), ...std];
  /* As the real service did until 24 Dec 2026: the top-up of a plan stands beside it, alike but for its id. */
  return [...all, ...all.slice(0, 7).map((x) => ({ ...x, id: `${x.id}-topup${x.validity === 10 ? '-20240904122743' : ''}` }))];
};

const DEVICES = [
  ...['iPhone 14', 'iPhone 14 Pro', 'iPhone 15'].map((name) => ({ os: 'ios', brand: 'Apple', name })),
  ...['Pixel 8', 'Pixel 8 Pro'].map((name) => ({ os: 'android', brand: 'Google', name })),
  ...['Galaxy S23', 'Galaxy S23 Ultra'].map((name) => ({ os: 'android', brand: 'Samsung', name })),
];
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const LPA = 'LPA:1$smdp.example.com$FAKE-ACTIVATION-CODE';
const QR = (() => { const q = qrcode(0, 'M'); q.addData(LPA); q.make(); return q.createDataURL(8, 16); })();

/* An order's own key is its id with "key-" in front. */
interface Order { id: string; status: string; stage?: string; createdAt: string; pack: ReturnType<typeof packages>[number]; country: string; secret: string | null; asked: number; bought?: boolean }
const eg = (n: number) => packages('eg')[n]!;
const made = (): Map<string, Order> => new Map(([
  ['ord_ready', 'fulfilled', 8], ['ord_low', 'fulfilled', 8], ['ord_out', 'fulfilled', 8], ['ord_unl', 'fulfilled', 3], ['ord_noqr', 'fulfilled', 8], ['ord_resume', 'pending', 8], ['ord_confirming', 'pending', 8], ['ord_old', 'pending', 8],
  ['ord_preparing', 'processing', 8], ['ord_checking', 'paid', 8], ['ord_failed', 'fulfillment_failed', 8], ['ord_refunding', 'refund_requested', 8], ['ord_refunded', 'refunded', 8], ['ord_cancelled', 'cancelled', 8], ['ord_new_status', 'something_new', 8],
] as const).map(([id, status, n]) => [id, { id, status, ...(id === 'ord_checking' ? { stage: 'checking' } : {}), createdAt: ago(id === 'ord_old' ? 30 : id === 'ord_resume' ? 20 : 1), pack: eg(n), country: 'EG', secret: id === 'ord_resume' ? 'pi_fake_secret_resume' : null, asked: 0 }]));
let orders = made();
interface Topup { id: string; parent: string; status: string; stage?: string; pack: { id: string; type: string; currency: string; retailPrice: number; data: string; validity: number; isUnlimited: boolean; title: string; shortInfo: string | null }; asked: number; bought?: boolean }
const TOPS = [['top-3', '3 GB', 30, 5.64], ['top-1', '1 GB', 7, 4.5], ['top-5', '5 GB', 30, 8.9], ['top-unl', 'Unlimited', 7, 24]].map(([id, data, validity, retailPrice]) => ({ id: id as string, type: 'topup', currency: 'EUR', retailPrice: retailPrice as number, data: data as string, validity: validity as number, isUnlimited: data === 'Unlimited', title: `${data as string} - ${validity as number} Days`, shortInfo: null }));
const madeTops = (): Map<string, Topup> => new Map(([['top_ready', 'fulfilled'], ['top_pending', 'pending'], ['top_checking', 'paid'], ['top_failed', 'fulfillment_failed'], ['top_refunded', 'refunded'], ['top_refunding', 'refund_requested'], ['top_cancelled', 'cancelled'], ['top_other', 'something_new']] as const)
  .map(([id, status]) => [id, { id, parent: 'ord_ready', status, ...(id === 'top_checking' ? { stage: 'checking' } : {}), pack: TOPS[1]!, asked: 0 }]));
let topups = madeTops();
const steps = (l: string[]) => ({ steps: Object.fromEntries(l.map((x, i) => [String(i + 1), x])) });
const install = (o: Order) => ({
  iccid: '8900000000000012345', language: 'en', qrCode: o.id === 'ord_noqr' ? null : QR, qrCodeUrl: null, lpa: LPA, smdpAddress: 'smdp.example.com', matchingId: 'FAKE-ACTIVATION-CODE',
  appleInstallUrl: 'https://esimsetup.apple.com/esim_qrcode_provisioning?carddata=FAKE',
  instructions: o.id === 'ord_noqr' ? null : { data: { instructions: { language: 'en',
    ios: [{ model: null, version: '17', installation_via_qr_code: steps(['Go to Settings, then Cellular, then Add eSIM.', 'Scan the QR code.', 'Turn on Data Roaming.']), installation_manual: { ...steps(['Go to Settings, then Cellular, then Add eSIM.', 'Tap Enter Details Manually.']), smdp_address_and_activation_code: LPA }, network_setup: { ...steps(['Choose the new line.', 'Turn on Data Roaming.']), apn_type: 'manual', apn_value: 'example.apn', is_roaming: true } }],
    android: [{ model: null, version: null, installation_via_qr_code: steps(['Go to Settings, then Connections, then SIM manager.', 'Tap Add eSIM and scan the QR code.']), installation_manual: { ...steps(['Tap Enter activation code.']), smdp_address_and_activation_code: LPA }, network_setup: { ...steps(['Add a new access point.']), apn_type: 'automatic', apn_value: null, is_roaming: false } }] } } },
});
const usage = (id: string) => { const g = 1024; const v = id === 'ord_low' ? [1.8 * g, 10 * g] : id === 'ord_out' ? [0.6 * g, 10 * g] : [6.5 * g, 10 * g]; return { data: { remaining: id === 'ord_unl' ? 0 : v[0], total: id === 'ord_unl' ? 0 : v[1], expired_at: new Date(Date.now() + 26 * 86400_000).toISOString(), is_unlimited: id === 'ord_unl', status: 'ACTIVE' } }; };

/** What the website sent, newest last. A test reads it to prove that nothing else was asked. */
export const seen: Array<{ method: string; path: string; body: any; auth: string | null }> = [];
/** Switches a test may turn: sales closed, the device list broken, the account list broken, an account made without a session. */
export const world = { paused: false, devicesDown: false, accountDown: false, needsLogin: false, noneBought: false };
export const reset = () => { orders = made(); topups = madeTops(); seen.length = 0; Object.assign(world, { paused: false, devicesDown: false, accountDown: false, needsLogin: false, noneBought: false }); };
/** The payment went through: the next questions find it bought, then ready. */
export const paid = (secret: string) => { for (const o of orders.values()) if (o.secret === secret) { o.secret = null; o.status = 'paid'; o.bought = true; } for (const t of topups.values()) if (`pi_fake_secret_${t.id}` === secret) { t.status = 'paid'; t.bought = true; } };

const USER = { id: '6', firstName: 'Sara', lastName: 'Khalil', fullName: 'Sara Khalil', email: EMAIL, phoneNumber: '+44 7700 900142', countryCode: '77' };
type Out = [status: number, body: unknown];
const answer = (method: string, url: URL, body: any, auth: string | null): Out => {
  const p = url.pathname; const mine = auth === `Bearer ${TOKEN}`; const t = url.searchParams.get('t');
  const no: Out = [404, { statusCode: 404, message: 'Not found' }];
  let m: RegExpExecArray | null;
  if (method === 'GET' && p === '/v1/countries') return [200, { data: [...COUNTRIES, /* areas, as the real list has them: they have no plans of their own */ { ...COUNTRIES[0]!, code: 'GB-SCT', name: 'Scotland' }, { ...COUNTRIES[0]!, code: 'USPR', name: 'Puerto Rico' }] }];
  if (method === 'GET' && (m = /^\/v1\/countries\/([^/]+)\/packages$/.exec(p))) { if (!/^[A-Za-z]{2}$/.test(m[1]!)) return [400, { message: 'Not a country code' }]; return [200, { data: packages(m[1]!) }]; }
  if (method === 'GET' && p === '/v1/compatible-devices') return world.devicesDown ? [502, { message: 'down' }] : [200, { data: DEVICES }];
  if (method === 'POST' && p === '/v1/checkout') {
    if (world.paused) return [503, { message: 'eSIM sales are unavailable for a short while. No payment was taken. Please try again later.' }];
    const pack = packages(String(body.packageId).slice(0, 2)).find((x) => x.id === body.packageId);
    if (!pack || !body.idempotencyKey) return [400, { message: 'This plan is not sold for that country.' }];
    const id = `ord_${String(body.idempotencyKey).slice(-8)}`; const old = orders.get(id);
    if (!old) orders.set(id, { id, status: 'pending', createdAt: ago(0), pack, country: body.selectedCountryCode ?? 'EG', secret: `pi_fake_secret_${id}`, asked: 0 });
    return [200, { orderId: id, clientSecret: `pi_fake_secret_${id}`, accessToken: `key-${id}`, ...(old ? { replayed: true } : {}) }];
  }
  if ((m = /^\/v1\/orders\/([^/]+)(?:\/(install|usage|topups))?$/.exec(p)) && method === 'GET') {
    const o = orders.get(m[1]!); if (!o || !(mine || t === `key-${o.id}`)) return no;
    if (m[2] === 'install') return o.status === 'fulfilled' ? [200, install(o)] : no;
    if (m[2] === 'usage') return o.status === 'fulfilled' ? [200, { iccid: '8900000000000012345', data: usage(o.id) }] : no;
    if (m[2] === 'topups') return o.status === 'fulfilled' ? [200, { iccid: '8900000000000012345', currency: 'EUR', data: o.id === 'ord_out' ? [] : TOPS }] : no;
    if (o.bought && ++o.asked > 2) o.status = 'fulfilled';
    return [200, { id: o.id, status: o.status, stage: o.stage ?? null, email: EMAIL, quantity: 1, currency: 'EUR', retailPrice: o.pack.retailPrice, createdAt: o.createdAt, fulfilledAt: o.status === 'fulfilled' ? ago(0) : null, stripeClientSecret: o.status === 'pending' ? o.secret : null, publishableKey: null, package: o.pack, airalo: null }];
  }
  if (method === 'POST' && p === '/v1/topup-checkout') {
    const o = orders.get(body.orderId); if (!o || !(mine || t === `key-${o.id}`)) return no;
    if (world.paused) return [503, { message: 'eSIM sales are unavailable for a short while. No payment was taken. Please try again later.' }];
    const pack = TOPS.find((x) => x.id === body.packageId); if (!pack || !body.idempotencyKey) return [400, { message: 'This eSIM can’t be topped up. Contact us with your order reference.' }];
    const id = `top_${String(body.idempotencyKey).slice(-8)}`; if (!topups.has(id)) topups.set(id, { id, parent: o.id, status: 'pending', pack, asked: 0 });
    return [200, { topupId: id, clientSecret: `pi_fake_secret_${id}`, accessToken: `key-${id}` }];
  }
  if ((m = /^\/v1\/topups\/([^/]+)$/.exec(p)) && method === 'GET') {
    const x = topups.get(m[1]!); if (!x || !(mine || t === `key-${x.id}`)) return no;
    if (x.bought && ++x.asked > 1) x.status = 'fulfilled';
    return [200, { id: x.id, parentOrderId: x.parent, iccid: '8900000000000012345', email: EMAIL, status: x.status, stage: x.stage ?? null, currency: 'EUR', retailPrice: x.pack.retailPrice, fulfilledAt: x.status === 'fulfilled' ? ago(0) : null, package: x.pack }];
  }
  if (method === 'GET' && p === '/v1/my-esims') {
    if (!mine) return [401, { message: 'Not signed in' }]; if (world.accountDown) return [502, { message: 'down' }]; if (world.noneBought) return [200, { orders: [], topups: [] }];
    return [200, {
      orders: [...orders.values()].map((o, i) => ({ id: o.id, status: o.status, stage: o.stage ?? null, email: EMAIL, quantity: 1, currency: 'EUR', retailPrice: o.pack.retailPrice, selectedCountryCode: i === 1 ? null : o.country, fulfilledAt: null, createdAt: ago(60 + i * 1440), package: { ...o.pack }, iccid: '8900000000000012345' })),
      topups: [['top_ready', 'ord_ready'], ['top_checking', 'ord_ready'], ['top_failed', 'gone']].map(([id, parent], i) => { const x = topups.get(id!)!; return { id, parentOrderId: parent, iccid: '8900000000000012345', status: x.status, stage: x.stage ?? null, currency: 'EUR', retailPrice: x.pack.retailPrice, fulfilledAt: null, createdAt: ago(30 + i), package: x.pack }; }),
    }];
  }
  if (method === 'POST' && p === '/v1/customer/login') return body.email === EMAIL && body.password === PASSWORD ? [200, { token: TOKEN, user: USER }] : [401, { message: 'Unauthorized' }];
  if (method === 'POST' && p === '/v1/customer/register') return body.email === EMAIL ? [409, { message: 'exists' }] : world.needsLogin ? [200, { needsLogin: true, email: body.email }] : [200, { token: TOKEN, user: { ...USER, email: body.email, firstName: body.firstName, lastName: body.lastName, fullName: `${body.firstName} ${body.lastName}` } }];
  if (method === 'POST' && p === '/v1/customer/forget-password') return [200, { ok: true }];
  if (method === 'POST' && p === '/v1/customer/reset-password') return body.code === 'used' ? [400, { message: 'This reset link has expired or already been used. Request a new one.' }] : [200, { ok: true }];
  if (method === 'GET' && p === '/v1/customer/google/url') return [200, { url: `${FAKE_BASE}/fake-google` }];
  if (p === '/fake-google') return [200, 'The fake Google page'];
  if (method === 'POST' && p === '/v1/admin/login') return body.password === PASSWORD ? [200, { token: ADMIN_TOKEN }] : [401, { message: 'no' }];
  if (p.startsWith('/v1/admin/')) {
    if (auth !== `Bearer ${ADMIN_TOKEN}`) return [401, { message: 'no' }];
    const row = (id: string, status: string) => ({ id, email: EMAIL, customerId: '6', status, currency: 'EUR', retailPrice: 11.96, wholesalePriceUsd: 8, commission: 3.2, quantity: 1, airaloOrderId: null, createdAt: '2026-12-01T10:00:00.000Z', fulfilledAt: null, package: { data: '10 GB', validity: 30, country: 'Egypt' } });
    if (p === '/v1/admin/stats') return [200, { range: url.searchParams.get('range') ?? '30d', currency: 'EUR', orders: 42, revenue: 500, wholesaleUsd: 300, commission: 120, avgOrderValue: 11.9, pending: 2, failed: 1 }];
    if (p === '/v1/admin/orders') return [200, { currency: 'EUR', data: [row('ord_a', 'fulfilled'), row('ord_b', 'pending'), row('ord_c', 'fulfillment_failed')] }];
    if (p === '/v1/admin/balance') return [200, { accounts: [{ name: 'Main', amount: 900, currency: 'USD' }], total: 900, primaryCurrency: 'USD', fetchedAt: '2026-12-01T10:00:00.000Z' }];
    if (p === '/v1/admin/settings') return [200, { commissionPct: 25, minCommissionEur: 1, usdToEur: 0.92, displayCurrency: 'EUR', ...(method === 'PATCH' ? body : {}) }];
    if (p === '/v1/admin/payment-reviews') return [200, { state: url.searchParams.get('state'), reviews: [{ kind: 'order', id: 'ord_checking', review: 'open', reasons: ['card_country'], heldAt: '2026-12-01T10:00:00.000Z', decidedBy: null, decidedAt: null, decisionNote: null, subject: { status: 'paid', email: EMAIL, amount: 11.96, currency: 'EUR', country: 'EG', plan: '10 GB, 30 days', createdAt: '2026-12-01T10:00:00.000Z', parentOrderId: null } }] }];
    if (/\/details$/.test(p)) return [200, { kind: 'order', id: 'ord_checking', decision: 'review', reasons: ['card_country'], cardCountry: 'GB', billingCountry: 'GB', clientIp: '192.0.2.1', clientCountry: 'EG', paymentIntentId: 'pi_fake' }];
    if (method === 'POST') return [200, { ok: true, outcome: 'approved', review: 'approved' }];
  }
  return no;
};

export const start = (port = FAKE_PORT): Promise<{ port: number; close: () => Promise<void> }> => new Promise((ok, fail) => {
  const srv = createServer((req: IncomingMessage, res) => {
    let text = '';
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (req.method === 'OPTIONS') { res.writeHead(204, cors).end(); return; }
    req.on('data', (c) => { text += c; }).on('end', () => {
      const url = new URL(req.url ?? '/', FAKE_BASE); let body: any = {}; try { body = JSON.parse(text || '{}'); } catch { body = text; }
      const auth = req.headers.authorization ?? null; seen.push({ method: req.method!, path: url.pathname + url.search, body, auth });
      const [status, out] = answer(req.method!, url, body, auth);
      res.writeHead(status, { ...cors, 'content-type': 'application/json' }).end(JSON.stringify(out));
    });
  });
  srv.once('error', fail).listen(port, '127.0.0.1', () => ok({ port, close: () => new Promise((r) => { srv.closeAllConnections(); srv.close(() => r()); }) }));
});
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void start().then(() => console.log(`fake eSIM service on ${FAKE_BASE}`));
