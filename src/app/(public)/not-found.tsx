import type { Metadata } from 'next';
import { liveCountries } from '@/site/live';
import { Band, Big, Hero, SimCard } from '@/site/parts';
import { PopularChip } from '@/site/Places';
import { popular } from '@/site/popular';
import { SearchBox } from '@/site/SearchBox';
import { Btn } from '@/ui/kit';

export const metadata: Metadata = { title: 'Page not found' };
export default async function NotFound() {
  const { list } = await liveCountries(); const top = popular(list).slice(0, 6);
  return <><Hero cols="1.1fr 1fr" right={<SimCard className="mx-auto max-w-360" country="Page" data="404" days="not found" z={72} />}><Big z={62}>No signal <em>on this page</em></Big><p className="max-w-480 t-18 leading-[1.55] text-muted ph:t-16">The address may be old or mistyped. Your eSIMs are safe.</p><SearchBox countries={list} initial="" /><div className="flex flex-wrap gap-10"><Btn kind="line" href="/#all">All destinations</Btn><Btn kind="line" href="/account/esims">My eSIMs</Btn></div></Hero>
    {top.length > 0 && <Band className="!gap-12"><h2 className="t-17 font-bold">Popular destinations</h2><div className="flex flex-wrap gap-10">{top.map((c) => <PopularChip key={c.code} c={c} />)}</div></Band>}</>;
}
