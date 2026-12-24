'use client';

import { useEffect, useState } from 'react';
import { api, type TopupDetail } from '@/lib/api';
import { fmtPrice } from '@/lib/price';
import { orderPhase, pollEveryMs } from '@/lib/orderPhase';
import { COMPANY, MAIL } from '@/site/info';
import { EndCard } from '@/site/parts';
import { Btn, Disc, P } from '@/ui/kit';

const Mail = () => <a className="font-semibold text-ink underline" href={MAIL}>{COMPANY.email}</a>;

export const TopupPoller: React.FC<{ initial: TopupDetail; accessToken?: string; /** The eSIM this data went to, with its own key when the link carried one. */ back: string }> = ({
  initial,
  accessToken,
  back,
}) => {
  const [topup, setTopup] = useState(initial);

  /* ⚠️ Keep asking until the top-up is on the eSIM or has settled — `paid` and `processing` come after the payment
     (lib/orderPhase.ts). */
  const phase = orderPhase(topup);
  const every = pollEveryMs(phase);
  useEffect(() => {
    if (every === null) return;
    let cancelled = false;
    const id = setInterval(async () => {
      try {
        /* The poll needs the same key the first read used, or it
           starts answering 404 the moment the page is interactive. */
        const next = await api.topup(topup.id, accessToken);
        if (cancelled) return;
        setTopup(next);
      } catch {
        /* swallow */
      }
    }, every);
    return () => { cancelled = true; clearInterval(id); };
  }, [topup.id, every, accessToken]);

  const go = <Btn kind="line" icon="arrow-left" href={back}>Back to your eSIM</Btn>; const who = <strong className="text-fg">{topup.email}</strong>; const shared = { reference: topup.id, action: go };
  if (phase === 'checking') return <EndCard live icon="shield-check" tone="blue" title="We’re checking your payment" {...shared}>Some payments get a quick check by our team. Once it’s approved, the data is added to your eSIM and we email {who}. If we can’t approve it, the full amount goes back to your card.</EndCard>;
  if (phase === 'refunded') return <EndCard icon="check" tone="green" title="This top-up was refunded" {...shared}>The money goes back to the card you paid with. How long it takes to show depends on your bank. Questions: <Mail />.</EndCard>;
  if (phase === 'refunding') return <EndCard icon="undo-2" tone="blue" title="Your refund is on its way" {...shared}>The money goes back to the card you paid with. How long it takes to show depends on your bank. Questions: <Mail />.</EndCard>;
  if (phase === 'cancelled') return <EndCard icon="x" tone="warn" title="This top-up was not completed" {...shared}>The payment was not finished, so nothing was charged.</EndCard>;
  if (phase === 'other') return <EndCard icon="search" tone="grey" title="We’re looking at this top-up" {...shared}>It isn’t ready to show here. Email <Mail /> with the reference below and we’ll help.</EndCard>;
  /* The payment is only known to be through once the service says so. */
  if (phase === 'awaiting_payment') return <EndCard live spin icon="refresh-cw" tone="blue" title="Confirming your payment…" {...shared}>Your new data will be added to your eSIM in a few seconds. You can leave this page open.</EndCard>;
  if (phase === 'preparing') return <EndCard live spin icon="refresh-cw" tone="blue" title="Activating your top-up…" {...shared}>Your payment went through. We’re attaching the new data to your eSIM. This usually takes a few seconds.</EndCard>;
  if (phase === 'failed') return <EndCard icon="triangle-alert" tone="danger" title="Top-up failed" {...shared}>Your payment was received but the top-up couldn’t be attached to your eSIM. Our team has been notified and will contact you at {who} with a full refund or alternative.</EndCard>;

  const data = topup.package.isUnlimited ? 'Unlimited' : topup.package.data;
  const box = (a: string, b: string) => <div className="flex flex-col gap-4 r-20 bg-fill p-16"><dt className="t-13 font-medium text-muted">{a}</dt><dd className="f-24">{b}</dd></div>;
  return <div className="mx-auto flex w-full max-w-620 flex-col gap-18 r-26 border border-line bg-surface p-28 ph:p-18"><div className="flex flex-col items-center gap-12 text-center"><Disc icon="check" tone="leaf" s={72} size={32} /><span className="t-15 font-semibold text-green">Top-up active</span><h1 className="f-44 ph:!text-[36px]">{topup.package.isUnlimited ? 'Unlimited data' : topup.package.data} added</h1><P>Your eSIM now has fresh data attached. Receipt sent to {who}.</P></div>
    <dl className="grid grid-cols-2 gap-12">{box('Data added', data)}{box('Validity', `${topup.package.validity} ${topup.package.validity === 1 ? 'day' : 'days'}`)}</dl><div className="flex items-center justify-between border-t border-line pt-14"><span className="t-15 font-semibold">Total charged</span><span className="f-24">{fmtPrice(topup.retailPrice, topup.currency)}</span></div><Btn h={54} full after="arrow-right" href={back}>Back to your eSIM</Btn></div>;
};
