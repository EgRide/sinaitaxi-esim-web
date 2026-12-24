// One country: its plans, and buying one.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { customerUser } from '@/lib/customer-auth';
import { fmtPrice } from '@/lib/price';
import { RideBanner } from '@/site/ChromeClient';
import { Back, Big, Cc, Ld, SimCard, Wrap } from '@/site/parts';
import { country, crumbs } from '@/site/schema';
import { plansFor } from '@/site/plans';
import { countryName } from '@/site/words';
import { Icon } from '@/ui/kit';
import { PackageList } from './PackageList';

type Params = Promise<{ code: string }>;
/** ⚠️ 404 only when the service says there is nothing for this code. When it does not answer, the page fails (500) instead: a country must not drop out of a search engine because of a short outage. */
const plansOf = cache(async (upper: string) => { const l = await plansFor(upper); if (l === null) notFound(); if (!l) throw new Error('The eSIM service did not answer.'); return l; });

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { code } = await params; const upper = code.toUpperCase(); const l = await plansOf(upper); const name = countryName(upper);
  const lowest = l.reduce((m, p) => (p.retailPrice > 0 && p.retailPrice < m ? p.retailPrice : m), Infinity);
  const title = `${name} eSIM — Travel data plans from Sinai Taxi`;
  const description = `Travel eSIM for ${name}. Instant activation, EUR pricing, no roaming charges.${Number.isFinite(lowest) ? ` Plans from €${lowest.toFixed(2)}.` : ''} Pick a plan, scan a QR code, land already connected.`;
  const path = `/destinations/${code.toLowerCase()}`;
  return { title, description, alternates: { canonical: path, types: { 'text/markdown': `${path}.md` } }, openGraph: { title, description, type: 'website', url: path, siteName: 'Sinai Taxi eSIM' }, twitter: { card: 'summary_large_image', title, description } };
}

export default async function CountryPage({ params }: { params: Params }) {
  const { code } = await params; const upper = code.toUpperCase(); const packages = await plansOf(upper); const name = countryName(upper);
  const prices = packages.map((p) => p.retailPrice).filter((x) => x > 0); const low = Math.min(...prices); const currency = packages[0]!.currency ?? 'EUR';
  const customer = await customerUser();
  const user = customer?.id ? { id: String(customer.id), email: customer.email, fullName: customer.fullName } : null;
  const fact = 'flex items-center gap-8'; const path = `/destinations/${code.toLowerCase()}`;
  return <>
    {prices.length > 0 && <Ld data={country({ code: upper, name, plans: packages.length, low, high: Math.max(...prices), currency })} />}<Ld data={crumbs([{ name: 'Home', path: '/' }, { name: name, path }])} />
    <PackageList packages={packages} country={name} user={user} loginNext={path} selectedCountryCode={upper} top={
      <section className="overflow-hidden bg-hero" style={{ backgroundImage: 'radial-gradient(520px 420px at 92% 0%, var(--glow), transparent 72%)' }}><Wrap className="flex flex-col gap-8 pt-20 pb-40 ph:pb-32"><Back href="/#all">All destinations</Back><div className="flex items-end justify-between gap-24"><div className="flex min-w-0 flex-col gap-14"><Big z={60}>Travel data for <em>{name}</em></Big>
        <div className="flex flex-wrap gap-x-18 gap-y-10 t-15 font-semibold"><Cc code={upper} on /><span className={fact}><Icon name="card-sim" size={18} className="text-ink" />{packages.length} {packages.length === 1 ? 'plan' : 'plans'}</span>{prices.length > 0 && <span className={fact}><Icon name="tag" size={18} className="text-ink" />From {fmtPrice(low, currency)}</span>}<span className={fact}><Icon name="lock" size={18} className="text-ink" />Stripe secured</span></div></div>
        <SimCard className="w-280 flex-none ph:hidden" country={name} data="Any plan" days="one QR code" z={32} pad={20} cut={36} /></div></Wrap></section>} />
    <RideBanner /></>;
}
