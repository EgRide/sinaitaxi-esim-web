import type { Metadata } from 'next';
import { CompatBtn } from '@/site/Compat';
import { ANDROID, BEFORE, FIXES, HOW, HOW_FAQ, IPHONE, STEPS, WHAT } from '@/site/guides';
import { Band, Closing, GuideHero, Jump, Ld, Nums, SimCard, SimChip, Tip, Wrap } from '@/site/parts';
import { Callout, QaCard } from '@/site/guideParts';
import { crumbs, faq } from '@/site/schema';
import { Btn, Card, Faq, H2, H3, Icon, Notice, P } from '@/ui/kit';

export const metadata: Metadata = {
  title: 'How it works · From booking to connected in 60 seconds',
  description:
    'Pick a country, choose a plan, pay with Stripe, scan one QR code — your phone connects to a local network the moment you land. No SIM swap, no roaming charges.',
  alternates: { canonical: '/how-it-works', types: { 'text/markdown': '/how-it-works.md' } },
};

export default function HowItWorksPage() {
  return <><Ld data={faq(HOW_FAQ)} /><Ld data={crumbs([{ name: 'Home', path: '/' }, { name: 'How it works', path: '/how-it-works' }])} />
    <GuideHero eye="About a minute, four taps" title={<>Travel data, <em>the way it should be</em></>} sub={HOW.sub} right={<SimCard className="mx-auto max-w-380" country="Egypt" data="5 GB" days="30 days" z={50} tone="leaf" foot="Search, pick, pay, scan" />} />
    <Wrap className="pt-28"><Jump items={[['The four steps', 'steps'], ['What is an eSIM?', 'what-is-esim'], ['Install and activate', 'install'], ['Troubleshooting', 'troubleshoot'], ['FAQ', 'faq']]} /></Wrap>
    <Band id="steps" className="pt-36"><H2 sub={HOW.short}>Four steps. About a minute total.</H2><ol>{STEPS.map((x, i) => <li key={x.t} className="grid grid-cols-[64px_1.3fr_1fr] items-start gap-22 border-t border-line py-24 ph:grid-cols-1 ph:gap-12"><span aria-hidden="true" className="f-44 leading-none text-primary">{i + 1}</span><div className="flex flex-col gap-8"><H3 z={24}>{x.t}</H3><P>{x.s}</P></div><Tip>{x.tip}</Tip></li>)}</ol><Btn href="/#all" after="arrow-right" className="self-start">Browse destinations</Btn></Band>
    <Band tone="surface" id="what-is-esim"><div className="grid grid-cols-[1fr_1.2fr] items-start gap-40 ph:grid-cols-1 ph:gap-22"><div className="flex flex-col gap-18"><H2>An eSIM is the SIM card, just built into your phone</H2><div className="flex items-center gap-20"><SimChip s={96} c="primary" l="surface" /><Icon name="arrow-right" size={28} className="text-soft" /><Icon name="smartphone" size={84} w={1.4} className="text-ink" /></div></div>
      <div className="flex flex-col gap-14">{WHAT.map((x) => <P key={x} className="t-16">{x}</P>)}<Notice icon="smartphone" title="Not sure your phone supports eSIM?" action={<CompatBtn look="button" kind="white">Check my phone</CompatBtn>}>Open any country page and hit Check compatibility under any plan to confirm your phone in seconds.</Notice></div></div></Band>
    <Band id="install"><H2 sub="Your order page shows the exact steps for your phone, from the network’s own instructions. Here’s the general flow.">Installing the eSIM</H2><div className="grid grid-cols-2 gap-14 ph:grid-cols-1"><Card pad={26} className="gap-16"><H3 z={24}>On iPhone</H3><Nums items={IPHONE} /></Card><Card pad={26} className="gap-16"><H3 z={24}>On Android</H3><P>Samsung, Pixel, Xiaomi and others</P><Nums items={ANDROID} /></Card></div><Callout {...BEFORE} /></Band>
    <Band tone="surface" id="troubleshoot"><H2>When it doesn’t just work</H2><div className="grid grid-cols-2 gap-14 ph:grid-cols-1">{FIXES.map((x) => <QaCard key={x.q} {...x} />)}</div></Band>
    <Band id="faq"><div className="grid grid-cols-[1fr_1.7fr] items-start gap-32 ph:grid-cols-1 ph:gap-18"><H2>Common questions</H2><Faq items={HOW_FAQ} /></div></Band>
    <Closing title="Ready when you are." sub="Pick a country, install your eSIM, board the plane. One less thing to worry about." /></>;
}
