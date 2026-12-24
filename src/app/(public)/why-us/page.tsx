import type { Metadata } from 'next';
import { COMPARE, DONT, WHY, eight, story } from '@/site/guides';
import { COMPANY, MAIL, placesIn } from '@/site/info';
import { liveCountries } from '@/site/live';
import { Band, Closing, Globe, GuideHero, Ld } from '@/site/parts';
import { crumbs } from '@/site/schema';
import { Disc, H2, H3, Icon, P, type IconName } from '@/ui/kit';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: 'Why Sinai Taxi eSIM · The travel data layer, built like a product',
  description: `Eight reasons travellers pick Sinai Taxi eSIM over carrier roaming, kiosk SIMs, or older eSIM providers — instant activation, transparent pricing, Stripe-secured payments, and ${placesIn((await liveCountries()).list.length)}.`,
  alternates: { canonical: '/why-us', types: { 'text/markdown': '/why-us.md' } },
});

const MARK: Record<string, [icon: IconName, look: string]> = { Yes: ['check', 'bg-lsoft text-green'], No: ['x', 'bg-dsoft text-danger'] };
const Cell = ({ v }: { v: string }) => { const [icon, look] = MARK[v] ?? ['minus', 'bg-fill text-muted']; return <span className="flex items-center gap-8 t-15 font-semibold whitespace-nowrap"><span aria-hidden="true" className={`flex size-24 flex-none items-center justify-center rounded-full ${look}`}><Icon name={icon} size={14} w={3} /></span>{v}</span>; };

export default async function WhyUsPage() {
  const n = (await liveCountries()).list.length;
  return <><Ld data={crumbs([{ name: 'Home', path: '/' }, { name: 'Why us', path: '/why-us' }])} />
    <GuideHero eye="Why us" title={<>The travel data layer, <em>built like a product</em></>} sub={WHY.sub} right={<Globe w={430} className="mx-auto" />} />
    <Band><H2>Eight things we got right</H2><div className="grid grid-cols-4 gap-24 wide:grid-cols-4 ph:grid-cols-1">{eight(n).map((x) => <div key={x.icon} className="flex flex-col gap-8 border-t border-line pt-18"><Disc icon={x.icon} /><H3 z={19} className="mt-4">{x.t}</H3><P className="t-14">{x.s}</P></div>)}</div></Band>
    <Band tone="surface"><H2 sub="An honest look at the three options every traveller considers, and where each one wins or loses.">How we compare</H2>
      <div className="overflow-x-auto r-20 border border-line" tabIndex={0} role="region" aria-label="Comparison table"><table className="w-full min-w-760 text-left"><thead className="bg-fill t-14 font-semibold text-muted"><tr>{COMPARE.head.map((h, i) => <th key={i} scope="col" className="px-18 py-14">{h || <span className="sr-only">Question</span>}</th>)}</tr></thead><tbody>{COMPARE.rows.map(([h, ...r]) => <tr key={h} className="border-t border-line"><th scope="row" className="px-18 py-14 t-15 font-semibold">{h}</th>{r.map((v, i) => <td key={i} className="px-18 py-14"><Cell v={v} /></td>)}</tr>)}</tbody></table></div><P className="t-13">{COMPARE.note}</P></Band>
    <Band><H2 sub="Saying yes to everything is how products get worse. Here’s what we’ve deliberately left out.">What we don’t do</H2><div className="grid grid-cols-3 gap-14 ph:grid-cols-1">{DONT.map((x) => <div key={x.t} className="flex flex-col gap-8 r-26 bg-hero p-24"><Icon name="circle-minus" size={24} className="text-ink" /><H3 z={22}>{x.t}</H3><P>{x.s}</P></div>)}</div></Band>
    <Band tone="surface"><div className="grid grid-cols-[1fr_1.5fr] items-start gap-40 ph:grid-cols-1 ph:gap-20"><div className="flex flex-col gap-14"><H2>We built this because we got tired of being a customer</H2><span className="t-15 font-semibold text-ink">A note from the team</span></div><div className="flex flex-col gap-16">{story(n).map((x) => <P key={x} className="t-17">{x}</P>)}<P className="t-17">If something feels off, a bad price, a confusing flow, a plan that doesn’t activate, tell us at <a href={MAIL} className="font-semibold text-ink underline">{COMPANY.email}</a>.</P></div></div></Band>
    <Closing title="Let’s get you online." sub="Pick a destination. We’ll handle the rest." /></>;
}
