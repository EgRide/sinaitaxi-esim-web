// One bought eSIM as a row, with its top-ups under it: the same on Profile and My eSIMs.
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { fetchMyEsims } from '@/lib/customer-auth';
import { orderPhase, type OrderPhase } from '@/lib/orderPhase';
import { fmtPrice } from '@/lib/price';
import { MiniSim } from '@/site/parts';
import { countryName, day } from '@/site/words';
import { Badge, Btn, Empty, Icon, type Tone } from '@/ui/kit';

export type History = NonNullable<Awaited<ReturnType<typeof fetchMyEsims>>>;
type Order = History['orders'][number]; type Topup = History['topups'][number];
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
/* Every phase has a badge: an unknown status used to crash the whole page (lib/orderPhase.ts). */
const STATUS: Record<OrderPhase, { label: string; tone: Tone }> = {
  ready: { label: 'Active', tone: 'green' }, awaiting_payment: { label: 'Pending', tone: 'warn' }, preparing: { label: 'Getting ready', tone: 'blue' }, checking: { label: 'Payment check', tone: 'blue' }, failed: { label: 'Failed', tone: 'danger' },
  refunding: { label: 'Refund pending', tone: 'warn' }, refunded: { label: 'Refunded', tone: 'grey' }, cancelled: { label: 'Expired', tone: 'grey' }, other: { label: 'In review', tone: 'blue' },
};
const Status = ({ of }: { of: OrderPhase }) => <Badge tone={STATUS[of].tone} dot>{STATUS[of].label}</Badge>;
const Row = ({ name, sim, meta, more, phase, price, href, action, children }: { name: string; sim: [string, string]; meta: string; more?: ReactNode; phase: OrderPhase; price: string; href: string; action: string; children?: ReactNode }) => (
  <article className="flex flex-col overflow-hidden r-26 border border-line bg-surface"><div className="flex items-center gap-18 p-16 ph:flex-col ph:items-stretch ph:gap-14"><div className="flex min-w-0 flex-1 items-center gap-16"><MiniSim a={sim[0]} b={sim[1]} tone={phase === 'ready' ? 'navy' : 'blue'} /><div className="flex min-w-0 flex-1 flex-col gap-5"><div className="flex flex-wrap items-center gap-8"><h3 className="f-20">{name}</h3><Status of={phase} /></div><span className="t-14 text-muted">{meta}</span>{more}</div></div>
    <div className="flex items-center justify-between gap-18"><span className="f-22">{price}</span><Btn kind="soft" after="arrow-right" href={href}>{action}<span className="sr-only">, {name}</span></Btn></div></div>{children}</article>
);
/* The country chosen at checkout comes first: a regional plan lists many, but the customer bought it for one. */
const nameOf = (o: Order) => (o.selectedCountryCode ? countryName(o.selectedCountryCode) : o.package.countries?.length === 1 ? o.package.countries[0]!.name : o.package.title);
export const EsimRow = ({ o, topups }: { o: Order; topups?: Topup[] }) => { const phase = orderPhase(o); const name = nameOf(o); return (
  <Row name={name} sim={[o.package.data, days(o.package.validity)]} meta={`${o.package.title !== name && !o.package.title.startsWith(o.package.data) ? `${o.package.title}. ` : ''}Bought ${day(o.createdAt)}`} phase={phase} price={fmtPrice(o.retailPrice, o.currency)} href={`/orders/${o.id}`} action={phase === 'awaiting_payment' ? 'Finish paying' : 'Open'} more={topups?.length ? <span className="t-13 font-semibold text-ink">{topups.length} top-up{topups.length === 1 ? '' : 's'}</span> : null}>
    {topups?.length ? <ul>{topups.map((t) => <li key={t.id}><Link href={`/topups/${t.id}`} className="flex min-h-48 flex-wrap items-center justify-between gap-x-12 gap-y-4 border-t border-line px-16 py-8 t-14 font-medium hover:bg-fill"><span className="flex items-center gap-8"><Icon name="plus" size={15} className="text-ink" />{t.package.data}, {days(t.package.validity)}</span><span className="flex flex-wrap items-center gap-10"><span className="text-muted">{day(t.createdAt)}</span><span className="font-semibold">{fmtPrice(t.retailPrice, t.currency)}</span><Status of={orderPhase(t)} /></span></Link></li>)}</ul> : null}</Row>
); };
/** A top-up whose eSIM is not in the list any more: shown by itself, so it is never lost. */
export const TopupRow = ({ t }: { t: Topup }) => <Row name={`Top-up, ${t.package.data}`} sim={[t.package.data, days(t.package.validity)]} meta={`Bought ${day(t.createdAt)}`} phase={orderPhase(t)} price={fmtPrice(t.retailPrice, t.currency)} href={`/topups/${t.id}`} action="Open" />;
export const NotLoaded = ({ here }: { here: string }) => <Empty icon="wifi-off" tone="warn" title="We couldn’t load your eSIMs" action={<><a href={here} className="inline-flex min-h-44 items-center gap-8 rounded-full bg-primary px-18 t-14 font-semibold text-onp"><Icon name="refresh-cw" size={18} />Try again</a></>}>Your eSIMs are safe. Check your connection and try again.</Empty>;
