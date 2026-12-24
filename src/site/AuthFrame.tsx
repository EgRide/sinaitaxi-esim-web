import type { ReactNode } from 'react';
import { Card } from '@/ui/kit';
import { Back, Big, SimCard, Wrap } from './parts';
/** Sign in, sign up and the password pages: the promise on the left, one form on the right. On a phone the form comes first after the heading. */
export const AuthFrame = ({ title, sub, back = { href: '/', name: 'Back to destinations' }, children }: { title: ReactNode; sub: ReactNode; back?: { href: string; name: string }; children: ReactNode }) => (
  <section className="overflow-hidden bg-hero" style={{ backgroundImage: 'radial-gradient(520px 420px at 92% 0%, var(--glow), transparent 72%)' }}><Wrap className="flex flex-col gap-12 pt-20 pb-64 ph:pb-40"><Back href={back.href}>{back.name}</Back>
    <div className="grid grid-cols-[1fr_1.1fr] items-start gap-48 ph:grid-cols-1 ph:gap-20"><div className="flex flex-col gap-16 ph:gap-8"><Big z={56}>{title}</Big><p className="max-w-420 t-17 leading-[1.55] text-muted ph:t-16">{sub}</p><p className="t-14 font-medium text-muted ph:hidden">Sinai Taxi eSIM, customer account</p><SimCard className="mt-10 max-w-380 ph:hidden" country="Any country" data="One QR code" days="land online" z={40} foot="Your eSIMs, saved to your account" /></div>
      <Card pad={28} className="gap-16 ph:!p-20">{children}</Card></div></Wrap></section>
);
