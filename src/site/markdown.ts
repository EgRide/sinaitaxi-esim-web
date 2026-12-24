import 'server-only';
import { Fragment, isValidElement, type ReactNode } from 'react';
import type { CustomerPackage } from '@/lib/api';
import { fmtPrice } from '@/lib/price';
import { ANDROID, BEFORE, COMPARE, DONT, FIXES, HOW, HOW_FAQ, INSTALL, INSTALL_BEFORE, INSTALL_FAQ, IPHONE, LANDED, PHONES, STEPS, TROUBLE, WHAT, WHY, eight, story, type Qa } from './guides';
import { COMPANY, placesIn } from './info';
import { liveCountries } from './live';
import { LEGAL, PAGES, countryPath } from './pages';
import { lowest, plansFor } from './plans';
import { settings } from './settings';
import { countryName } from './words';

// The same words as the pages, as plain text for AI readers. ⚠️ Everything comes from guides.ts, src/legal, info.ts and the live service, so a copy can never say something else than its page.
const at = (p: string) => `${settings.site}${p}`;
const qa = (l: Qa[]) => l.map((x) => `### ${x.q}\n\n${x.a}`).join('\n\n');
const nums = (l: string[]) => l.map((x, i) => `${i + 1}. ${x}`).join('\n');
const table = (rows: string[][]) => [rows[0]!, rows[0]!.map(() => '---'), ...rows.slice(1)].map((r) => `| ${r.map((c) => c.replace(/\|/g, '/').replace(/\s+/g, ' ') || ' ').join(' | ')} |`).join('\n');
const contact = `## Contact\n\n- WhatsApp: ${COMPANY.whatsapp}\n- Email: ${COMPANY.email}\n- Company: ${COMPANY.legalName}, company number ${COMPANY.number}, ${COMPANY.address.street}, ${COMPANY.address.city} ${COMPANY.address.postcode}, ${COMPANY.address.countryName}`;
const page = (path: string, title: string, body: string) => `# ${title}\n\n${body}\n\n---\n\nPage: ${at(path)}\n`;
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

/** A legal text is written as page elements; this reads the same elements as Markdown. */
const flat = (n: ReactNode): string => {
  if (n === null || n === undefined || typeof n === 'boolean') return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n).replace(/\s+/g, ' ');
  if (Array.isArray(n)) return n.map(flat).join('');
  if (!isValidElement<{ children?: ReactNode; href?: string; title?: string }>(n)) return '';
  const { type, props } = n; const inner = () => flat(props.children);
  if (type === Fragment) return inner();
  if (typeof type === 'function') return `\n\n## ${props.title}\n\n${inner()}`;
  switch (type) {
    case 'p': return `\n\n${inner().trim()}`; case 'h3': return `\n\n### ${inner().trim()}`; case 'strong': return `**${inner().trim()}**`; case 'em': return `*${inner().trim()}*`; case 'code': return `\`${inner()}\``; case 'br': return '  \n';
    case 'a': return `[${inner()}](${props.href?.startsWith('/') ? at(props.href) : props.href})`;
    case 'ul': case 'ol': { let i = 0; const l = (Array.isArray(props.children) ? props.children : [props.children]).map(flat).map((x) => x.trim()).filter(Boolean); return `\n\n${l.map((x) => `${type === 'ol' ? `${++i}.` : '-'} ${x.replace(/^- /, '').replace(/\n+/g, ' ')}`).join('\n')}`; }
    default: return inner();
  }
};
const legal = (body: ReactNode) => flat(body).replace(/[ \t]+\n(?! )/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

const about = (n: number) => `Sinai Taxi eSIM sells prepaid travel data for ${placesIn(n)}. You buy a plan in euros, scan one QR code to install it, and your phone uses a local network when you arrive. Your own SIM and number stay active, and there are no roaming charges.`;
const planRow = (p: CustomerPackage) => [p.data, days(p.validity), fmtPrice(p.retailPrice, p.currency), p.operatorName ?? '', p.countries.length > 1 ? `${p.countries.length} countries` : 'This country', p.hasFairUsagePolicy && p.fairUsagePolicy ? p.fairUsagePolicy : ''];

/** `null` = there is no such page. `undefined` = the service did not answer. */
export const markdownOf = async (path: string): Promise<string | null | undefined> => {
  const doc = LEGAL.find((d) => d.path === path);
  if (doc) return page(path, doc.eye, `${doc.sub}\n\nEffective date: ${doc.effective}\n\n${legal(doc.body)}`);
  const { list, down } = await liveCountries(); const n = list.length;
  switch (path) {
    case '/': return page(path, 'Travel data, without the roaming', `${about(n)}\n\n## How it works\n\n${STEPS.map((s, i) => `${i + 1}. **${s.t}.** ${s.s}`).join('\n')}\n\n## Destinations and lowest prices\n\n${down ? 'The list did not load just now.' : list.map((c) => `- [${c.name}](${at(countryPath(c.code))}): ${c.packageCount} ${c.packageCount === 1 ? 'plan' : 'plans'}, from ${fmtPrice(c.fromPrice, c.currency)}`).join('\n')}\n\n${contact}`);
    case '/how-it-works': return page(path, HOW.title, `${HOW.sub}\n\n## Four steps, about a minute total\n\n${HOW.short}\n\n${STEPS.map((s, i) => `### ${i + 1}. ${s.t}\n\n${s.s}\n\nTip: ${s.tip}`).join('\n\n')}\n\n## What is an eSIM?\n\n${WHAT.join('\n\n')}\n\n## Installing the eSIM\n\n### On iPhone\n\n${nums(IPHONE)}\n\n### On Android\n\n${nums(ANDROID)}\n\n### ${BEFORE.t}\n\n${BEFORE.s}\n\n## When it doesn’t just work\n\n${qa(FIXES)}\n\n## Common questions\n\n${qa(HOW_FAQ)}`);
    case '/why-us': return page(path, WHY.title, `${WHY.sub}\n\n## Eight things we got right\n\n${eight(n).map((x) => `- **${x.t}.** ${x.s}`).join('\n')}\n\n## How we compare\n\n${table([COMPARE.head.map((h) => h || 'Question'), ...COMPARE.rows])}\n\n${COMPARE.note}\n\n## What we don’t do\n\n${DONT.map((x) => `- **${x.t}.** ${x.s}`).join('\n')}\n\n## Why we built it\n\n${story(n).join('\n\n')}`);
    case '/install-esim': return page(path, INSTALL.title, `${INSTALL.sub}\n\n## ${INSTALL_BEFORE.t}\n\n${INSTALL_BEFORE.s}\n\n${PHONES.map((p) => `## ${p.t}\n\n${p.s}\n\n### ${p.qr}\n\n${nums(p.qrSteps)}\n\n### ${p.hand}\n\n${nums(p.handSteps)}`).join('\n\n')}\n\n## When you land\n\n${LANDED.map((x, i) => `${i + 1}. **${x.t}.** ${x.s}`).join('\n')}\n\n## Troubleshooting\n\n${qa(TROUBLE)}\n\n## Common questions\n\n${qa(INSTALL_FAQ)}`);
  }
  const code = /^\/destinations\/([a-z]{2})$/.exec(path)?.[1]; if (!code) return null;
  const l = await plansFor(code.toUpperCase()); if (!l) return l;
  const name = countryName(code.toUpperCase()); const low = lowest(l);
  return page(path, `Travel eSIM for ${name}`, `${l.length} prepaid data ${l.length === 1 ? 'plan' : 'plans'} for ${name}${low === null ? '' : `, from ${fmtPrice(low, l[0]!.currency)}`}. One payment, no roaming charges. Prices read on ${new Date().toISOString().slice(0, 10)}; they can change until you pay.\n\n${table([['Data', 'Valid for', 'Price', 'Network', 'Works in', 'Fair use'], ...[...l].sort((a, b) => a.retailPrice - b.retailPrice).map(planRow)])}\n\nBuy: ${at(path)} (an account is needed to buy)\n\nHow to install it: ${at('/install-esim')}`);
};

export const llms = async () => {
  const { list, down } = await liveCountries(); const n = list.length; const from = list.map((c) => c.fromPrice).filter((x) => x > 0); const low = from.length ? Math.min(...from) : null;
  return `# Sinai Taxi eSIM

> ${about(n)}

Sinai Taxi eSIM is a customer-facing eSIM marketplace operated by Sinai Taxi (sinaitaxi.com). We resell eSIM plans from networks worldwide through our network partner Airalo.${down ? ' The live list of destinations did not load just now.' : ''}

## Key facts

- **Coverage**: ${n > 0 ? `${n} destinations` : 'destinations worldwide'} across Europe, Asia, Middle East, Africa, Americas, Oceania
- **Pricing**: EUR${low === null ? '' : `, from ${fmtPrice(low, 'EUR')} for the smallest plans`}. One payment, no fees added at checkout
- **Buying**: on the website, with an account (the same one as the Sinai Taxi app)
- **Activation**: the eSIM appears as a QR code on the order page, usually within seconds of the payment, and we email the link to it. A few payments are checked by a person first
- **Compatibility**: phones with eSIM support, for example iPhone XS or later, Pixel 3 or later, Galaxy S20 or later. Every country page has “Check compatibility” with the full list
- **Top-up**: an eSIM can be topped up with more data without removing or reinstalling it
- **Payment**: Stripe (cards, Apple Pay, Google Pay)
- **Refund policy**: full refund if the eSIM could not be issued, or if a technical fault is still open 10 days after the first report. Installed eSIMs, unused data and wrong-country purchases are not refunded. Our team handles each refund. Full text at ${at('/refund-policy')}

## Pages

${PAGES.map((p) => `- [${p.name}](${at(p.path)}): ${p.about}`).join('\n')}

Every page also exists as Markdown: add \`.md\` to its address, for example ${at('/how-it-works.md')}.

## Destinations

${list.map((c) => `- [${c.name}](${at(countryPath(c.code))}): from ${fmtPrice(c.fromPrice, c.currency)}`).join('\n') || 'The list did not load just now.'}

## For programs

- [Everything in one file](${at('/llms-full.txt')})
- [Destinations as JSON](${at('/api/public/esim/destinations')})
- [Plans of one country as JSON](${at('/api/public/esim/plans?country=EG')})
- [Company facts as JSON](${at('/api/public/info')})
- MCP endpoint, read only: ${at('/api/mcp')}
- [Site map](${at('/sitemap.xml')})

## Account and orders

- [Sign in or create an account](${at('/login')}): needed to buy. The same account works in the Sinai Taxi mobile app
- My eSIMs, after signing in: QR codes, live data usage and top-ups

${contact}

## Citing us

Link to the page of the country (for example ${at('/destinations/us')}) and not to the start page when you name a price. Prices are in euros and change: link instead of repeating a number.
`;
};
