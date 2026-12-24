import type { Metadata } from 'next';
import { customerUser, fetchMyEsims } from '@/lib/customer-auth';
import { Big } from '@/site/parts';
import { Btn, Card, KV, P, TextLink } from '@/ui/kit';
import { EsimRow, NotLoaded } from './rows';

export const metadata: Metadata = {
  title: 'Account',
  description: 'Your Sinai Taxi account.',
};

export default async function AccountPage() {
  const user = await customerUser();
  const history = await fetchMyEsims();
  const orders = [...(history?.orders ?? [])].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const tile = (label: string, n: number) => <><p className="t-14 font-semibold opacity-85">{label}</p><p className="f-44 leading-none">{history ? n : '–'}{!history && <span className="sr-only">not loaded</span>}</p></>;
  return <><Big z={40}>Profile</Big>
    <div className="grid grid-cols-2 gap-14"><div className="navy-bg on-navy flex flex-col gap-6 r-26 p-24 ph:p-18">{tile('eSIMs purchased', orders.length)}</div><div className="flex flex-col gap-6 r-26 bg-leaf p-24 text-onleaf ph:p-18">{tile('Active eSIMs', orders.filter((o) => o.status === 'fulfilled').length)}</div></div>
    <Card className="gap-12"><h2 className="f-22">Personal information</h2><KV items={[['Email', user?.email ?? 'Not given'], ['Phone', user?.phoneNumber ?? 'Not given'], ['Country', user?.countryCode ? `Country ID ${user.countryCode}` : 'Not given']]} /><P className="t-14">Account details are managed via the Sinai Taxi mobile app or sinaitaxi.com. Changes there will reflect here on next sign-in.</P></Card>
    <section className="flex flex-col gap-12"><div className="flex items-center justify-between gap-12"><h2 className="f-24">Recent eSIMs</h2><TextLink href="/account/esims" after="arrow-right">View all</TextLink></div>
      {!history ? <NotLoaded here="/account" /> : orders.length ? orders.slice(0, 3).map((o) => <EsimRow key={o.id} o={o} />) : <Card className="items-start gap-12"><P>No eSIMs yet.</P><Btn kind="soft" href="/#all">Pick a destination</Btn></Card>}</section></>;
}
