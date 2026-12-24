import type { Metadata } from 'next';
import { CompatBtn } from '@/site/Compat';
import { INSTALL, INSTALL_BEFORE, INSTALL_FAQ, LANDED, PHONES, TROUBLE } from '@/site/guides';
import { Callout, QaCard } from '@/site/guideParts';
import { Band, Closing, GuideHero, Jump, Ld, Nums, SimCard, Wrap } from '@/site/parts';
import { crumbs, faq } from '@/site/schema';
import { Card, Disc, Faq, H2, H3, Icon, P } from '@/ui/kit';

export const metadata: Metadata = {
  title: 'How to install an eSIM · iPhone & Android step-by-step',
  description:
    'Complete eSIM installation guide for iPhone and Android. QR code scan, manual entry, and network setup — with troubleshooting for the most common issues travellers hit.',
  alternates: { canonical: '/install-esim', types: { 'text/markdown': '/install-esim.md' } },
};

export default function InstallEsimPage() {
  return <><Ld data={faq(INSTALL_FAQ)} /><Ld data={crumbs([{ name: 'Home', path: '/' }, { name: 'Install an eSIM', path: '/install-esim' }])} />
    <GuideHero eye="eSIM setup guide" title={<>How to install <em>your eSIM</em></>} sub={INSTALL.sub} right={<SimCard className="mx-auto max-w-360" country="Your order page" data="One QR code" days="iPhone or Android" z={36} foot={<span className="flex items-center gap-14"><Icon name="qr-code" size={56} w={1.4} className="text-nleaf" /><span>Scan it once, on Wi-Fi, with the phone you travel with.</span></span>} />} />
    <Wrap className="flex flex-col gap-32 py-40"><Jump items={[['iPhone', 'iphone'], ['Android', 'android'], ['After install', 'post-install'], ['Troubleshoot', 'troubleshoot'], ['FAQ', 'faq']]} /><Callout {...INSTALL_BEFORE} />
      {PHONES.map((x) => <section key={x.id} id={x.id} className="flex flex-col gap-16"><div className="flex flex-col gap-4"><h2 className="f-32">{x.t}</h2><P>{x.s}</P></div><div className="grid grid-cols-[1.15fr_1fr] items-start gap-16 ph:grid-cols-1"><Card pad={26} className="gap-16"><H3 z={21}>{x.qr}</H3><Nums items={x.qrSteps} /></Card><div className="flex flex-col gap-16 r-26 bg-hero p-26"><H3 z={21}>{x.hand}</H3><Nums items={x.handSteps} tone="bg-surface text-fg" /></div></div></section>)}</Wrap>
    <Band tone="surface" id="post-install"><H2 sub="The eSIM is installed but inactive in your home country. These steps activate it when you arrive.">One last setup pass when you land</H2><ol className="grid grid-cols-4 gap-24 ph:grid-cols-1">{LANDED.map((x, i) => <li key={x.t} className="flex flex-col gap-8 border-t border-line pt-18"><span aria-hidden="true" className="flex size-34 items-center justify-center rounded-full bg-lsoft t-15 font-bold text-green">{i + 1}</span><H3 z={19}>{x.t}</H3><P className="t-14">{x.s}</P></li>)}</ol></Band>
    <Band id="troubleshoot"><H2>Troubleshooting</H2><div className="grid grid-cols-3 gap-14 ph:grid-cols-1">{TROUBLE.map((x) => <QaCard key={x.q} {...x} />)}</div></Band>
    <Band tone="surface" id="faq"><div className="flex items-center justify-between gap-20 r-28 bg-psoft p-24 ph:flex-col ph:items-stretch"><div className="flex items-center gap-16 ph:items-start"><Disc icon="smartphone" tone="solid" s={52} size={24} /><div className="flex flex-col gap-4"><H3 z={22}>Check your phone before you buy</H3><P>Search for your exact model in the official device list.</P></div></div><CompatBtn look="button">Check compatibility</CompatBtn></div><div className="grid grid-cols-[1fr_1.7fr] items-start gap-32 ph:grid-cols-1 ph:gap-18"><H2>Common questions</H2><Faq items={INSTALL_FAQ} /></div></Band>
    <Closing title="Ready when you are." sub="Pick a destination and we’ll get you online." /></>;
}
