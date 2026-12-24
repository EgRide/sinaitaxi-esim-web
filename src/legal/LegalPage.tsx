import type { Metadata } from 'next';
import { COMPANY, MAIL } from '@/site/info';
import { GuideHero, Ld, Wrap } from '@/site/parts';
import { crumbs } from '@/site/schema';
import { Btn, Card, Notice } from '@/ui/kit';
import type { Legal } from './kinds';

export const legalMeta = (d: Legal): Metadata => ({ title: d.eye, description: d.description, alternates: { canonical: d.path, types: { 'text/markdown': `${d.path}.md` } } });
/** One layout for the three legal pages: the list of parts stays beside the text on a wide screen. */
export const LegalPage = ({ doc }: { doc: Legal }) => <><Ld data={crumbs([{ name: 'Home', path: '/' }, { name: doc.eye, path: doc.path }])} />
  <GuideHero eye={doc.eye} title={doc.title} sub={doc.sub} note={`Effective date: ${doc.effective}`} />
  <Wrap className="grid grid-cols-[280px_1fr] items-start gap-40 py-48 ph:grid-cols-1 ph:gap-24 ph:py-28"><aside className="desk:sticky desk:top-90 desk:max-h-[calc(100dvh-110px)] desk:overflow-y-auto"><Card className="gap-6"><h2 className="t-15 font-bold">On this page</h2><nav aria-label="On this page"><ul className="flex flex-col">{doc.toc.map((s) => <li key={s.id}><a href={`#${s.id}`} className="flex min-h-44 items-center t-14 font-semibold text-muted hover:text-ink">{s.title}</a></li>)}</ul></nav></Card></aside>
    <div className="flex min-w-0 flex-col gap-28"><article className="prose-legal">{doc.body}</article><Notice icon="mail" title="Questions?" action={<Btn kind="white" href={MAIL}>Email us</Btn>}>Email {COMPANY.email}. We usually respond within one business day.</Notice></div></Wrap></>;
