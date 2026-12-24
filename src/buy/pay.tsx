'use client';
// The card form's frame, one for the plan, a saved order and a top-up. What is paid, and where the customer lands, stays with each page.
import { PaymentElement } from '@stripe/react-stripe-js';
import Link from 'next/link';
import { useState } from 'react';
import { fmtPrice } from '@/lib/price';
import { Btn, Notice, P } from '@/ui/kit';
import { Check } from '@/ui/form';
import { Lock } from '@/site/parts';

/** The card form in the site's own colours, light or dark. */
export const cardLook = () => { const c = (n: string) => (typeof window === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(n).trim()); return { theme: 'flat' as const, variables: { colorPrimary: c('--primary'), colorBackground: c('--inp'), colorText: c('--fg'), colorTextSecondary: c('--muted'), colorDanger: c('--danger'), borderRadius: '18px', fontFamily: 'Inter, system-ui, sans-serif', fontSizeBase: '16px' } }; };
export const PayBox = ({ onPay, submitting, off, error, label, children }: { onPay: (e: React.FormEvent) => void; submitting: boolean; off: boolean; error: string | null; label: string; children?: React.ReactNode }) => {
  const [broken, setBroken] = useState(false);
  return <form onSubmit={onPay} className="flex flex-col gap-16">{error && <Notice live tone="danger" icon="circle-alert">{error}</Notice>}{broken && <Notice live tone="danger" icon="circle-alert">The card form did not load. Refresh the page, or message our team.</Notice>}
    <div className="min-h-120"><PaymentElement onLoadError={() => setBroken(true)} /></div>
    <Btn type="submit" h={54} icon="lock" full busy={submitting} disabled={off || submitting}>{submitting ? 'Processing…' : label}</Btn><Lock />{children}
    <P className="t-13">Your bank may ask you to confirm in its app. Apple Pay and Google Pay show on devices that have them.</P></form>;
};
/** ⚠️ One wording for both checkouts, plans and top-ups. */
export const PolicyAgreement = ({ agreed, onChange }: { agreed: boolean; onChange: (v: boolean) => void }) => (
  <Check checked={agreed} onChange={(e) => onChange(e.target.checked)}><span className="leading-[1.55]">I have read and agree to the <Link href="/terms" target="_blank" className="font-semibold text-ink underline">Terms of Service</Link> and <Link href="/refund-policy" target="_blank" className="font-semibold text-ink underline">Refund Policy</Link>. I understand that <strong>installed eSIMs and unused data are non-refundable</strong>, and that refunds apply only to provisioning failures or unresolved technical faults.</span></Check>
);
export const Sum = ({ rows, total, currency }: { rows: Array<[string, string]>; total: number; currency: string }) => <div className="flex flex-col gap-10 r-26 border border-line bg-surface p-22">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-12 t-15 font-medium"><span className="text-muted">{a}</span><span className="text-right">{b}</span></div>)}<div className="mt-4 flex items-end justify-between border-t border-line pt-14"><span className="t-16 font-bold">Total</span><span className="f-30 leading-none">{fmtPrice(total, currency)}</span></div><P className="t-13">Prices are in euros. Your bank may convert to your own currency.</P></div>;
