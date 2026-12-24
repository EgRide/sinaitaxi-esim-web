import type { Metadata } from 'next';
import { fetchMyEsims } from '@/lib/customer-auth';
import { Big } from '@/site/parts';
import { Btn, Empty, P } from '@/ui/kit';
import { EsimRow, NotLoaded, TopupRow, type History } from '../rows';

export const metadata: Metadata = {
  title: 'My eSIMs',
  description: 'Every eSIM and top-up you have purchased.',
};

const newest = <T extends { createdAt: string }>(l: T[]) => [...l].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

export default async function MyEsimsPage() {
  const history = await fetchMyEsims();
  if (!history) return <><Big z={40}>My eSIMs</Big><NotLoaded here="/account/esims" /></>;
  // Top-ups go under the eSIM they belong to; one whose eSIM is not in the list is shown by itself at the end.
  const ids = new Set(history.orders.map((o) => o.id)); const under = new Map<string, History['topups']>(); const alone: History['topups'] = [];
  for (const t of newest(history.topups)) { if (ids.has(t.parentOrderId)) under.set(t.parentOrderId, [...(under.get(t.parentOrderId) ?? []), t]); else alone.push(t); }
  const orders = newest(history.orders); const none = orders.length + alone.length === 0;
  return <><div className="flex items-end justify-between gap-16"><div className="flex flex-col gap-6"><Big z={40}>My eSIMs</Big><P className="t-16">{none ? 'No purchases yet.' : `${orders.length} eSIM${orders.length === 1 ? '' : 's'}${under.size ? ', with top-ups grouped under each' : ''}.`}</P></div><Btn icon="plus" href="/#all" className="ph:hidden">New eSIM</Btn></div>
    {none ? <Empty icon="card-sim" title="No eSIMs yet" action={<Btn href="/#all">Browse destinations</Btn>}>Buy your first travel eSIM and it will show up here.</Empty>
      : <ul className="flex flex-col gap-14">{orders.map((o) => <li key={o.id}><EsimRow o={o} topups={under.get(o.id)} /></li>)}{alone.map((t) => <li key={t.id}><TopupRow t={t} /></li>)}</ul>}</>;
}
