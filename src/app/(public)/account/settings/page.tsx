import type { Metadata } from 'next';
import { MAIL } from '@/site/info';
import { Big, Go } from '@/site/parts';
import { Card, Icon, Notice, P, type IconName } from '@/ui/kit';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Manage your Sinai Taxi account preferences.',
};

const ROWS = [
  ['Email receipts', 'Receipts go to the email on your account. Update via the mobile app.', 'Always sent for purchases'],
  ['Currency', 'All eSIM pricing is shown and charged in euros.', 'EUR'],
  ['Payment security', 'Card details are processed by Stripe. Sinai Taxi never sees or stores card numbers.', 'Stripe, PCI-DSS Level 1'],
];
const LINKS: Array<[IconName, string, string]> = [['lock', 'Privacy policy', '/privacy'], ['file-text', 'Terms of service', '/terms'], ['mail', 'Contact support', MAIL]];

export default function SettingsPage() {
  return <><div className="flex flex-col gap-6"><Big z={40}>Settings</Big><P className="t-16">Preferences and account controls.</P></div>
    {/* The account is managed in the main Sinai Taxi app: this page only shows. */}
    <Notice icon="smartphone" title="Profile editing lives in the mobile app.">To change your name, phone number, password or notification preferences, open the Sinai Taxi app and go to Profile, then Personal info. Changes sync back here on next sign-in.</Notice>
    <Card className="!py-6"><dl>{ROWS.map(([a, b, v], i) => <div key={a} className={`flex items-start justify-between gap-16 py-16 ph:flex-col ph:gap-6 ${i ? 'border-t border-line' : ''}`}><dt className="flex flex-1 flex-col gap-3"><span className="t-16 font-bold">{a}</span><span className="t-14 leading-[1.5] text-muted">{b}</span></dt><dd className="t-15 font-semibold text-ink">{v}</dd></div>)}</dl></Card>
    <Card pad={14}><ul>{LINKS.map(([i, t, h], n) => <li key={t} className={n ? 'border-t border-line' : undefined}><Go href={h} className="flex min-h-52 items-center gap-12 px-8 t-15 font-semibold hover:text-ink"><Icon name={i} size={18} className="text-ink" /><span className="flex-1">{t}</span><Icon name="arrow-up-right" size={17} className="text-soft" /></Go></li>)}</ul></Card></>;
}
