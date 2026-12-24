import Link from 'next/link';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { customerUser } from '@/lib/customer-auth';
import { Avatar, Badge, Icon, Logo, type IconName } from '@/ui/kit';
import { Sayer, ThemeBtn } from '@/ui/client';
import { SiteMenu, StoreButtons, SubNav, WhatsAppButton } from './ChromeClient';
import { COMPANY, HELP, MAIL, SISTERS, placesIn } from './info';
import { count } from './live';
import { Go, SimChip, Wrap } from './parts';

/** The services of the group. Transfers, Hourly and Activities appear only when their address is set. */
export const NAV: Array<{ name: string; href: string }> = [...(SISTERS.transfers ? [{ name: 'Transfers', href: SISTERS.transfers }] : []), ...(SISTERS.hourly ? [{ name: 'Hourly', href: SISTERS.hourly }] : []), ...(SISTERS.activities ? [{ name: 'Activities', href: SISTERS.activities }] : []), { name: 'eSIM', href: '/' }];
export const nameOf = (u: { fullName?: string | null; firstName?: string | null; lastName?: string | null; email?: string | null } | null) => u?.fullName?.trim() || [u?.firstName, u?.lastName].filter(Boolean).join(' ').trim() || u?.email || 'Account';

const Account = async () => {
  const user = await customerUser();
  if (!user) return <Link href="/login" className="flex min-h-44 items-center rounded-full px-14 t-15 font-semibold hover:bg-psoft">Sign in</Link>;
  return <Link href="/account" aria-label={`Your account, ${nameOf(user)}`} className="flex min-h-44 items-center gap-8 rounded-full bg-surface pr-16 pl-5 t-14 font-semibold shadow-sm ph:pr-5"><Avatar name={nameOf(user)} s={34} tone="blue" /><span className="max-w-140 overflow-hidden text-ellipsis whitespace-nowrap ph:hidden">{user.firstName?.trim() || 'Account'}</span></Link>;
};
export const Header = async () => {
  const signedIn = Boolean(await customerUser());
  return <><a href="#main" className="sr-only rounded-full bg-primary px-20 py-12 font-semibold text-onp focus:not-sr-only focus:fixed focus:top-10 focus:left-10 focus:z-50">Skip to content</a>
    <header className="sticky top-0 z-30 border-b border-line bg-page/95 backdrop-blur print:hidden"><Wrap className="flex h-72 items-center justify-between gap-16"><div className="flex min-w-0 items-center gap-26"><Link href="/" aria-label="Sinai Taxi eSIM, start page" className="flex min-h-44 items-center"><Logo width={142} /></Link>
      <nav aria-label="Services" className="flex items-center gap-2 ph:hidden">{NAV.map((x) => <Go key={x.name} href={x.href} className={clsx('flex min-h-44 items-center rounded-full px-14 t-15 font-semibold', x.name === 'eSIM' ? 'bg-psoft text-ink' : 'hover:bg-psoft')}>{x.name}</Go>)}<span className="mx-8 h-18 w-1 bg-line" /><Link href="/how-it-works#troubleshoot" className="flex min-h-44 items-center rounded-full px-14 t-15 font-semibold hover:bg-psoft">Help</Link></nav></div>
      <div className="flex items-center gap-4"><span className="ph:hidden"><ThemeBtn /></span><Account /><SiteMenu nav={NAV.filter((x) => x.name !== 'eSIM')} signedIn={signedIn} /></div></Wrap></header>
    <SubNav /></>;
};

const FootCol = ({ title, items }: { title: string; items: Array<[string, string]> }) => <div className="flex flex-col"><h2 className="t-15 font-bold">{title}</h2>{items.map(([n, h]) => <Go key={n} href={h} blank={/^https/.test(h)} className="flex min-h-44 items-center t-14 font-medium text-muted hover:text-fg hover:underline">{n}</Go>)}</div>;
const EsimFoot = async () => { const n = await count(); return (
  <section aria-label="Sinai Taxi eSIM" className="border-t border-line bg-surface print:hidden"><Wrap className="flex flex-col gap-20 py-40"><div className="grid grid-cols-[1.5fr_1.6fr_1.3fr] gap-28 ph:grid-cols-1">
    <div className="flex flex-col gap-14"><span className="flex items-center gap-12"><SimChip s={40} c="primary" l="onp" /><span className="f-24">Sinai Taxi eSIM</span></span><p className="t-15 leading-[1.55] text-muted">Travel data for {placesIn(n)}. Transparent pricing, no roaming surprises.</p><div className="flex flex-wrap gap-8"><Badge icon="zap">Instant activation</Badge>{n > 0 && <Badge tone="blue" icon="globe">{n} destinations</Badge>}<Badge tone="blue" icon="lock">Stripe secured</Badge></div><p className="t-14 text-muted">Network partner: <a href="https://www.airalo.com" target="_blank" rel="noopener noreferrer" className="-my-12 inline-block min-w-44 py-12 font-semibold text-ink underline">Airalo</a></p></div>
    <div className="grid grid-cols-2 gap-20"><FootCol title="Travel" items={[['All destinations', '/#all'], ['How it works', '/how-it-works'], ['Why us', '/why-us'], ['Install an eSIM', '/install-esim']]} /><FootCol title="Company" items={[['Sinai Taxi rides', COMPANY.main], ['Support', MAIL], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Refunds', '/refund-policy']]} /></div>
    <div className="flex flex-col gap-10"><h2 className="t-15 font-bold">Get the app</h2><StoreButtons /><p className="t-13 text-muted">The same eSIMs, bought and topped up in the Sinai Taxi app.</p></div></div>
    <p className="t-13 text-muted">Sinai Taxi Ltd, registered in England and Wales, company number {COMPANY.number}. Registered office: {COMPANY.address.street}, {COMPANY.address.city} {COMPANY.address.postcode}, {COMPANY.address.countryName}.</p></Wrap></section>
); };
const Contact = ({ icon, bg, title, sub, href }: { icon: IconName; bg: string; title: string; sub: string; href: string }) => <Go href={href} blank={/^https/.test(href)} className="flex items-center gap-14 r-26 border border-nline bg-navy2/60 p-16 hover:border-nm"><span className={clsx('flex size-44 flex-none items-center justify-center rounded-full', bg)}><Icon name={icon} size={20} /></span><span className="flex min-w-0 flex-1 flex-col"><span className="t-16 font-semibold">{title}</span><span className="t-13 text-nm">{sub}</span></span><Icon name="arrow-right" size={18} /></Go>;
const Col = ({ title, items }: { title: string; items: Array<[string, string]> }) => <div className="flex flex-col gap-4"><h2 className="mb-6 t-14 font-bold text-nleaf">{title}</h2>{items.map(([n, h]) => <Go key={n} href={h} blank={/^https:\/\/wa/.test(h)} className="flex min-h-44 items-center t-14 text-nm hover:text-onn hover:underline">{n}</Go>)}</div>;
export const Footer = () => (
  <footer className="on-navy text-onn print:hidden" style={{ background: 'radial-gradient(520px 380px at 0% 0%, var(--nglow), var(--navy) 78%)' }}><Wrap className="flex flex-col gap-40 pt-56 pb-36">
    <div className="flex flex-col gap-24"><p className="f-38 leading-[1.08] ph:!text-[28px]">Real people, before,<br />during and after your trip.</p><div className="grid grid-cols-3 gap-14 ph:grid-cols-1"><Contact icon="whatsapp" bg="bg-nleaf text-[#0b1533]" title="Chat on WhatsApp" sub={COMPANY.whatsapp} href={HELP} /><Contact icon="mail" bg="bg-primary text-onp" title="Email us" sub={COMPANY.email} href={MAIL} /><Contact icon="card-sim" bg="bg-white text-[#0b1533]" title="My eSIMs" sub="QR codes, usage and top-ups" href="/account/esims" /></div></div>
    <div className="grid grid-cols-[1.9fr_1fr_1fr_1fr] gap-30 border-t border-nline pt-40 ph:grid-cols-2"><div className="flex flex-col gap-14 ph:col-span-2"><Logo width={150} on="navy" /><p className="max-w-300 t-14 text-nm">Travel data by eSIM from Sinai Taxi, with support on WhatsApp.</p><address className="t-13 leading-[1.6] text-nm not-italic">Sinai Taxi Ltd<br />{COMPANY.address.street}<br />{COMPANY.address.city} {COMPANY.address.postcode}, {COMPANY.address.countryName}</address></div>
      <Col title="Services" items={NAV.map((x) => [x.name, x.href])} /><Col title="eSIM" items={[['Destinations', '/#all'], ['How it works', '/how-it-works'], ['Install an eSIM', '/install-esim'], ['My eSIMs', '/account/esims']]} /><Col title="Help" items={[['Troubleshooting', '/install-esim#troubleshoot'], ['WhatsApp', HELP], ['Email', MAIL], ['Refund policy', '/refund-policy']]} /></div>
    <div className="flex items-center justify-between gap-16 border-t border-nline pt-20 t-13 text-nm ph:flex-col ph:items-start"><span className="flex items-center gap-8"><Icon name="lock" size={15} className="text-nleaf" />Card payments secured by Stripe</span><span className="flex gap-18">{[['Terms', '/terms'], ['Privacy', '/privacy'], ['Refunds', '/refund-policy']].map(([n, h]) => <Link key={n} href={h!} className="flex min-h-44 min-w-44 items-center hover:text-onn hover:underline">{n}</Link>)}</span><span>© {new Date().getFullYear()} Sinai Taxi Ltd</span></div>
  </Wrap></footer>
);
export const Site = ({ children }: { children: ReactNode }) => <><Header /><main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">{children}</main><EsimFoot /><Footer /><WhatsAppButton /><Sayer /></>;
