import type { Metadata } from 'next';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { CompatBtn } from '@/site/Compat';
import { RideBanner } from '@/site/ChromeClient';
import { liveCountries } from '@/site/live';
import { Band, Big, Closing, Globe, Hero, SimCard, Ticks } from '@/site/parts';
import { Places, PopularChip } from '@/site/Places';
import { popular } from '@/site/popular';
import { SearchBox } from '@/site/SearchBox';
import { Badge, Disc, H2, H3, Icon, P, type IconName } from '@/ui/kit';

/* Named here: this page sits in a folder below the picture file, and Next drops the picture when a page has its own openGraph. */
const PICTURE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'Sinai Taxi eSIM — Travel data without roaming fees' };
export const generateMetadata = async (): Promise<Metadata> => {
  const n = (await liveCountries()).list.length; const line = `Travel data for ${n > 0 ? `${n} countries` : 'destinations worldwide'}. Instant activation, EUR pricing, no roaming fees.`; const title = 'Sinai Taxi eSIM — Travel data without roaming fees';
  return { description: `Buy an eSIM for any country in 60 seconds. Instant activation, no SIM swap, no roaming charges. ${n > 0 ? `${n} destinations worldwide` : 'Destinations worldwide'}, pay in EUR.`, alternates: { canonical: '/', types: { 'text/markdown': '/index.md' } }, openGraph: { title, description: line, url: '/', type: 'website', siteName: 'Sinai Taxi eSIM', locale: 'en_US', images: [PICTURE] }, twitter: { images: [PICTURE], card: 'summary_large_image', title, description: line } };
};
const Why = ({ icon, title, children, tone = 'surface' }: { icon: IconName; title: string; children: ReactNode; tone?: 'surface' | 'navy' | 'leaf' }) => <div className={clsx('flex flex-col gap-10 r-28 p-24', { surface: 'border border-line bg-surface', navy: 'navy-bg', leaf: 'bg-leaf text-onleaf' }[tone])}><Disc icon={icon} tone={tone === 'surface' ? 'blue' : tone === 'navy' ? 'onnavy' : 'white'} /><H3 z={22} className="mt-4">{title}</H3><p className={clsx('max-w-460 t-15 leading-[1.55]', tone === 'surface' ? 'text-muted' : tone === 'navy' && 'text-nm')}>{children}</p></div>;
const Three = ({ n, icon, title, children }: { n: number; icon: IconName; title: string; children: ReactNode }) => <li className="flex flex-col gap-10 border-t border-line pt-18"><span className="flex items-center gap-10"><span className="flex size-34 items-center justify-center rounded-full bg-psoft t-15 font-bold text-ink">{n}</span><Icon name={icon} size={22} className="text-ink" /></span><H3 z={22}>{title}</H3><P>{children}</P></li>;

export default async function HomePage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { list, down } = await liveCountries(); const { q } = await searchParams; const n = list.length; const top = popular(list);
  return <>
    <Hero right={<div className="relative min-h-400 ph:min-h-0"><Globe w={520} className="absolute -top-30 -right-70 max-w-none ph:hidden" /><div className="relative mx-auto max-w-380 pt-92 ph:pt-8"><SimCard className="-rotate-3" country="Egypt" data="3 GB" days="30 days" top={<Badge tone="onnavy" dot>Ready to install</Badge>} foot={<span className="flex flex-wrap justify-between gap-10"><span>Prepaid data</span><span>Top up any time</span><span>One QR code</span></span>} /></div></div>}
      below={top.length > 0 && <div className="flex flex-col gap-12"><div className="flex items-center justify-between gap-12"><h2 className="t-17 font-bold">Popular destinations</h2><a href="#all" className="flex min-h-44 items-center gap-6 t-14 font-semibold text-ink hover:underline">See all {n}<Icon name="arrow-down-left" size={16} /></a></div><div className="no-bar flex flex-wrap gap-10 pb-8 ph:-mx-18 ph:flex-nowrap ph:overflow-x-auto ph:px-18">{top.map((c) => <PopularChip key={c.code} c={c} />)}</div></div>}>
      <Big z={68}>Travel data, <em>without</em> the roaming.</Big><p className="max-w-540 t-18 leading-[1.55] text-muted ph:!text-[16px]">Buy an eSIM for any country in about a minute. Scan one QR code and land connected. No SIM swap, no roaming charges, no surprises.</p>
      <SearchBox countries={list} initial={(Array.isArray(q) ? q[0] : q)?.slice(0, 60) ?? ''} /><Ticks items={['Activates instantly', 'Stripe secured', ...(n > 0 ? [`${n} destinations`] : [])]} /><CompatBtn>Check your phone supports eSIM</CompatBtn></Hero>
    <Band id="all"><Places countries={list} down={down} /></Band>
    <Band tone="surface"><H2 sub="Skip the airport SIM kiosk. Skip the roaming bill. Get the plan you need before you board.">Three taps from search to signal</H2><ol className="grid grid-cols-3 gap-28 ph:grid-cols-1">
      <Three n={1} icon="map-pin" title="Pick a destination">Browse {n > 0 ? `${n} destinations` : 'our destinations'} and pick the plan that fits your trip: by data, by duration, or by price.</Three><Three n={2} icon="credit-card" title="Pay with card or Apple Pay">Checkout is secured by Stripe. Your eSIM appears on the order page, and we email you the link to it.</Three><Three n={3} icon="qr-code" title="Scan and go">Open your phone’s Settings, choose Add eSIM, scan the QR code, and connect when you land.</Three></ol></Band>
    <Band><H2 sub="Data for your trip, in a checkout that won’t waste your time.">The travel data layer, built like a product</H2><div className="flex flex-col gap-14">
      <div className="grid grid-cols-[2fr_1fr_1fr] gap-14 ph:grid-cols-1"><Why icon="zap" title="Instant activation" tone="navy">Your eSIM is ready before your flight boards. The plan activates when you first use data.</Why><Why icon="globe" title={n > 0 ? `${n} destinations` : 'Worldwide'}>Coverage on every continent.</Why><Why icon="lock" title="Stripe secured">We never touch your card details.</Why></div>
      <div className="grid grid-cols-[1fr_1fr_2fr] gap-14 ph:grid-cols-1"><Why icon="tag" title="Transparent pricing">One price. No surcharges and no extra fees layered on at checkout.</Why><Why icon="scan-line" title="Single-tap install">Scan the QR code from the receipt, or tap Install on this iPhone if you’re already on the device.</Why><Why icon="repeat" title="Top up any time" tone="leaf">Need more data? Buy a refill in the app or here. There is no need to swap eSIMs mid-trip.</Why></div></div>
      <dl className="grid grid-cols-3 gap-28 border-t border-line pt-24 ph:grid-cols-1 ph:gap-16">{([...(n > 0 ? [[String(n), 'Destinations supported']] : []), ['60s', 'Average activation time'], ['99.9%', 'Network uptime']] as Array<[string, string]>).map(([a, b]) => <div key={b} className="flex flex-col-reverse justify-end gap-4"><dt className="t-15 text-muted">{b}</dt><dd className="f-44 leading-none">{a}</dd></div>)}</dl></Band>
    <Closing title="Land already online." sub="Pick a country, install your eSIM, board the plane." href="#all" /><RideBanner />
  </>;
}
