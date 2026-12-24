'use client';
// A country's plans in two groups. Unlimited is shown first when there are any; Standard is cheapest first.
import clsx from 'clsx';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { isPaused } from '@/buy/errors';
import type { CustomerPackage } from '@/lib/api';
import { fmtPrice } from '@/lib/price';
import { CompatDialog } from '@/site/Compat';
import { HELP } from '@/site/info';
import { MiniSim, Wrap } from '@/site/parts';
import { Badge, Btn, Empty, H3, Icon, Notice, P, type IconName } from '@/ui/kit';
import { CheckoutForm, PayPage, type CheckoutUser, type Started } from './CheckoutForm';

type Tab = 'unlimited' | 'standard';

const DURATION_BUCKETS: { id: string; label: string; min: number; max: number }[] = [
  { id: 'any',  label: 'Any duration', min: 0,   max: Infinity },
  { id: '1-7',  label: '1 to 7 days',  min: 1,   max: 7 },
  { id: '8-30', label: '8 to 30 days', min: 8,   max: 30 },
  { id: '30+',  label: '30+ days',     min: 31,  max: Infinity },
];

interface Props {
  packages: CustomerPackage[];
  country: string;
  /** Signed-in customer (null = show login gate on checkout). */
  user: CheckoutUser | null;
  /** Where /login should send the user after sign-in. */
  loginNext: string;
  /** ISO 3166 alpha-2 of the country the page belongs to. Persisted on the order so My eSIMs names the right destination. */
  selectedCountryCode: string;
  /** The top of the page; it makes room for the payment. */
  top: ReactNode;
}

const isUnlimited = (p: CustomerPackage): boolean =>
  /unlim/i.test(p.data) || /unlim/i.test(p.title);
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
const TYPE = { local: 'Local', regional: 'Regional', global: 'Global' } as const;

export const PackageList: React.FC<Props> = ({ packages, country, user, loginNext, selectedCountryCode, top }) => {
  const { unlimited, standard } = useMemo(() => {
    const u: CustomerPackage[] = [];
    const s: CustomerPackage[] = [];
    for (const p of packages) (isUnlimited(p) ? u : s).push(p);
    return { unlimited: u, standard: s };
  }, [packages]);

  const [tab, setTab] = useState<Tab>(unlimited.length > 0 ? 'unlimited' : 'standard');
  const [bucket, setBucket] = useState('any');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [compatOpen, setCompatOpen] = useState(false);
  const [paying, setPaying] = useState<{ pkg: CustomerPackage; started: Started } | null>(null);
  /* The service has no "are sales open" question; its refusal of a purchase is what tells us. */
  const [paused, setPaused] = useState<string | null>(null);

  /* The opened plan closes when sales are paused; the reason must be in sight, not above the screen. */
  const why = useRef<HTMLDivElement>(null);
  useEffect(() => { if (paused) why.current?.scrollIntoView({ block: 'center' }); }, [paused]);

  const list = tab === 'unlimited' ? unlimited : standard;

  const filtered = useMemo(() => {
    const b = DURATION_BUCKETS.find(x => x.id === bucket)!;
    return list
      .filter(p => p.validity >= b.min && p.validity <= b.max)
      .sort((a, b) => {
        // Unlimited tab: longer validity = better. Standard tab:
        // cheapest first (so "Lowest price" lands at the top).
        if (tab === 'unlimited') return b.validity - a.validity;
        return a.retailPrice - b.retailPrice;
      });
  }, [list, bucket, tab]);

  // Recommended badge: longest-validity in Unlimited (the
  // commitment plan), highest-data in Standard, cheapest as a
  // tiebreaker.
  const recommendedId = useMemo(() => {
    if (filtered.length === 0) return null;
    if (tab === 'unlimited') return filtered[0]?.id ?? null;
    return [...filtered].sort((a, b) => parseDataGB(b.data) - parseDataGB(a.data))[0]?.id ?? null;
  }, [filtered, tab]);
  const cheapestId = filtered[0]?.id;

  if (paying) return <Wrap className="pt-20 pb-56"><PayPage started={paying.started} pkg={paying.pkg} country={country} onBack={() => { setPaying(null); requestAnimationFrame(() => document.getElementById(`plan-${paying.pkg.id}`)?.scrollIntoView({ block: 'center' })); }} /></Wrap>;
  const pick = (t: Tab) => { setTab(t); setExpanded(null); setBucket('any'); };
  return <>{top}<Wrap className="flex flex-col gap-18 py-40 ph:py-28">
    <div className="flex items-end justify-between gap-20 ph:flex-col ph:items-stretch"><div className="flex flex-col gap-6"><h2 className="f-32 ph:!text-[28px]">{tab === 'unlimited' ? 'Travel without limits' : 'Standard plans'}</h2><P className="max-w-600 t-15">{tab === 'unlimited' ? 'One price, unlimited data. Best for streaming, hotspot and heavy navigation, with no worry about running out mid-trip.' : 'Fixed-data plans for travellers who just need the basics. Pick the GB tier that fits your trip.'}</P></div>
      <div role="group" aria-label="Kind of plan" className="flex w-360 flex-none gap-4 rounded-full bg-surface p-4 shadow-sm ph:w-full">{([['unlimited', 'crown', 'Unlimited', unlimited.length], ['standard', 'card-sim', 'Standard', standard.length]] as Array<[Tab, IconName, string, number]>).map(([k, i, n, c]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => pick(k)} className={clsx('flex min-h-48 flex-1 items-center justify-center gap-8 rounded-full px-14 t-15 font-semibold whitespace-nowrap', tab === k ? (k === 'unlimited' ? 'bg-gold text-ongold' : 'bg-primary text-onp') : 'hover:bg-psoft')}><Icon name={i} size={17} />{n}<span className="t-13 font-bold">{c}</span></button>)}</div></div>
    {paused && <div ref={why}><Notice live tone="warn" icon="circle-pause" title="eSIM sales are paused" action={<><Btn kind="white" onClick={() => setPaused(null)}>Check again</Btn><Btn kind="white" href={HELP} target="_blank">Contact support</Btn></>}>{paused} You can still look at every plan and price.</Notice></div>}
    <div className="flex items-center justify-between gap-12 ph:flex-col ph:items-stretch"><div role="group" aria-label="Duration" className="flex flex-wrap gap-8">{DURATION_BUCKETS.map(b => <button key={b.id} type="button" aria-pressed={bucket === b.id} onClick={() => { setBucket(b.id); setExpanded(null); }} className={clsx('min-h-44 rounded-full px-16 t-14 font-semibold', bucket === b.id ? 'bg-primary text-onp' : 'border border-line bg-surface hover:border-ctrl')}>{b.label}</button>)}</div><span role="status" className="t-14 font-semibold text-muted">{filtered.length} plan{filtered.length === 1 ? '' : 's'}</span></div>
    {filtered.length === 0 ? <Empty icon="calendar-x" title={bucket === 'any' ? `No ${tab === 'unlimited' ? 'Unlimited' : 'Standard'} plans for ${country}` : `No ${tab === 'unlimited' ? 'Unlimited' : 'Standard'} plans match this duration`} action={bucket === 'any' ? <Btn kind="soft" onClick={() => pick(tab === 'unlimited' ? 'standard' : 'unlimited')}>{tab === 'unlimited' ? 'See Standard plans' : 'See Unlimited plans'}</Btn> : <Btn kind="soft" onClick={() => setBucket('any')}>Show any duration</Btn>}>{bucket === 'any' ? 'Try the other kind of plan.' : 'Try another filter.'}</Empty> : null}
    <ul className="flex flex-col gap-14">{filtered.map(pkg => { const open = expanded === pkg.id && !paused; const id = `buy-${pkg.id}`; return (
      <li key={pkg.id} id={`plan-${pkg.id}`} className={clsx('overflow-hidden r-28 bg-surface', open ? 'border-2 border-primary' : 'border border-line')}>
        <PlanHead pkg={pkg} unl={tab === 'unlimited'} badge={tab === 'unlimited' ? (pkg.id === recommendedId ? <Badge tone="navy" icon="crown">Longest</Badge> : null) : pkg.id === cheapestId ? <Badge>Lowest price</Badge> : pkg.id === recommendedId ? <Badge tone="blue">Most data</Badge> : null} onCompat={() => setCompatOpen(true)}
          button={paused ? <Btn kind="line" h={48} disabled>Not on sale now</Btn> : <Btn kind={open ? 'line' : 'soft'} h={48} after={open ? undefined : 'arrow-right'} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setExpanded(prev => (prev === pkg.id ? null : pkg.id))}>{open ? 'Hide' : tab === 'unlimited' ? 'Get this plan' : 'Select'}<span className="sr-only">, {pkg.data}, {days(pkg.validity)}</span></Btn>} />
        {open && <div id={id} className="grid grid-cols-[1fr_1.05fr] items-start gap-28 border-t border-line bg-fill p-22 ph:grid-cols-1 ph:p-18"><PackageDetails pkg={pkg} /><CheckoutForm pkg={pkg} user={user} loginNext={loginNext} selectedCountryCode={selectedCountryCode} onStarted={(started) => { setPaying({ pkg, started }); window.scrollTo(0, 0); }} onRefused={(m) => { if (isPaused(m)) setPaused(m); }} /></div>}
      </li>); })}</ul>
    <CompatDialog open={compatOpen} onClose={() => setCompatOpen(false)} />
  </Wrap></>;
};

const Fact = ({ icon, children }: { icon: IconName; children: ReactNode }) => <span className="flex items-center gap-6"><Icon name={icon} size={16} className="text-ink" />{children}</span>;
const PlanHead = ({ pkg, unl, badge, onCompat, button }: { pkg: CustomerPackage; unl: boolean; badge: ReactNode; onCompat: () => void; button: ReactNode }) => {
  const more = unl ? (pkg.hasFairUsagePolicy && pkg.fairUsagePolicy ? `Fair use: ${pkg.fairUsagePolicy}` : pkg.shortInfo) : pkg.shortInfo ?? [pkg.voice || pkg.text ? 'data, calls and texts' : 'data only', pkg.countries.length > 1 ? `works in ${pkg.countries.length} countries` : null].filter(Boolean).join(', ');
  return <div className="flex items-center gap-20 p-18 ph:flex-col ph:items-stretch ph:gap-14"><div className="flex min-w-0 flex-1 gap-18 ph:gap-14"><MiniSim a={pkg.data} b={days(pkg.validity)} tone={unl ? 'gold' : 'blue'} /><div className="flex min-w-0 flex-1 flex-col gap-6"><div className="flex flex-wrap items-center gap-8"><h3 className="f-22">{pkg.data}, {days(pkg.validity)}</h3>{badge}</div>
    {(pkg.operatorName || more) && <span className="t-14 leading-[1.45] text-muted">{pkg.operatorName && <span className="font-semibold text-fg">{pkg.operatorName}</span>}{pkg.operatorName && more ? (unl ? '. ' : ', ') : ''}{more}</span>}
    <span className={clsx('flex flex-wrap gap-x-14 gap-y-6 t-14 font-medium', unl && !pkg.voice && !pkg.text && 'ph:hidden')}>{unl ? <><Fact icon="check">Unlimited data</Fact>{pkg.isRoaming && <Fact icon="radio">Multi-carrier</Fact>}<Fact icon="zap">Instant activation</Fact></> : <Fact icon="globe">{TYPE[pkg.type] ?? pkg.type}</Fact>}{pkg.voice ? <Fact icon="phone">{pkg.voice} min</Fact> : null}{pkg.text ? <Fact icon="message-square-text">{pkg.text} SMS</Fact> : null}</span>
    <button type="button" onClick={onCompat} className="flex min-h-44 items-center gap-6 self-start t-14 font-semibold text-ink hover:underline"><Icon name="smartphone" size={16} />Check compatibility</button></div></div>
    <div className="flex flex-none items-center justify-between gap-18"><span className="flex flex-col gap-2"><span className="f-32 leading-none">{fmtPrice(pkg.retailPrice, pkg.currency)}</span><span className="t-13 font-medium text-muted">One payment</span></span>{button}</div></div>;
};

const Box = ({ icon, title, children }: { icon: IconName; title: ReactNode; children: ReactNode }) => <div className="flex items-start gap-12"><Icon name={icon} size={18} className="mt-2 text-ink" /><span className="flex min-w-0 flex-col gap-3"><span className="t-15 font-bold">{title}</span><span className="t-14 leading-[1.55] text-muted">{children}</span></span></div>;
// Everything the network partner publishes about the plan, so a customer can read it before paying.
const PackageDetails: React.FC<{ pkg: CustomerPackage }> = ({ pkg }) => {
  const info = pkg.operatorInfo ?? [];
  return <div className="flex flex-col gap-18"><H3 z={22}>What you get</H3>
    {(pkg.operatorName || info.length > 0 || pkg.isRoaming != null) && <Box icon="radio" title={pkg.operatorName ? `Network: ${pkg.operatorName}` : 'Network'}>{pkg.isRoaming != null && <span>{pkg.isRoaming ? 'Roams across local carriers.' : 'No roaming.'}</span>}{info.length > 0 && <ul className="mt-4 flex flex-col gap-4">{info.map((line, i) => <li key={i} className="flex gap-8"><Icon name="check" size={15} w={2.6} className="mt-3 text-green" />{line}</li>)}</ul>}</Box>}
    {pkg.countries.length > 1 && <Box icon="map-pin" title={`Works in ${pkg.countries.length} countries`}><details><summary className="min-h-32 cursor-pointer font-semibold text-ink">See the list</summary>{pkg.countries.map((c) => c.name || c.code).join(', ')}</details></Box>}
    {pkg.hasFairUsagePolicy && pkg.fairUsagePolicy && <Box icon="gauge" title="Fair usage policy">{pkg.fairUsagePolicy}</Box>}
    {pkg.activationPolicy && <Box icon="hourglass" title="Activation">{pkg.activationPolicy === 'first-usage' ? `Validity (${days(pkg.validity)}) starts the moment data is first used.` : pkg.activationPolicy === 'purchase' ? `Validity (${days(pkg.validity)}) starts the moment the eSIM is purchased.` : pkg.activationPolicy}</Box>}
    {pkg.otherInfo && <Box icon="info" title="Good to know">{pkg.otherInfo}</Box>}</div>;
};

// Crude "what's the GB count" extractor so the Most data badge
// can rank plans. Falls back to 999 for Unlimited so it ranks
// at the top, and 0 for unknown.
const parseDataGB = (s: string): number => {
  if (/unlim/i.test(s)) return 999;
  const m = s.match(/([\d.]+)\s*GB/i);
  if (m) return Number(m[1]);
  const mb = s.match(/([\d.]+)\s*MB/i);
  if (mb) return Number(mb[1]) / 1024;
  return 0;
};
