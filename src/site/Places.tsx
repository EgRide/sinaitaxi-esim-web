'use client';
import clsx from 'clsx';
import Link, { useLinkStatus } from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import type { Country } from '@/lib/api';
import { fmtPrice } from '@/lib/price';
import { Btn, H2, Icon, Notice } from '@/ui/kit';
import { Cc } from './parts';
import { popular } from './popular';

const REGIONS: Array<{ id: string; label: string; codes: string[] | null }> = [
  { id: 'all', label: 'All', codes: null },
  { id: 'europe', label: 'Europe', codes: ['AL','AT','BA','BE','BG','BY','CH','CY','CZ','DE','DK','EE','ES','FI','FR','GB','GR','HR','HU','IE','IS','IT','LT','LU','LV','MD','ME','MK','MT','NL','NO','PL','PT','RO','RS','RU','SE','SI','SK','UA','VA','XK'] },
  { id: 'asia', label: 'Asia', codes: ['AF','AM','AZ','BD','BH','BN','BT','CN','GE','HK','ID','IL','IN','IQ','IR','JO','JP','KG','KH','KP','KR','KW','KZ','LA','LB','LK','MM','MN','MO','MV','MY','NP','OM','PH','PK','PS','QA','SA','SG','SY','TH','TJ','TL','TM','TR','TW','UZ','VN','YE'] },
  { id: 'americas', label: 'Americas', codes: ['AR','BB','BO','BR','BS','BZ','CA','CL','CO','CR','CU','DM','DO','EC','GD','GT','GY','HN','HT','JM','KN','KY','LC','MX','NI','PA','PE','PR','PY','SR','SV','TT','US','UY','VC','VE'] },
  { id: 'africa', label: 'Africa', codes: ['AO','BF','BI','BJ','BW','CD','CF','CG','CI','CM','CV','DJ','DZ','EG','ER','ET','GA','GH','GM','GN','GQ','GW','KE','KM','LR','LS','LY','MA','MG','ML','MR','MU','MW','MZ','NA','NE','NG','RW','SC','SD','SL','SN','SO','SS','SZ','TD','TG','TN','TZ','UG','ZA','ZM','ZW'] },
  { id: 'oceania', label: 'Oceania', codes: ['AU','CK','FJ','FM','KI','MH','NC','NR','NU','NZ','PF','PG','PW','SB','TO','TV','VU','WS'] },
];
/** Turns while the country's plans are being fetched. */
const Price = ({ children }: { children: string }) => { const { pending } = useLinkStatus(); return pending ? <><Icon name="refresh-cw" size={17} className="animate-spin text-ink" /><span className="sr-only">Loading</span></> : <>{children}</>; };
const PlaceCard = ({ c, hidden }: { c: Country; hidden: boolean }) => <li hidden={hidden}><Link href={`/destinations/${c.code.toLowerCase()}`} prefetch={false} className="flex min-w-0 items-center gap-12 r-22 border border-line bg-surface p-16 hover:border-ctrl"><Cc code={c.code} /><span className="flex min-w-0 flex-1 flex-col gap-2"><span className="overflow-hidden t-16 font-bold text-ellipsis">{c.name}</span><span className="t-13 text-muted">{c.packageCount} {c.packageCount === 1 ? 'plan' : 'plans'} available</span></span><span className="t-14 font-semibold whitespace-nowrap text-ink"><Price>{`From ${fmtPrice(c.fromPrice, c.currency)}`}</Price></span></Link></li>;
export const PopularChip = ({ c }: { c: Country }) => <Link href={`/destinations/${c.code.toLowerCase()}`} prefetch={false} className="flex min-h-52 flex-none items-center gap-10 rounded-full bg-surface pr-18 pl-8 shadow-sm hover:text-ink"><Cc code={c.code} s={36} round /><span className="t-14 font-semibold whitespace-nowrap">{c.name}</span><span className="t-14 font-medium whitespace-nowrap text-muted"><Price>{fmtPrice(c.fromPrice, c.currency)}</Price></span></Link>;

const STEP = 12;
/** ⚠️ Every place is in the page from the start, the later ones hidden: a search engine finds a link to each country here. */
export const Places = ({ countries, down }: { countries: Country[]; down: boolean }) => {
  const [region, setRegion] = useState('all'); const [n, setN] = useState(STEP); const router = useRouter(); const [busy, start] = useTransition();
  /* The places people look for most come first under "All"; a region is in the order of the alphabet. */
  const order = useMemo(() => { const p = popular(countries); const s = new Set(p.map((x) => x.code)); return [...p, ...countries.filter((x) => !s.has(x.code))]; }, [countries]);
  const show = useMemo(() => { const r = REGIONS.find((x) => x.id === region)!; return region === 'all' ? order : countries.filter((c) => r.codes!.includes(c.code)); }, [region, order, countries]);
  const on = new Set(show.slice(0, n).map((c) => c.code));
  const list = region === 'all' ? order : [...show, ...order.filter((c) => !show.includes(c))];
  return <><H2 z={40} sub={down ? undefined : <span role="status">{Math.min(n, show.length)} of {show.length === countries.length ? countries.length : `${show.length}`} {region === 'all' ? 'countries' : `countries in ${REGIONS.find((r) => r.id === region)!.label}`} shown.</span>} right={down ? undefined : <div role="group" aria-label="Region" className="flex flex-wrap gap-8">{REGIONS.map((r) => <button key={r.id} type="button" aria-pressed={r.id === region} onClick={() => { setRegion(r.id); setN(STEP); }} className={clsx('min-h-44 rounded-full px-16 t-14 font-semibold', r.id === region ? 'bg-primary text-onp' : 'border border-line bg-surface hover:border-ctrl')}>{r.label}</button>)}</div>}>Pick where you’re going</H2>
    {down ? <Notice live tone="danger" icon="wifi-off" title="Could not load destinations." action={<Btn kind="white" icon="refresh-cw" busy={busy} onClick={() => start(() => router.refresh())}>Try again</Btn>}>Check your connection and try again.</Notice>
      : <><ul className="grid grid-cols-3 gap-12 ph:grid-cols-1">{list.map((c) => <PlaceCard key={c.code} c={c} hidden={!on.has(c.code)} />)}</ul>{n < show.length && <div className="flex justify-center"><Btn kind="line" h={48} onClick={() => setN(n + STEP * 2)}>Show more destinations</Btn></div>}</>}</>;
};
