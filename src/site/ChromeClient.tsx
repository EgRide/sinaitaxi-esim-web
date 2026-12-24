'use client';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Dialog, ThemeBtn } from '@/ui/client';
import { Btn, Car, Icon, IconBtn, type IconName } from '@/ui/kit';
import { COMPANY, HELP, MAIL, STORES } from './info';
import { Go, SimCard, Wrap } from './parts';

const SUB: Array<[name: string, href: string, icon: IconName, on: (p: string) => boolean]> = [
  ['Destinations', '/', 'map-pin', (p) => p === '/' || p.startsWith('/destinations')], ['How it works', '/how-it-works', 'route', (p) => p === '/how-it-works'], ['Why us', '/why-us', 'sparkles', (p) => p === '/why-us'],
  ['Install an eSIM', '/install-esim', 'qr-code', (p) => p === '/install-esim'], ['My eSIMs', '/account/esims', 'card-sim', (p) => p.startsWith('/account') || p.startsWith('/orders') || p.startsWith('/topups')],
];
export const SubNav = () => { const p = usePathname() ?? ''; return <div className="border-b border-line print:hidden ph:hidden"><Wrap className="py-4"><nav aria-label="eSIM" className="-mx-14 flex gap-4">{SUB.map(([n, h, , on]) => <Link key={n} href={h} aria-current={on(p) ? 'page' : undefined} className={clsx('flex min-h-44 items-center rounded-full px-14 t-14 font-semibold', on(p) ? 'text-ink' : 'text-muted hover:text-fg')}>{n}</Link>)}</nav></Wrap></div>; };

export const SiteMenu = ({ nav, signedIn }: { nav: Array<{ name: string; href: string }>; signedIn: boolean }) => {
  const [open, set] = useState(false); const path = usePathname() ?? '';
  useEffect(() => set(false), [path]);
  const row = (on: boolean) => clsx('flex min-h-52 items-center gap-14 r-18 px-16 t-17 font-semibold', on ? 'bg-psoft text-ink' : 'hover:bg-fill');
  const items = [...SUB.map(([n, h, i, on]) => ({ n, h, i, on: on(path) })), ...(signedIn ? [{ n: 'My account', h: '/account', i: 'user' as IconName, on: path === '/account' }] : []), ...nav.map((x) => ({ n: x.name, h: x.href, i: 'arrow-up-right' as IconName, on: false })), { n: 'Sinai Taxi rides', h: COMPANY.main, i: 'car-front' as IconName, on: false }];
  return <><IconBtn icon="menu" label="Open menu" kind="ghost" className="desk:hidden" aria-expanded={open} onClick={() => set(true)} /><Dialog open={open} onClose={() => set(false)} title="Menu" side width={390}>
    <nav aria-label="Menu" className="flex flex-col gap-4">{items.map((x) => <span key={x.n} className="contents" onClick={() => set(false)}><Go href={x.h} blank={/^https/.test(x.h)} aria-current={x.on ? 'page' : undefined} className={row(x.on)}><Icon name={x.i} size={20} className="text-ink" /><span className="flex-1">{x.n}</span><Icon name="chevron-right" size={18} className="text-soft" /></Go></span>)}</nav>
    {!signedIn && <Btn href="/login" h={54} full>Sign in</Btn>}<div className="flex items-center gap-10 t-14 font-semibold text-muted"><ThemeBtn />Light or dark look<span className="ml-auto flex items-center gap-6"><Icon name="globe" size={16} />Prices in EUR</span></div>
    <div className="mt-auto pt-16"><SimCard country="Any country" data="One QR code" days="land online" z={32} pad={20} cut={36} /></div></Dialog></>;
};

/** The apps are not in the stores yet: the buttons say so. With a store address in the settings they become real links. */
export const StoreButtons = () => {
  const [open, set] = useState<null | 'iPhone' | 'Android'>(null);
  const look = 'flex min-h-56 items-center gap-12 r-18 bg-navy px-18 text-left text-onn hover:bg-navy2';
  const one = (d: 'iPhone' | 'Android', icon: IconName, soon: string, live: string, store: string, url: string | null) => { const inner = <><Icon name={icon} size={22} /><span className="flex flex-col"><span className="t-12 font-medium">{url ? live : soon}</span><span className="t-15 font-bold whitespace-nowrap">{store}</span></span></>; return url ? <a href={url} target="_blank" rel="noopener noreferrer" className={look}>{inner}</a> : <button type="button" className={look} onClick={() => set(d)}>{inner}</button>; };
  return <><div className="flex flex-wrap gap-10">{one('iPhone', 'smartphone', 'Coming soon to', 'Download on the', 'App Store', STORES.ios)}{one('Android', 'play', 'Coming soon on', 'Get it on', 'Google Play', STORES.android)}</div>
    <Dialog open={open !== null} onClose={() => set(null)} title={`The ${open ?? ''} app is on its way`} width={460} foot={<Btn onClick={() => set(null)}>Continue on the web</Btn>}><div className="flex flex-col gap-12 t-15 leading-[1.55] text-muted"><p>We’re putting the final polish on the Sinai Taxi app. In the meantime you can buy, install and top up your eSIM right here on the website: same prices, same instant activation.</p><p>Want us to email you when it launches? Drop a line to <a href={MAIL} className="font-semibold text-ink underline">{COMPANY.email}</a> and we’ll add you to the list.</p></div></Dialog></>;
};

/** Bottom right of public pages; not in the account, where the page itself carries the ways to reach us. */
export const WhatsAppButton = () => {
  const path = usePathname(); const [on, set] = useState(false); useEffect(() => set(true), []);
  if (!on || path?.startsWith('/account')) return null;
  return <a href={HELP} target="_blank" rel="noopener noreferrer" aria-label="Need help? Chat with us on WhatsApp" className="group fixed right-24 bottom-24 z-20 flex items-center gap-14 print:hidden ph:right-16 ph:bottom-16"><span aria-hidden="true" className="hidden rounded-full bg-surface px-16 py-12 t-14 font-semibold shadow-lg group-hover:block group-focus-visible:block ph:!hidden">Need help? Chat with us</span><span className="flex size-60 items-center justify-center rounded-full bg-leaf text-onleaf shadow-lg outline-8 outline-lsoft ph:size-52 ph:outline-5"><Icon name="whatsapp" size={28} /></span></a>;
};

const DISMISS_KEY = 'sinaitaxi:transferBannerDismissedAt';
const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000;
/** "Need a ride too?": closed, it stays away for 14 days. Shown after the page is there, so nothing jumps above it. */
export const RideBanner = () => {
  const [on, set] = useState(false);
  useEffect(() => { try { const ts = Number(localStorage.getItem(DISMISS_KEY) ?? 0); set(!Number.isFinite(ts) || Date.now() - ts > DISMISS_TTL_MS); } catch { set(true); } }, []);
  if (!on) return null;
  return <Wrap className="pb-40"><aside aria-label="Sinai Taxi rides" className="navy-bg on-navy flex items-center gap-18 r-26 p-18 ph:gap-12 ph:p-14"><Car kind="sedan" width={130} className="ph:hidden" /><span className="flex flex-1 flex-col gap-3"><span className="f-22 ph:!text-[17px]">Need a ride too?</span><span className="t-15 text-nm ph:!text-[13px]">Book your airport and hotel transfers with Sinai Taxi.</span></span><Btn href={COMPANY.main} target="_blank" kind="white" h={48} after="arrow-right" className="ph:hidden">Book a ride</Btn><a href={COMPANY.main} target="_blank" rel="noopener noreferrer" aria-label="Book a ride" className="hidden size-44 flex-none items-center justify-center rounded-full bg-primary text-onp ph:flex"><Icon name="car-front" size={20} /></a><IconBtn icon="x" kind="navy" label="Dismiss banner" onClick={() => { try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* private window */ } set(false); }} /></aside></Wrap>;
};
