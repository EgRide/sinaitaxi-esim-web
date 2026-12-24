// Checks the BUILT website (`npm run check:build` first) against the fake eSIM service: everything the plan asks for being found by search engines and AI readers,
// and that no address says something else than before the new look unless it is written down here as meant.
// Starts its own servers and stops them. Sends nothing outside: IndexNow is answered by a small server here.
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { files as filesOf, readAll } from './before';
import { claimIn } from './claims';
import { start } from './fake/esim';
import { DIST, linkOf, metaOf, attr, mustBeFake, nodes, root, run, un, wordsOf, type Said } from './kit';
import { LIVE } from '../src/site/live-address';

const bad: string[] = []; let good = 0;
const ok = (is: unknown, words: string) => { if (is) good++; else { bad.push(words); console.error(`✗ ${words}`); } };
/** Kept answers of an earlier run must not hide that the service is down. */
const forget = () => { const f = join(root, DIST, 'cache/fetch-cache'); if (existsSync(f)) rmSync(f, { recursive: true, force: true }); };
const BOTS = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'CCBot', '*'];
const PRIVATE = /^\/(orders|topups|account|admin|reset-password)(\/|\?|$)/;

/** Old and new, address by address. Every difference that is allowed is a rule here; all others fail. */
const compare = (old: Record<string, Said>, now: Record<string, Said>, count: number) => {
  const changed: string[] = [];
  for (const [key, o] of Object.entries(old)) {
    const n = now[key]!; const path = key.replace(/^(customer|admin) /, ''); const say = (is: boolean, what: string, a: unknown, b: unknown) => { if (JSON.stringify(a) !== JSON.stringify(b)) changed.push(`${key}: ${what}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`); ok(is, `${key}: ${what} changed by accident: ${JSON.stringify(a)} → ${JSON.stringify(b)}`); };
    /* Meant: the home page's sharing picture dropped the connection before. */
    say(n.status === o.status || (path === '/opengraph-image' && o.status === 0 && n.status === 200), 'answer', o.status, n.status); say(n.to === o.to, 'redirect', o.to, n.to);
    if (JSON.stringify(o.h1) !== JSON.stringify(n.h1)) changed.push(`${key}: H1 (new design): ${JSON.stringify(o.h1)} → ${JSON.stringify(n.h1)}`);
    const more = n.ld.filter((t) => !o.ld.includes(t)); const less = o.ld.filter((t) => !n.ld.includes(t)); if (more.length || less.length) changed.push(`${key}: structured data: added ${more.join(', ') || 'nothing'}, removed ${less.join(', ') || 'nothing'}`);
    if (o.status === 200 && o.title !== n.title && PRIVATE.test(path)) changed.push(`${key}: title (private page): ${JSON.stringify(o.title)} → ${JSON.stringify(n.title)}`);
    if (!o.title || o.status !== 200) continue;
    const open = (s: Said) => !/noindex/.test(`${s.robots} ${s.header}`);
    /* Meant: private pages and the one-time password page were open to search engines before. */
    say(open(n) === open(o) || (PRIVATE.test(path) && !open(n)), 'may be indexed', open(o), open(n));
    if (PRIVATE.test(path)) continue;
    /* Meant: “· Sinai Taxi eSIM” stood twice in the titles of the legal pages. “In 60 seconds” is gone (scripts/claims.ts). */
    say(n.title === o.title.replace(/( · Sinai Taxi eSIM)\1$/, '$1').replace(' in 60 seconds', ''), 'title', o.title, n.title);
    /* Meant: “200+” became the real number, “for any country in 60 seconds” became “for your trip online”. */
    say(n.description === o.description?.replace('200+', String(count)).replace('for any country in 60 seconds', 'for your trip online'), 'description', o.description, n.description);
    /* Meant: pages that named the home page as their original now name themselves. */
    const own = `${LIVE}${path.split('?')[0]!.replace(/\/$/, '')}`; say(n.canonical === o.canonical || (o.canonical === LIVE && n.canonical === own), 'canonical', o.canonical, n.canonical);
    say(!o.ogImage || n.ogImage, 'sharing picture', o.ogImage, n.ogImage); ok(o.ld.every((t) => n.ld.includes(t)), `${key}: structured data lost: ${o.ld.filter((t) => !n.ld.includes(t))}`);
    ok(n.h1.length === 1 || o.status !== 200 || path.startsWith('/api'), `${key}: one H1 (${n.h1.length})`);
  }
  return changed;
};

const main = async () => {
  mustBeFake(); forget();
  const pings: any[] = []; const near = createServer((q, r) => { let t = ''; q.on('data', (c) => { t += c; }).on('end', () => { pings.push(JSON.parse(t)); r.end(); }); }); await new Promise<void>((r) => near.listen(0, '127.0.0.1', () => r()));
  const fake = await start(); let fakeOn = true; const running: Array<{ stop: () => void }> = [];
  const real = await run({ VERCEL_ENV: 'production', INDEXNOW_KEY: 'check-key-1234', REVALIDATE_SECRET: 'check-secret', INDEXNOW_ENDPOINT: `http://127.0.0.1:${(near.address() as { port: number }).port}/` }); running.push(real);
  const copy = await run({ SITE_INDEXING: 'off' }); running.push(copy); const other = await run({ SITE_URL: 'https://copy.example.com' }); running.push(other); const preview = await run({ VERCEL_ENV: 'preview' }); running.push(preview);
  const unproven = (where: string, text: string) => { const c = claimIn(text); ok(!c, `${where}: a claim nobody can prove: “${c}”`); };
  const here = (u: string) => u.replace(LIVE, real.site); const get = (p: string, init?: RequestInit) => fetch(p.startsWith('http') ? here(p) : real.site + p, { redirect: 'manual', ...init });
  try {
    // Before and after
    const before = JSON.parse(readFileSync(join(root, 'tests/before.json'), 'utf8')) as { pages: Record<string, Said>; files: Record<string, string> };
    const locs = (t: string) => [...t.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]!);
    const nowFiles = await filesOf(real.site); const map = nowFiles['/sitemap.xml']!; const urls = locs(map); const count = urls.filter((u) => u.includes('/destinations/')).length;
    const changed = compare(before.pages, await readAll(real.site), count);
    const lost = locs(before.files['/sitemap.xml']!).filter((u) => !urls.includes(u)); ok(!lost.length, `sitemap.xml lost ${lost}`);
    const readers = (t: string) => [...t.matchAll(/User-Agent: (.*)/g)].map((m) => m[1]!); const was = readers(before.files['/robots.txt']!); const is = readers(nowFiles['/robots.txt']!); ok(was.every((r) => is.includes(r)), 'robots.txt: no reader lost'); changed.push(`/robots.txt: named readers ${was.length - 1} → ${is.length - 1}; /api/public/ and /api/mcp are open`, '/sitemap.xml: the same addresses; when the service is down: an error (500), before a short list', '/destinations/xx: when the service is down: an error (500), before “not found” (404)');
    if (process.argv.includes('--list')) console.log(changed.join('\n'));

    // robots.txt
    const robots = nowFiles['/robots.txt']!;
    for (const b of BOTS) { const part = robots.split(/\n\s*\n/).find((x) => x.split('\n').includes(`User-Agent: ${b}`)) ?? ''; ok(part.includes('Allow: /\n') && ['/admin', '/account', '/orders/', '/topups/', '/api/'].every((c) => part.includes(`Disallow: ${c}`)) && part.includes('Allow: /api/public/') && part.includes('Allow: /api/mcp'), `robots.txt: ${b} may read the site, private parts are closed`); }
    ok(robots.includes(`Sitemap: ${LIVE}/sitemap.xml`), 'robots.txt names the site map');

    // The site map, and every page in it
    ok(urls.length > 100 && new Set(urls).size === urls.length, `sitemap.xml has every page once (${urls.length})`); ok(!urls.some((u) => PRIVATE.test(u.replace(LIVE, ''))), 'sitemap.xml: no private page');
    const dates = [...map.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => Date.parse(m[1]!)); ok(dates.length > 0 && dates.every((d) => d <= Date.now() + 86400_000), 'sitemap.xml: dates are real, none in the future');
    const titles = new Map<string, string>(); const about = new Map<string, string>(); const links = new Set<string>(); const pictures = new Set<string>(); const targets: Array<[string, string]> = []; const ids = new Map<string, string>();
    for (const loc of urls) {
      const p = loc.replace(LIVE, '') || '/'; const began = performance.now(); const res = await get(loc); const h = await res.text(); const ms = performance.now() - began; ids.set(p, h);
      ok(res.status === 200, `${p}: opens (${res.status})`); ok(!/noindex/.test(`${metaOf(h, 'robots')} ${res.headers.get('x-robots-tag')}`), `${p}: may be indexed`);
      ok((h.match(/<h1[\s>]/g) ?? []).length === 1, `${p}: one H1`); ok(/<html[^>]* lang="en"/.test(h), `${p}: language`);
      const title = un(/<title>(.*?)<\/title>/.exec(h)?.[1] ?? ''); const d = metaOf(h, 'description') ?? '';
      ok(title.length >= 15 && title.length <= 100, `${p}: title length (${title.length}: ${title})`); ok(!titles.has(title), `${p}: its own title (also ${titles.get(title)})`); titles.set(title, p);
      ok(d.length >= 60 && d.length <= 220, `${p}: description length (${d.length})`); ok(!about.has(d), `${p}: its own description (also ${about.get(d)})`); about.set(d, p);
      ok(linkOf(h, 'canonical')?.replace(/\/$/, '') === loc.replace(/\/$/, ''), `${p}: canonical is itself (${linkOf(h, 'canonical')})`);
      unproven(p, [title, d, ...['og:title', 'og:description', 'twitter:title', 'twitter:description', 'keywords'].map((x) => metaOf(h, x) ?? ''), wordsOf(h), JSON.stringify(nodes(h))].join('\n'));
      const og = metaOf(h, 'og:image'); ok(og && metaOf(h, 'og:title') && metaOf(h, 'twitter:card') === 'summary_large_image', `${p}: sharing picture and title`); if (og) pictures.add(og);
      const text = wordsOf(h); ok(text.split(' ').length > 120, `${p}: its words are in the page the server sends`); ok(!/\b200\+|undefined|NaN|\[object/.test(text), `${p}: no fixed “200+”, no broken words`);
      ok(gzipSync(h).length < 60_000, `${p}: small page (${Math.round(gzipSync(h).length / 1024)} kB)`); ok(ms < 1500, `${p}: answers fast (${Math.round(ms)} ms)`);
      for (const m of h.matchAll(/<img\s[^>]*>/g)) ok(attr(m[0], 'alt') !== null, `${p}: picture has alt words`);
      let ld: any[] = []; try { ld = nodes(h); } catch { ok(false, `${p}: structured data is JSON`); } const of = (t: string) => ld.filter((x) => x['@type'] === t);
      ok(of('Organization').length === 1 && of('WebSite').length === 1, `${p}: Organization and WebSite`); if (p !== '/') ok(of('BreadcrumbList').length === 1, `${p}: BreadcrumbList`);
      for (const f of of('FAQPage')) for (const q of f.mainEntity) ok(text.includes(q.name) && text.includes(q.acceptedAnswer.text), `${p}: the question “${q.name}” and its answer are on the page`);
      for (const b of of('BreadcrumbList')) for (const i of b.itemListElement) ok(typeof i.item === 'string' && (await get(i.item)).status === 200, `${p}: crumb ${i.name} opens`);
      if (p.startsWith('/destinations/')) { const x = of('Product')[0]; ok(x, `${p}: Product`); if (x) { ok(text.includes(x.offers.lowPrice), `${p}: lowest price ${x.offers.lowPrice} is on the page`); ok(new RegExp(`\\b${x.offers.offerCount} plans?\\b`).test(text), `${p}: ${x.offers.offerCount} plans are on the page`); pictures.add(x.image); } }
      ok(!/aggregateRating|"Review"/.test(JSON.stringify(ld)), `${p}: no reviews or ratings, we have none`);
      const md = linkOf(h, 'alternate', 'text/markdown'); ok(md, `${p}: names its Markdown copy`);
      if (md) { const r = await get(md); const t = await r.text(); ok(r.status === 200 && /text\/markdown/.test(r.headers.get('content-type') ?? '') && t.startsWith('# ') && t.length > 200, `${p}: Markdown copy opens (${r.status})`); ok(!/undefined|\[object|NaN|\b200\+/.test(t), `${p}: Markdown copy is clean`); unproven(`${p}: Markdown copy`, t); }
      for (const m of h.matchAll(/<a\s[^>]*>/g)) { const href = attr(m[0], 'href'); if (!href) continue; const own = href.replace(LIVE, ''); if (own.startsWith('#')) targets.push([p, own.slice(1)]); else if (own.startsWith('/')) { const [q, a] = own.split('#'); links.add(q || '/'); if (a) targets.push([q || '/', a]); } }
    }
    for (const l of links) { const r = await get(l); ok(r.status < 400, `link ${l} opens (${r.status})`); }
    for (const x of new Set(targets.map((t) => t.join('#')))) { const [p, id] = x.split('#') as [string, string]; if (id && ids.has(p)) ok(ids.get(p)!.includes(`id="${id}"`), `${p}#${id} leads somewhere`); }
    ok(pictures.size >= count, 'every country has its own sharing picture'); let n = 0;
    for (const f of pictures) { if (f.includes('/destinations/') && n++ > 11) continue; const r = await get(f); ok(r.status === 200 && r.headers.get('content-type') === 'image/png' && (await r.arrayBuffer()).byteLength > 5000, `sharing picture ${f} (${r.status})`); }

    // Private pages, wrong addresses
    for (const p of ['/admin/login', '/admin', '/account', '/orders/ord_ready?t=key-ord_ready', '/orders/ord_ready/topup?t=key-ord_ready', '/topups/top_ready?t=key-top_ready', '/reset-password?code=abc']) { const r = await get(p); ok(/noindex/.test(r.headers.get('x-robots-tag') ?? '') && /no-store/.test(r.headers.get('cache-control') ?? ''), `${p}: noindex and never kept (${r.headers.get('cache-control')})`); if (/orders|topups|reset/.test(p)) ok(r.headers.get('referrer-policy') === 'no-referrer', `${p}: its key is not told to other sites`); }
    for (const p of ['/destinations/zz', '/destinations/nowhere', '/nothing-here', '/nothing-here.md', '/destinations/zz.md', '/orders/none', '/topups/none']) { const r = await get(p); ok(r.status === 404, `${p}: 404 (${r.status})`); }

    // AI readers
    for (const f of ['/llms.txt', '/llms-full.txt']) { const r = await get(f); const t = await r.text(); ok(r.status === 200 && /text\/plain/.test(r.headers.get('content-type') ?? '') && t.startsWith('# Sinai Taxi'), `${f} opens`); for (const w of [`${count} destinations`, '+44 1748 220006', 'sales@sinaitaxi.com', 'Egypt', '/api/mcp']) ok(t.includes(w), `${f} says ${w}`); ok(!/undefined|\[object|NaN|\b200\+/.test(t), `${f} is clean`); unproven(f, t); if (f === '/llms.txt') for (const m of t.matchAll(/\((https:\/\/esim\.sinaitaxi\.com[^)]*)\)/g)) { const x = await get(m[1]!); ok(x.status === 200, `${f}: ${m[1]} opens (${x.status})`); } }

    // Public data and MCP
    const list = await get('/api/public/esim/destinations'); const lj = await list.json() as any; ok(list.headers.get('access-control-allow-origin') === '*' && lj.data.count === count, 'public destinations: all of them, any site may read');
    const plans = await get('/api/public/esim/plans?country=eg'); const pj = await plans.json() as any; ok(plans.status === 200 && pj.data.plans.length > 0 && pj.data.plans[0].price > 0, 'public plans'); ok(!/wholesale|commission|margin|airalo|netPrice/i.test(JSON.stringify([pj, lj])), 'public data shows nothing from inside');
    ok((await get('/api/public/esim/plans?country=egypt')).status === 400 && (await get('/api/public/esim/plans?country=zz')).status === 404, 'public plans: a wrong country is refused'); ok((await get('/api/public/info')).status === 200, 'public info');
    const rpc = async (method: string, params?: object, id: number | undefined = 1) => { const r = await get('/api/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', ...(id ? { id } : {}), method, params }) }); return { status: r.status, body: r.status === 202 ? null : (await r.json()) as any }; };
    ok((await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check', version: '1' } })).body.result.protocolVersion === '2025-06-18', 'MCP: initialize'); ok((await rpc('notifications/initialized', undefined, 0)).status === 202, 'MCP: a notice has no answer');
    const tools = (await rpc('tools/list')).body.result.tools; ok(tools.length === 3 && tools.every((t: any) => t.annotations.readOnlyHint === true), 'MCP: three tools, all read only');
    unproven('MCP: how it works', JSON.stringify((await rpc('tools/call', { name: 'how_it_works', arguments: {} })).body)); unproven('MCP: tools', JSON.stringify(tools)); unproven('public info', await (await get('/api/public/info')).text());
    const mp = (await rpc('tools/call', { name: 'get_plans', arguments: { country: 'EG' } })).body.result; ok(!mp.isError && mp.structuredContent.plans.length > 0, 'MCP: live plans'); ok((await rpc('tools/call', { name: 'get_plans', arguments: { country: 'x' } })).body.result.isError === true, 'MCP: a wrong question is refused'); ok((await rpc('tools/call', { name: 'buy' })).body.error.code === -32602, 'MCP: nothing can buy');

    // IndexNow
    ok((await (await get('/indexnow-key.txt')).text()).trim() === 'check-key-1234', 'IndexNow key file'); ok((await get('/api/revalidate', { method: 'POST', body: '{}' })).status === 401, 'revalidate: shut without the secret'); ok((await fetch(`${copy.site}/api/revalidate`, { method: 'POST', headers: { authorization: 'Bearer ' }, body: '{}' })).status === 401, 'revalidate: shut when no secret is set');
    const said = await (await get('/api/revalidate', { method: 'POST', headers: { authorization: 'Bearer check-secret', 'content-type': 'application/json' }, body: JSON.stringify({ paths: ['/destinations/eg'] }) })).json() as any; ok(said.data?.told === 1 && pings[0]?.urlList?.[0] === `${LIVE}/destinations/eg` && pings[0].key === 'check-key-1234', 'IndexNow is told about a changed page');

    // A test copy, by its switch or by its address
    for (const [name, c] of [['switched off', copy], ['another address', other], ['Vercel preview', preview]] as const) { ok(/User-Agent: \*\nDisallow: \/\s*$/.test((await (await fetch(`${c.site}/robots.txt`)).text()).trim()), `test copy (${name}): robots.txt is closed`); ok(!(await (await fetch(`${c.site}/sitemap.xml`)).text()).includes('<url>'), `test copy (${name}): empty site map`); for (const p of ['/', '/destinations/eg', '/how-it-works', '/terms', '/login']) ok(/noindex/.test(metaOf(await (await fetch(c.site + p)).text(), 'robots') ?? ''), `test copy (${name}): ${p} is noindex`); }

    // The eSIM service is down: nothing may read as "we sell nowhere", no page may look deleted
    await fake.close(); fakeOn = false; for (const r of running.splice(0)) r.stop(); forget(); const down = await run(); running.push(down); const ask = (p: string) => fetch(down.site + p, { redirect: 'manual' });
    const home = await (await ask('/')).text(); ok(/could not load destinations/i.test(wordsOf(home)) && !/\b0 destinations|200\+/.test(wordsOf(home)), 'service down: the home page says the list did not load, with no number');
    for (const p of ['/destinations/eg', '/sitemap.xml', '/destinations/eg.md']) { const s = (await ask(p)).status; ok(s >= 500, `service down: ${p} is an error, not “not found” (${s})`); } ok((await ask('/api/public/esim/destinations')).status === 503, 'service down: public data says so'); for (const p of ['/how-it-works', '/why-us', '/install-esim', '/terms', '/login']) ok((await ask(p)).status === 200, `service down: ${p} still opens`);
    console.log(`${good} checks passed on ${urls.length} pages and ${links.size} links. ${changed.length} differences from the old site, all meant (--list shows them).`);
  } finally { for (const r of running) r.stop(); near.close(); if (fakeOn) await fake.close(); forget(); }
  if (bad.length) { console.error(`${bad.length} failed.`); process.exit(1); }
  process.exit(0);
};
void main().catch((e) => { console.error(e); process.exit(1); });
